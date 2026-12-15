/* OLDIES vs ALIEN: the site lock (the same lock as MINE COLLAPSE and the other live games).
   The game runs only on 6fingergames.com: as a page and inside a frame. Anywhere else the page is replaced by a
   note with the link to the site, and game.js stops before it starts. allowLocalhost lets it run on this PC's test
   server; tools/pack.js turns it off in the build that goes to the site. */
const Lock = (() => {
  const L = { hosts: ['6fingergames.com', 'www.6fingergames.com'], allowLocalhost: false, url: 'https://6fingergames.com', title: 'OLDIES vs ALIEN' };
  const hostOK = (h) => L.hosts.indexOf(h) !== -1 || (L.allowLocalhost && (h === 'localhost' || h === '127.0.0.1'));
  function framedOK() {
    if (window.top === window.self) return true;
    try { return hostOK(window.top.location.hostname); } catch (e) { }
    try {
      const ao = location.ancestorOrigins;
      if (ao && ao.length) {
        for (let i = 0; i < ao.length; i++) if (!hostOK(new URL(ao[i]).hostname)) return false;
        return true;
      }
    } catch (e) { }
    try { if (document.referrer) return hostOK(new URL(document.referrer).hostname); } catch (e) { }
    return false;
  }
  let blocked = false;
  function ok() { return hostOK(location.hostname) && framedOK(); }
  function block() {
    blocked = true;
    document.documentElement.innerHTML =
      '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + L.title + '</title></head>' +
      '<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0b0f26;' +
      'color:#ffe27a;font-family:system-ui,sans-serif;text-align:center;padding:24px;box-sizing:border-box">' +
      '<div><h1 style="margin:0 0 18px">' + L.title + '</h1>' +
      '<p style="margin:0 0 22px;font-size:18px;color:#fff">This game can only be played on</p>' +
      '<a href="' + L.url + '" target="_top" style="color:#8dffa6;font-size:24px;font-weight:700">' +
      L.url.replace('https://', '') + '</a></div></body>';
  }
  return { ok, block, get blocked() { return blocked; } };
})();
