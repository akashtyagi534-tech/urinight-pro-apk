/* Urinight Pro — localStorage progress wrapper (dynamic level count, Amit outfits & trails) */
(function (root) {
  'use strict';
  const UP = (root.UP = root.UP || {});
  const KEY = 'urinight-pro-save-v1';
  const LEVEL_COUNT = (UP.LEVEL_COUNT || (UP.LEVELS && UP.LEVELS.length) || 40);
  const TOTAL_STARS = LEVEL_COUNT * 3;
  const OUTFITS = UP.OUTFITS || [{ id: 'olive', name: 'Olive Overshirt', cost: 0 }];
  const TRAILS = UP.TRAILS || [{ id: 'gold', name: 'Golden Stream', cost: 0 }];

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
      version: 2,
      unlocked: 1,
      stars: {},
      endlessUnlocked: false,
      endlessBest: 0,
      endlessBowlsBest: 0,
      mute: false,
      lastPlayed: 1,
      runs: 0,
      points: 0,
      outfit: 'olive',
      trail: 'gold',
      reels: false
    };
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
    out.runs = Math.max(0, Math.floor(Number(raw.runs) || 0));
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
    // outfits & trails: only keep a selection the player has actually unlocked
    out.outfit = (hasItem(OUTFITS, raw.outfit) && itemCost(OUTFITS, raw.outfit) <= out.points) ? raw.outfit : 'olive';
    out.trail = (hasItem(TRAILS, raw.trail) && itemCost(TRAILS, raw.trail) <= out.points) ? raw.trail : 'gold';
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

    outfitUnlocked(id) { return hasItem(OUTFITS, id) && itemCost(OUTFITS, id) <= (state.points || 0); },
    trailUnlocked(id) { return hasItem(TRAILS, id) && itemCost(TRAILS, id) <= (state.points || 0); },

    selectOutfit(id) {
      if (!this.outfitUnlocked(id)) return false;
      state.outfit = id; persist(); return true;
    },
    selectTrail(id) {
      if (!this.trailUnlocked(id)) return false;
      state.trail = id; persist(); return true;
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
      state.runs = (state.runs || 0) + 1;
      // Aim Points: 100 for a first clear + 150 for every new star earned
      const awarded = (wasCleared ? 0 : 100) + (newStars - prevStars) * 150;
      if (awarded > 0) state.points = prevPoints + awarded;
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
        newOutfits: fresh.outfits,
        newTrails: fresh.trails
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
