(() => {
  const root = document.documentElement, KEY = 'mdn-lang';
  let l = (navigator.language || 'ko').startsWith('ko') ? 'ko' : 'en';
  try { const s = localStorage.getItem(KEY); if (s) l = s === 'en' ? 'en' : 'ko'; } catch (e) {}
  if (location.hash === '#ko' || location.hash === '#en') l = location.hash.slice(1);
  const bs = [...document.querySelectorAll('[data-l]')];
  const set = v => { root.dataset.lang = root.lang = v; document.title = v === 'en' ? 'Privacy Policy | MD&Company' : '개인정보 처리방침 | 엠디앤컴퍼니 MD&Company'; bs.forEach(b => b.setAttribute('aria-pressed', b.dataset.l === v)); };
  bs.forEach(b => b.onclick = () => { set(b.dataset.l); try { localStorage.setItem(KEY, b.dataset.l); } catch (e) {} });
  set(l);
  const put = (q, t) => t && document.querySelectorAll(q).forEach(n => { n.textContent = t; });
  Store.site().then(s => {
    put('[data-retention=ko]', s.retentionKo); put('[data-retention=en]', s.retentionEn || s.retentionKo);
    put('[data-p=officerKo]', s.officerKo); put('[data-p=officerEn]', s.officerEn || s.officerKo);
    put('[data-p=phone]', s.phone); put('[data-p=email]', s.email);
  }).catch(() => {});
})();
