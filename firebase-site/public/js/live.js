(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const L = (ko, en) => [el('span', { lang: 'ko', textContent: ko }), ' ', el('span', { lang: 'en', className: 'en-p', textContent: en || ko })];
  const pick = (ko, en) => Lang.pick(ko, en, ' / ');
  const again = () => window.ScrollTrigger && requestAnimationFrame(() => ScrollTrigger.refresh());
  let legal = () => {}; Lang.on(() => legal());

  /* 작은 화면 메뉴 */
  const nav = $('#nav'), mb = $('#menu-btn');
  const menu = on => { nav.classList.toggle('open', on); mb.setAttribute('aria-expanded', on); };
  mb.onclick = () => menu(!nav.classList.contains('open'));
  nav.onclick = e => { if (e.target.closest('a')) menu(false); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); mb.focus(); } });
  document.addEventListener('click', e => { if (!e.target.closest('.site-header')) menu(false); });

  /* 관리자가 채운 내용. 비어 있는 항목은 화면에 나오지 않습니다. */
  function fill(s) {
    ['about', 'greeting', 'brand', 'harrison', 'reply', 'transit'].forEach(k => {
      if (!s[k + 'Ko']) return;
      $$(`[data-site=${k}]`).forEach(n => { n.replaceChildren(...L(s[k + 'Ko'], s[k + 'En'])); n.hidden = false; });
      $$(`[data-wrap=${k}]`).forEach(n => { n.hidden = false; });
      if (k === 'transit') $('#fact-transit').hidden = false;
    });
    if (s.phone) { $('#fact-phone').hidden = false; $('#fact-phone dd').replaceChildren(el('a', { href: 'tel:' + s.phone.replace(/[^+\d]/g, ''), textContent: s.phone })); }
    if (s.email) { $('#fact-email').hidden = false; $('#fact-email dd').replaceChildren(el('a', { href: 'mailto:' + s.email, textContent: s.email })); }
    if (s.retentionKo) { $('[data-retention=ko]').textContent = s.retentionKo; $('[data-retention=en]').textContent = s.retentionEn || s.retentionKo; }
    legal = () => $('#legal').textContent = [s.bizNo && `${pick('사업자등록번호', 'Business no.')} ${s.bizNo}`, s.deviceNo && `${pick('의료기기 허가·신고', 'Medical device no.')} ${s.deviceNo}`].filter(Boolean).join(' · ');
    legal(); again();
  }
  const soft = (p, f) => p.then(f).catch(() => {});
  soft(Store.site(), fill);
  soft(Store.list('history'), r => { if (!r.length) return; r.sort((a, b) => String(a.year).localeCompare(String(b.year))); $('#hist-list').append(...r.map(h => el('li', {}, el('span', { className: 'year', textContent: h.year }), el('span', {}, ...L(h.ko, h.en))))); $('#history').hidden = false; again(); });
  soft(Store.list('notices', true), r => { if (!r.length) return; r.sort((a, b) => b.date.localeCompare(a.date)); $('#news-list').append(...r.slice(0, 6).map(n => el('li', {}, el('time', { textContent: n.date }), el('div', {}, el('h3', {}, ...L(n.titleKo, n.titleEn)), el('p', {}, ...L(n.bodyKo, n.bodyEn)))))); $('#news').hidden = $('#nav-news').hidden = false; again(); });

  /* 문의 */
  const form = $('#inquiry'), t0 = Date.now();
  const bad = i => i.type === 'checkbox' ? !i.checked : !i.value.trim() || !i.checkValidity();
  function mark(i) {
    const wrong = bad(i), box = i.closest('.field, .consent'), id = i.id + '-e'; document.getElementById(id)?.remove();
    i.setAttribute('aria-invalid', wrong); i.removeAttribute('aria-describedby');
    if (wrong) { box.append(el('span', { className: 'err', id, textContent: i.type === 'checkbox' ? pick('동의가 필요합니다.', 'Consent is required.') : i.type === 'email' && i.value ? pick('이메일 주소를 확인해 주세요.', 'Check the email address.') : pick('입력해 주세요.', 'Required.') })); i.setAttribute('aria-describedby', id); }
    return wrong;
  }
  form.addEventListener('input', e => e.target.getAttribute('aria-invalid') === 'true' && mark(e.target));
  form.onsubmit = async e => {
    e.preventDefault();
    const wrong = [...form.querySelectorAll('[required]')].filter(mark); if (wrong.length) return wrong[0].focus();
    const d = Object.fromEntries(new FormData(form)), st = $('#form-status'), b = form.querySelector('[type=submit]');
    if (d.website || Date.now() - t0 < 2500) { st.textContent = pick('잠시 후 다시 보내 주세요.', 'Please try again in a moment.'); return; }
    delete d.website; Object.keys(d).forEach(k => d[k] = d[k].trim());
    b.disabled = true; st.textContent = pick('보내는 중입니다.', 'Sending.');
    try { await Store.sendInquiry(d); form.reset(); st.textContent = pick('문의를 받았습니다. 담당자가 확인한 뒤 연락드리겠습니다.', 'We received your inquiry and will get back to you.'); }
    catch (x) { st.textContent = pick('보내지 못했습니다. 입력한 내용은 그대로 있으니 잠시 후 다시 시도해 주세요.', 'Not sent. Your text is still here, so please try again shortly.'); }
    b.disabled = false;
  };
})();
