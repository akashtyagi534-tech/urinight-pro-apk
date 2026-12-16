/* Urinight Pro — localStorage progress wrapper */
(function (root) {
  'use strict';
  const UP = (root.UP = root.UP || {});
  const KEY = 'urinight-pro-save-v1';
  const TOTAL_STARS = 54;

  function defaults() {
    return {
      version: 1,
      unlocked: 1,
      stars: {},
      endlessUnlocked: false,
      endlessBest: 0,
      endlessBowlsBest: 0,
      mute: false,
      lastPlayed: 1,
      runs: 0
    };
  }

  function sanitize(raw) {
    const d = defaults();
    if (!raw || typeof raw !== 'object') return d;
    const out = defaults();
    out.unlocked = Math.max(1, Math.min(18, parseInt(raw.unlocked, 10) || 1));
    if (raw.stars && typeof raw.stars === 'object') {
      for (let i = 1; i <= 18; i++) {
        const s = parseInt(raw.stars[i], 10);
        if (s >= 1) out.stars[i] = Math.min(3, s);
      }
    }
    out.endlessBest = Math.max(0, Math.floor(Number(raw.endlessBest) || 0));
    out.endlessBowlsBest = Math.max(0, Math.floor(Number(raw.endlessBowlsBest) || 0));
    out.endlessUnlocked = !!raw.endlessUnlocked || !!out.stars[3];
    out.mute = !!raw.mute;
    out.lastPlayed = Math.max(1, Math.min(18, parseInt(raw.lastPlayed, 10) || 1));
    out.runs = Math.max(0, Math.floor(Number(raw.runs) || 0));
    // keep unlock state internally consistent
    for (let i = 2; i <= 18; i++) {
      if (out.stars[i - 1]) out.unlocked = Math.max(out.unlocked, Math.min(18, i));
    }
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

  const Store = {
    KEY: KEY,
    TOTAL_STARS: TOTAL_STARS,
    get state() { return state; },
    get memoryOnly() { return memoryOnly; },
    load() { return read(); },
    save() { persist(); },
    reset() { state = defaults(); persist(); return state; },
    setMuted(muted) { state.mute = !!muted; persist(); return state.mute; },

    totalStars() {
      let n = 0;
      for (let i = 1; i <= 18; i++) n += state.stars[i] || 0;
      return n;
    },

    clearedCount() {
      let n = 0;
      for (let i = 1; i <= 18; i++) if (state.stars[i]) n++;
      return n;
    },

    isUnlocked(id) { return id >= 1 && id <= state.unlocked; },

    nextLevelToPlay() {
      for (let i = 1; i <= state.unlocked; i++) {
        if (!state.stars[i]) return i;
      }
      // everything unlocked and cleared: replay the latest unlocked stage
      return Math.max(1, Math.min(18, state.unlocked));
    },

    allCleared() {
      for (let i = 1; i <= 18; i++) if (!state.stars[i]) return false;
      return true;
    },

    recordLevel(id, stars, meta) {
      meta = meta || {};
      const prevStars = state.stars[id] || 0;
      const wasCleared = prevStars > 0;
      const wasEndless = state.endlessUnlocked;
      const prevUnlocked = state.unlocked;
      const newStars = Math.max(prevStars, Math.max(1, Math.min(3, stars | 0)));
      state.stars[id] = newStars;
      if (!wasCleared) {
        state.unlocked = Math.max(state.unlocked, Math.min(18, id + 1));
        if (id === 3) state.endlessUnlocked = true;
      }
      if (id === 3) state.endlessUnlocked = true;
      state.lastPlayed = id < 18 ? id + 1 : id;
      state.runs = (state.runs || 0) + 1;
      persist();
      return {
        newBestStars: newStars > prevStars,
        firstClear: !wasCleared,
        prevBestStars: prevStars,
        bestStars: newStars,
        unlockedNext: state.unlocked > prevUnlocked ? state.unlocked : null,
        endlessJustUnlocked: !wasEndless && state.endlessUnlocked,
        allClearedNow: this.allCleared(),
        totalStars: this.totalStars()
      };
    },

    recordEndless(score, bowls) {
      const prevBest = state.endlessBest || 0;
      const prevBowlsBest = state.endlessBowlsBest || 0;
      const s = Math.max(0, Math.floor(score || 0));
      const b = Math.max(0, Math.floor(bowls || 0));
      state.endlessBest = Math.max(prevBest, s);
      state.endlessBowlsBest = Math.max(prevBowlsBest, b);
      state.runs = (state.runs || 0) + 1;
      persist();
      return {
        newBest: s > prevBest && s > 0,
        prevBest: prevBest,
        best: state.endlessBest,
        bestBowls: state.endlessBowlsBest
      };
    }
  };

  UP.Store = Store;
  if (typeof module !== 'undefined' && module.exports) module.exports = Store;
})(typeof window !== 'undefined' ? window : globalThis);
