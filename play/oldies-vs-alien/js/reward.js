/* OLDIES vs ALIEN: the HS reward (the user, 2026-12-12). The ONE place where this game gives HARD STEEL COIN.
   HS is rare on purpose (it buys games on the site): 1 HS, once per run, after stealing COWS cows.
   COWS = 5, decided by the user after playtesting (2026-12-15: stealing a cow is hard, grandpa and grandma fight back
   well enough). The HUD shows it as "COWS 0 / COWS".
   A run that used a FREE continue (no ad was available) earns none; continues paid by a watched ad keep it.
   The window itself is the site's shared one, the same in every game: /js/fg-reward.js (window.FGReward).
   Server side the game needs its row in hs_games ('oldies-vs-alien', active). */
const OldiesReward = (() => {
  const GAME = 'oldies-vs-alien', COWS = 5, COINS = 1;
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
    COWS,                                          // cows needed in one run
    begin() { load().then((R) => { if (R) R.begin(GAME); }); },                           // a run starts
    give(done) { load().then((R) => { if (R) R.give(COINS, GAME, done); else done(); }); } // COWS cows stolen
  };
})();
