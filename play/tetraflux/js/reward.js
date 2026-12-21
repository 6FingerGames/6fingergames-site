/* TETRAFLUX: the HS reward. The ONE place where this game gives HARD STEEL COIN.
   HS is rare on purpose (it buys games on the site): 1 HS, once per run, for clearing ROUND 10
   (10 rounds = 80 lines, every round is faster than the last) on Standard or Chaos. Calm never pays.
   Proposed 2026-12-21 from the user's "quite hard, several rounds, then coins"; change ROUNDS / MIN_SECONDS here only.
   The window itself is the site's shared one: /js/fg-reward.js (window.FGReward).
   Server side the game needs its row in hs_games ('tetraflux', active). */
const FluxReward = (() => {
  const GAME = 'tetraflux', ROUNDS = 10, COINS = 1, MIN_SECONDS = 150;
  let ready = null;
  function load() {
    if (window.FGReward) return Promise.resolve(window.FGReward);
    return ready = ready || new Promise((res) => {
      const s = document.createElement('script'); s.src = '/js/fg-reward.js';
      s.onload = () => res(window.FGReward || null); s.onerror = () => res(null);
      document.head.appendChild(s);
    });
  }
  return {
    ROUNDS, MIN_SECONDS,
    get open() { return !!(window.FGReward && window.FGReward.open); },
    begin() { load().then((R) => { if (R) R.begin(GAME); }); },                          // a run starts
    give(done) { load().then((R) => { if (R) R.give(COINS, GAME, done); else done(); }); } // round ROUNDS cleared
  };
})();
