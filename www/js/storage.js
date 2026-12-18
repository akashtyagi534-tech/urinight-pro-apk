/* Urinight Pro — localStorage progress wrapper (dynamic level count, Amit outfits & trails) */
(function (root) {
  'use strict';
  const UP = (root.UP = root.UP || {});
  const KEY = 'urinight-pro-save-v1';
  const LEVEL_COUNT = (UP.LEVEL_COUNT || (UP.LEVELS && UP.LEVELS.length) || 40);
  const TOTAL_STARS = LEVEL_COUNT * 3;
  const OUTFITS = UP.OUTFITS || [{ id: 'olive', name: 'Olive Overshirt', cost: 0 }];
  const TRAILS = UP.TRAILS || [{ id: 'gold', name: 'Golden Stream', cost: 0 }];
  const SHOP_ITEMS = UP.SHOP_ITEMS || [];
  const COIN_RULES = UP.COINS || { FIRST_CLEAR: 20, PER_STAR: 10, LOW_SPILL_BONUS: 15, GIFT_COINS: 150 };

  function itemCost(list, id) {
    for (let i = 0; i < list.length; i++) if (list[i].id === id) return list[i].cost || 0;
    return Infinity;
  }
  function hasItem(list, id) {
    for (let i = 0; i < list.length; i++) if (list[i].id === id) return true;
    return false;
  }
  function unlockedItems(list, points) {
    const out = [];
    for (let i = 0; i < list.length; i++) if ((list[i].cost || 0) <= points) out.push(list[i].id);
    return out;
  }

  function defaults() {
    return {
      version: 3,
      unlocked: 1,
      stars: {},
      endlessUnlocked: false,
      endlessBest: 0,
      endlessBowlsBest: 0,
      mute: false,
      lastPlayed: 1,
      currentLevel: 1,
      runs: 0,
      wins: 0,
      points: 0,
      coins: 0,
      shop: {},
      vip: false,
      gifts: [],
      profile: { name: '', email: '' },
      privacyAccepted: false,
      outfit: 'olive',
      trail: 'gold',
      character: 'amit',
      reels: false
    };
  }

  function clampInt(v, lo, hi, fallback) {
    const n = parseInt(v, 10);
    if (!Number.isFinite(n)) return fallback != null ? fallback : lo;
    return Math.max(lo, Math.min(hi, n));
  }

  function sanitize(raw) {
    const d = defaults();
    if (!raw || typeof raw !== 'object') return d;
    const out = defaults();
    out.unlocked = Math.max(1, Math.min(LEVEL_COUNT, parseInt(raw.unlocked, 10) || 1));
    if (raw.stars && typeof raw.stars === 'object') {
      for (let i = 1; i <= LEVEL_COUNT; i++) {
        const s = parseInt(raw.stars[i], 10);
        if (s >= 1) out.stars[i] = Math.min(3, s);
      }
    }
    out.endlessBest = Math.max(0, Math.floor(Number(raw.endlessBest) || 0));
    out.endlessBowlsBest = Math.max(0, Math.floor(Number(raw.endlessBowlsBest) || 0));
    out.endlessUnlocked = !!raw.endlessUnlocked || !!out.stars[3];
    out.mute = !!raw.mute;
    out.lastPlayed = Math.max(1, Math.min(LEVEL_COUNT, parseInt(raw.lastPlayed, 10) || 1));
    out.currentLevel = clampInt(raw.currentLevel, 1, LEVEL_COUNT, out.lastPlayed);
    out.runs = Math.max(0, Math.floor(Number(raw.runs) || 0));
    out.wins = Math.max(0, Math.floor(Number(raw.wins) || 0));
    // keep unlock state internally consistent
    for (let i = 2; i <= LEVEL_COUNT; i++) {
      if (out.stars[i - 1]) out.unlocked = Math.max(out.unlocked, i);
    }
    // lifetime Aim Points. v1 saves had no points field — migrate from earned stars + endless best.
    if (raw.points == null) {
      let stars = 0;
      for (let i = 1; i <= LEVEL_COUNT; i++) stars += out.stars[i] || 0;
      out.points = stars * 150 + out.endlessBest;
    } else {
      out.points = Math.max(0, Math.floor(Number(raw.points) || 0));
    }
    // coins & shop ownership
    out.coins = Math.max(0, Math.floor(Number(raw.coins) || 0));
    if (raw.shop && typeof raw.shop === 'object') {
      Object.keys(raw.shop).forEach(function (id) { if (raw.shop[id]) out.shop[id] = true; });
    }
    out.vip = !!raw.vip || !!out.shop.vip;
    if (out.vip) { out.shop.vip = true; out.shop.laser = true; out.shop.tank = true; out.shop.skins = true; }
    if (out.shop.skins) { out.shop.neon = true; out.shop.fire = true; }
    // milestone gift boxes already opened
    if (Array.isArray(raw.gifts)) {
      raw.gifts.forEach(function (g) { const n = parseInt(g, 10); if (n >= 5 && n <= LEVEL_COUNT && n % 5 === 0 && out.gifts.indexOf(n) < 0) out.gifts.push(n); });
    }
    // lightweight player profile (no password is ever stored)
    if (raw.profile && typeof raw.profile === 'object') {
      out.profile.name = String(raw.profile.name || '').slice(0, 40);
      out.profile.email = String(raw.profile.email || '').slice(0, 80);
    }
    out.privacyAccepted = !!raw.privacyAccepted;
    // outfits & trails: only keep a selection the player has actually unlocked
    out.outfit = (hasItem(OUTFITS, raw.outfit) && itemCost(OUTFITS, raw.outfit) <= out.points) ? raw.outfit : 'olive';
    out.trail = (hasItem(TRAILS, raw.trail) && (itemCost(TRAILS, raw.trail) <= out.points || out.shop[raw.trail])) ? raw.trail : 'gold';
    out.character = (UP.CHARACTERS || []).some(function (ch) { return ch.id === raw.character; }) ? raw.character : 'amit';
    out.reels = !!raw.reels;
    return out;
  }

  let state = defaults();
  let memoryOnly = false;

  function read() {
    try {
      const raw = root.localStorage && root.localStorage.getItem(KEY);
      state = sanitize(raw ? JSON.parse(raw) : null);
      memoryOnly = false;
    } catch (e) {
      state = defaults();
      memoryOnly = true;
    }
    return state;
  }

  function persist() {
    try {
      if (root.localStorage) root.localStorage.setItem(KEY, JSON.stringify(state));
      memoryOnly = false;
    } catch (e) {
      memoryOnly = true;
    }
  }

  function newlyUnlocked(prevPoints, points) {
    const out = { outfits: [], trails: [] };
    OUTFITS.forEach(function (o) { if ((o.cost || 0) > prevPoints && (o.cost || 0) <= points) out.outfits.push(o); });
    TRAILS.forEach(function (t) { if ((t.cost || 0) > prevPoints && (t.cost || 0) <= points) out.trails.push(t); });
    return out;
  }

  const Store = {
    KEY: KEY,
    TOTAL_STARS: TOTAL_STARS,
    LEVEL_COUNT: LEVEL_COUNT,
    get state() { return state; },
    get memoryOnly() { return memoryOnly; },
    load() { return read(); },
    save() { persist(); },
    reset() { state = defaults(); persist(); return state; },
    setMuted(muted) { state.mute = !!muted; persist(); return state.mute; },
    setReels(on) { state.reels = !!on; persist(); return state.reels; },
    setCurrentLevel(id) {
      state.currentLevel = Math.max(1, Math.min(LEVEL_COUNT, parseInt(id, 10) || 1));
      state.lastPlayed = state.currentLevel;
      persist();
      return state.currentLevel;
    },
    setProfile(name, email) {
      state.profile.name = String(name || '').slice(0, 40);
      state.profile.email = String(email || '').slice(0, 80);
      persist();
      return state.profile;
    },
    acceptPrivacy() { state.privacyAccepted = true; persist(); return true; },

    /* ---------- Coins & Pro Shop ---------- */
    addCoins(amount) {
      const add = Math.max(0, Math.floor(Number(amount) || 0));
      state.coins = Math.max(0, (state.coins || 0) + add);
      persist();
      return state.coins;
    },
    hasShop(id) { return !!(state.shop && state.shop[id]) || (id === 'vip' && !!state.vip); },
    shopItem(id) {
      for (let i = 0; i < SHOP_ITEMS.length; i++) if (SHOP_ITEMS[i].id === id) return SHOP_ITEMS[i];
      return null;
    },
    buyShop(id) {
      const item = this.shopItem(id);
      if (!item) return { ok: false, reason: 'unknown' };
      if (this.hasShop(id)) return { ok: false, reason: 'owned' };
      if ((state.coins || 0) < item.cost) return { ok: false, reason: 'coins', need: item.cost - (state.coins || 0) };
      state.coins -= item.cost;
      state.shop[id] = true;
      if (id === 'vip') {
        state.vip = true;
        ['laser', 'tank', 'skins'].forEach(function (k) { state.shop[k] = true; });
        state.coins += 2500;
      }
      if (state.shop.skins) {
        state.shop.neon = true; state.shop.fire = true;
        if (state.trail === 'gold') state.trail = 'neon';
      }
      persist();
      return { ok: true, item: item, coins: state.coins, vip: state.vip };
    },
    /* Grant an item without spending coins (UPI / promo / gift paths). */
    grantShop(id) {
      if (!this.shopItem(id)) return false;
      state.shop[id] = true;
      if (id === 'vip') {
        state.vip = true;
        ['laser', 'tank', 'skins'].forEach(function (k) { state.shop[k] = true; });
        state.coins = (state.coins || 0) + 2500;
      }
      if (state.shop.skins) { state.shop.neon = true; state.shop.fire = true; }
      persist();
      return true;
    },
    /* Claim the every-5-levels gift box once. Returns the reward or null. */
    claimGift(levelId) {
      const id = parseInt(levelId, 10);
      if (!(id >= 5 && id <= LEVEL_COUNT && id % 5 === 0)) return null;
      if (state.gifts.indexOf(id) >= 0) return null;
      state.gifts.push(id);
      state.gifts.sort(function (a, b) { return a - b; });
      const coins = COIN_RULES.GIFT_COINS + Math.floor(id / 5) * 25;
      state.coins = (state.coins || 0) + coins;
      const extra = [];
      if (id === 20 && !state.shop.neon) { state.shop.neon = true; extra.push('Neon Stream skin'); }
      if (id === 40 && !state.shop.fire) { state.shop.fire = true; extra.push('Fire Stream skin'); }
      persist();
      return { level: id, coins: coins, extra: extra };
    },

    /* ---------- offline sync code (works with zero servers) ---------- */
    exportSave() {
      return {
        version: state.version,
        unlocked: state.unlocked,
        stars: state.stars,
        endlessUnlocked: state.endlessUnlocked,
        endlessBest: state.endlessBest,
        endlessBowlsBest: state.endlessBowlsBest,
        currentLevel: state.currentLevel,
        points: state.points,
        coins: state.coins,
        shop: state.shop,
        vip: state.vip,
        gifts: state.gifts,
        outfit: state.outfit,
        trail: state.trail,
        character: state.character,
        wins: state.wins,
        profile: state.profile,
        privacyAccepted: state.privacyAccepted
      };
    },
    importSave(raw) {
      if (!raw || typeof raw !== 'object') return false;
      const merged = sanitize(raw);
      state = merged;
      persist();
      return true;
    },

    totalStars() {
      let n = 0;
      for (let i = 1; i <= LEVEL_COUNT; i++) n += state.stars[i] || 0;
      return n;
    },

    clearedCount() {
      let n = 0;
      for (let i = 1; i <= LEVEL_COUNT; i++) if (state.stars[i]) n++;
      return n;
    },

    isUnlocked(id) { return id >= 1 && id <= state.unlocked; },

    nextLevelToPlay() {
      for (let i = 1; i <= state.unlocked; i++) {
        if (!state.stars[i]) return i;
      }
      // everything unlocked and cleared: replay the latest unlocked stage
      return Math.max(1, Math.min(LEVEL_COUNT, state.unlocked));
    },

    allCleared() {
      for (let i = 1; i <= LEVEL_COUNT; i++) if (!state.stars[i]) return false;
      return true;
    },

    /* ---------- lifetime Aim Points & cosmetics ---------- */
    addPoints(amount) {
      const prev = state.points || 0;
      const add = Math.max(0, Math.floor(Number(amount) || 0));
      state.points = prev + add;
      const fresh = newlyUnlocked(prev, state.points);
      persist();
      return { added: add, points: state.points, pointsAwarded: add, newOutfits: fresh.outfits, newTrails: fresh.trails };
    },

    outfitUnlocked(id) {
      const it = OUTFITS.find(function (o) { return o.id === id; });
      if (it && it.unlockWins) return (state.wins || 0) >= it.unlockWins;
      return hasItem(OUTFITS, id) && itemCost(OUTFITS, id) <= (state.points || 0);
    },
    trailUnlocked(id) { return (hasItem(TRAILS, id) && itemCost(TRAILS, id) <= (state.points || 0)) || !!(state.shop && state.shop[id]); },

    selectOutfit(id) {
      if (!this.outfitUnlocked(id)) return false;
      state.outfit = id; persist(); return true;
    },
    selectTrail(id) {
      if (!this.trailUnlocked(id)) return false;
      state.trail = id; persist(); return true;
    },
    selectCharacter(id) {
      state.character = (UP.CHARACTERS || []).some(function (ch) { return ch.id === id; }) ? id : 'amit';
      persist(); return true;
    },

    recordLevel(id, stars, meta) {
      meta = meta || {};
      const prevPoints = state.points || 0;
      const prevStars = state.stars[id] || 0;
      const wasCleared = prevStars > 0;
      const wasEndless = state.endlessUnlocked;
      const prevUnlocked = state.unlocked;
      const newStars = Math.max(prevStars, Math.max(1, Math.min(3, stars | 0)));
      state.stars[id] = newStars;
      if (!wasCleared) {
        state.unlocked = Math.max(state.unlocked, Math.min(LEVEL_COUNT, id + 1));
        if (id === 3) state.endlessUnlocked = true;
      }
      if (id === 3) state.endlessUnlocked = true;
      state.lastPlayed = id < LEVEL_COUNT ? id + 1 : id;
      state.currentLevel = state.lastPlayed;
      state.runs = (state.runs || 0) + 1;
      state.wins = (state.wins || 0) + 1;
      // Aim Points: 100 for a first clear + 150 for every new star earned
      const awarded = (wasCleared ? 0 : 100) + (newStars - prevStars) * 150;
      if (awarded > 0) state.points = prevPoints + awarded;
      // Coins: first clear + every star + a low-spill accuracy bonus
      const spill = Math.max(0, Number(meta.spill) || 0);
      const limit = Math.max(1, Number(meta.spillLimit) || 55);
      const lowSpill = spill <= limit * 0.25;
      const improved = !wasCleared || newStars > prevStars;
      const coinAward = (wasCleared ? 0 : COIN_RULES.FIRST_CLEAR) + Math.max(0, newStars - prevStars) * COIN_RULES.PER_STAR + (lowSpill && improved ? COIN_RULES.LOW_SPILL_BONUS : 0);
      if (coinAward > 0) state.coins = (state.coins || 0) + coinAward;
      const fresh = newlyUnlocked(prevPoints, state.points);
      persist();
      return {
        newBestStars: newStars > prevStars,
        firstClear: !wasCleared,
        prevBestStars: prevStars,
        bestStars: newStars,
        unlockedNext: state.unlocked > prevUnlocked ? state.unlocked : null,
        endlessJustUnlocked: !wasEndless && state.endlessUnlocked,
        allClearedNow: this.allCleared(),
        totalStars: this.totalStars(),
        pointsAwarded: awarded,
        points: state.points,
        coinsAwarded: coinAward,
        coins: state.coins,
        newOutfits: fresh.outfits,
        newTrails: fresh.trails,
        wins: state.wins || 0,
        championJustUnlocked: (state.wins || 0) === 10
      };
    },

    recordEndless(score, bowls) {
      const prevBest = state.endlessBest || 0;
      const prevBowlsBest = state.endlessBowlsBest || 0;
      const prevPoints = state.points || 0;
      const s = Math.max(0, Math.floor(score || 0));
      const b = Math.max(0, Math.floor(bowls || 0));
      state.endlessBest = Math.max(prevBest, s);
      state.endlessBowlsBest = Math.max(prevBowlsBest, b);
      state.runs = (state.runs || 0) + 1;
      // Every new personal-best point is also banked as a lifetime Aim Point,
      // so long arcade runs keep funding outfits and stream trails.
      const awarded = Math.max(0, state.endlessBest - prevBest);
      if (awarded > 0) state.points = prevPoints + awarded;
      const fresh = newlyUnlocked(prevPoints, state.points);
      persist();
      return {
        newBest: s > prevBest && s > 0,
        prevBest: prevBest,
        best: state.endlessBest,
        bestBowls: state.endlessBowlsBest,
        pointsAwarded: awarded,
        points: state.points,
        newOutfits: fresh.outfits,
        newTrails: fresh.trails
      };
    }
  };

  UP.Store = Store;
  if (typeof module !== 'undefined' && module.exports) module.exports = Store;
})(typeof window !== 'undefined' ? window : globalThis);
