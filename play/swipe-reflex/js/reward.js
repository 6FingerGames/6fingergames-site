/* SWIPE REFLEX: the HS reward. The ONE place where this game gives HARD STEEL COIN.
   HS is rare on purpose (it buys games on the site): 1 HS, once per run, for a flawless streak of 100 cards in a row
   (combo 100, no miss between). Decided with the user, 2026-12-21.
   The window itself is the site's shared one: /js/fg-reward.js (window.FGReward).
   Server side the game needs its row in hs_games ('swipe-reflex', active). */
const SwipeReward = (() => {
  const GAME = 'swipe-reflex', COMBO = 100, COINS = 1;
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
    COMBO,
    get open() { return !!(window.FGReward && window.FGReward.open); },
    begin() { load().then((R) => { if (R) R.begin(GAME); }); },                          // a run starts
    give(done) { load().then((R) => { if (R) R.give(COINS, GAME, done); else done(); }); } // combo 100 reached
  };
})();
