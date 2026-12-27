// 使われ方を数える部品（全アプリ共通。元は ai-secretary/public/katasamune/count.js）
// 送るのは「アプリ名.段階.どこから」の短い文字だけ。入力した内容・画像・名前は送らない。
// 同じブラウザは1日1回だけ。?kazoe=off を付けて開いた端末は、そのあとずっと数えない（作った人の分を除くため）
(() => {
  const el = document.currentScript, { app, change, click } = el.dataset;
  const HOST = 'https://ai-secretary-933c.onrender.com';
  const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch { /* 保存できなくても動く */ } };

  const own = new URLSearchParams(location.search).get('kazoe');
  if (own === 'off' || own === 'on') {
    set('kz-off', own === 'off' ? '1' : '');
    addEventListener('DOMContentLoaded', () => {
      const p = document.createElement('p');
      p.textContent = own === 'off' ? 'この端末は、人数に数えません' : 'この端末も、人数に数えます';
      Object.assign(p.style, { margin: 0, padding: '12px', textAlign: 'center', background: '#191919', color: '#fff' });
      document.body.prepend(p);
    });
  }
  if (get('kz-off') === '1' || navigator.webdriver) return;

  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Tokyo' });
  function send(stage, from) {
    const k = `kz-${app}-${stage}`;
    if (get(k) === today) return;
    set(k, today);
    const local = location.hostname === 'localhost';
    try { navigator.sendBeacon(`${local ? 'http://localhost:3100' : HOST}/c`, [app, stage, from].filter(Boolean).join('.')); } catch { /* 数えられなくても、道具は動く */ }
  }
  function source() {
    let h = '';
    try { h = new URL(document.referrer).hostname; } catch { /* 直接ひらいた */ }
    if (/(^|\.)(google|bing|yahoo|duckduckgo)\./.test(h)) return 'search';
    if (/(^|\.)note\.com$/.test(h)) return 'note';
    if (/(^|\.)(x\.com|twitter\.com|t\.co|instagram\.com|youtube\.com|facebook\.com|threads\.(net|com))$/.test(h)) return 'sns';
    return 'other';
  }
  send('open', source());

  // 中まで見た：画面を出したまま15秒以上いて、スクロールか操作をした
  let sec = 0, moved = false;
  const read = () => { if (sec >= 15 && moved) { clearInterval(t); send('read'); } };
  const t = setInterval(() => { if (document.visibilityState === 'visible') { sec += 1; read(); } }, 1000);
  for (const e of ['scroll', 'pointerdown', 'keydown']) addEventListener(e, () => { moved = true; read(); }, { passive: true, once: true });

  // 使った：道具の部分を実際に動かした（使った人は、中まで見た人にも入れる）
  const use = () => { send('read'); send('use'); };
  addEventListener('kazoe-use', use);
  if (change) document.addEventListener('input', (e) => { if (e.target.closest?.(change)) use(); });
  if (click) document.addEventListener('click', (e) => { if (e.target.closest?.(click)) use(); });
})();
