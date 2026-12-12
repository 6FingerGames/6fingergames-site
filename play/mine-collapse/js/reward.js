/* MINE COLLAPSE: the HS reward (the user, 2026-12-06). The ONE place where this game gives HARD STEEL COIN.
   Each time he gets through the ice hall (the last stage) he earns 1 HS. The window itself is the site's shared one,
   the same in every game: /js/fg-reward.js (window.FGReward). The game pauses until it is closed. */
const MineReward = (() => {
  const GAME = 'mine-collapse', PER_ICE_HALL = 1;
  let ready = null;
  function load() {                                // the site's shared window, loaded once
    if (window.FGReward) return Promise.resolve(window.FGReward);
    return ready = ready || new Promise((res) => {
      const s = document.createElement('script'); s.src = '/js/fg-reward.js';
      s.onload = () => res(window.FGReward || null); s.onerror = () => res(null);
      document.head.appendChild(s);
    });
  }
  return {
    get open() { return !!(window.FGReward && window.FGReward.open); },
    begin() { load().then((R) => { if (R) R.begin(GAME); }); },   // a run starts
    give(n, done) { load().then((R) => { if (R) R.give(n || PER_ICE_HALL, GAME, done); else done(); }); }   // the ice hall is through
  };
})();
