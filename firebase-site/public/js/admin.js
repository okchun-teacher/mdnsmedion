(() => {
  const $ = s => document.querySelector(s);
  const el = (tag, p = {}, ...k) => { const n = Object.assign(document.createElement(tag), p); n.append(...k.filter(x => x != null)); return n; };
  let tid; const toast = t => { $('#toast').textContent = t; clearTimeout(tid); tid = setTimeout(() => $('#toast').textContent = '', 3500); };
  const attempt = async (f, ok) => { try { await f(); if (ok) toast(ok); return true; } catch (e) { toast('처리하지 못했습니다. 인터넷 연결과 로그인 상태를 확인해 주세요.'); return false; } };
  const PRODUCT = { 'dual-decomp': '양방향 감압술 기구', 'dual-fusion': '양방향 유합술 기구', 'one-fusion': '단방향 유합술 기구', other: '기타' };

  /* 로그인 */
  $('#login-form').onsubmit = async e => {
    e.preventDefault(); const f = e.target, b = f.querySelector('button'); b.disabled = true; $('#login-msg').textContent = '';
    try { await Store.login(f.email.value, f.pw.value); f.pw.value = ''; }
    catch (x) { $('#login-msg').textContent = /not-connected|fetch|import/i.test(x.message) ? '아직 Firebase와 연결되지 않았습니다.' : x.code === 'auth/too-many-requests' ? '시도가 많아 잠시 막혔습니다. 조금 뒤 다시 해 주세요.' : '이메일이나 비밀번호를 확인해 주세요.'; }
    b.disabled = false;
  };
  $('#logout').onclick = () => attempt(() => Store.logout());
  /* 탭 */
  const VIEW = {
    inq: ['문의', '새 문의가 위에 나옵니다. 보관 기간이 지난 문의는 삭제해 주세요.', inquiries],
    site: ['회사 정보', '비워 둔 항목은 사이트에 나오지 않습니다. 영어를 비우면 한국어가 대신 나옵니다.', site],
    history: ['연혁', '하나 이상 넣으면 사이트에 연혁이 생깁니다.', () => records('history')],
    notices: ['소식', '공개로 저장한 최근 6개가 사이트에 나옵니다.', () => records('notices')],
  };
  let tab, dirty = false;
  $('#tabs').onclick = e => { const b = e.target.closest('button'); if (b) open(b.dataset.tab); };
  addEventListener('beforeunload', e => { if (dirty) e.preventDefault(); });
  async function open(t) {
    if (dirty && t !== tab && !confirm('저장하지 않은 내용이 있습니다. 이동할까요?')) return;
    tab = t; dirty = false; document.querySelectorAll('#tabs button').forEach(b => b.toggleAttribute('aria-current', false));
    $(`[data-tab=${t}]`).setAttribute('aria-current', 'page'); [$('#title').textContent, $('#hint').textContent] = VIEW[t];
    $('#body').textContent = '불러오는 중입니다.';
    try { const n = await VIEW[t][2](); if (tab === t) $('#body').replaceChildren(...n); }
    catch (e) { if (tab === t) $('#body').replaceChildren(el('p', { textContent: '불러오지 못했습니다.' }), el('button', { className: 'plain', textContent: '다시 불러오기', onclick: () => open(t) })); }
  }
  const field = (k, label, v = '', o = {}) => el('label', {}, label, el(o.long ? 'textarea' : 'input', { name: k, value: v, maxLength: o.long ? 3000 : 200, ...(o.long ? {} : { type: o.type || 'text' }), required: !!o.req }));
  const track = f => { f.addEventListener('input', () => dirty = true); return f; };

  async function inquiries() {
    const r = await Store.inquiries(); $('#n-new').textContent = r.filter(i => i.status === 'new').length || '';
    if (!r.length) return [el('p', { className: 'empty', textContent: '아직 받은 문의가 없습니다.' })];
    return r.map(i => {
      const isNew = i.status === 'new';
      const reply = el('a', { href: `mailto:${encodeURIComponent(i.email).replace('%40', '@')}?subject=${encodeURIComponent('[엠디앤컴퍼니] 문의 답변')}`, textContent: i.email });
      return el('article', { className: 'row' + (isNew ? ' new' : '') }, el('div', { className: 'row-h' }, el('b', { textContent: `${i.name}, ${i.org}` }), el('small', { textContent: i.createdAt ? i.createdAt.toLocaleString('ko-KR', { dateStyle: 'medium', timeStyle: 'short' }) : '' })),
        el('div', {}, `${PRODUCT[i.product] || i.product} · `, reply, [i.tel, i.country].filter(Boolean).map(x => ' · ' + x).join('')), i.message ? el('p', { textContent: i.message }) : null,
        el('div', { className: 'acts' }, el('button', { className: 'plain', textContent: isNew ? '처리 완료로 바꾸기' : '새 문의로 되돌리기', onclick: async () => { if (await attempt(() => Store.setStatus(i.id, isNew ? 'done' : 'new'), '상태를 바꿨습니다.')) open('inq'); } }),
          el('button', { className: 'plain danger', textContent: '삭제', onclick: async () => { if (confirm(`${i.name} 님의 문의를 삭제할까요? 되돌릴 수 없습니다.`) && await attempt(() => Store.remove('inquiries', i.id), '삭제했습니다.')) open('inq'); } })));
    });
  }

  async function site() {
    const s = await Store.site(), f = track(el('form')), pair = (k, l) => el('div', { className: 'two' }, field(k + 'Ko', l, s[k + 'Ko'], { long: 1 }), field(k + 'En', l + ' (영어)', s[k + 'En'], { long: 1 }));
    f.append(
      el('section', { className: 'group' }, el('h2', { textContent: '연락처와 사업자 정보' }), el('div', { className: 'two' }, field('phone', '대표 전화', s.phone), field('email', '문의받을 이메일', s.email, { type: 'email' }), field('bizNo', '사업자등록번호', s.bizNo), field('deviceNo', '의료기기 허가·신고 번호', s.deviceNo)), pair('reply', '문의 회신 안내'), pair('transit', '대중교통 안내')),
      el('section', { className: 'group' }, el('h2', { textContent: '회사와 제품 소개' }), pair('about', '회사 소개'), pair('greeting', '대표 인사말'), pair('brand', 'S-MEDiOn 소개'), pair('harrison', 'Harrison Glider 소개')),
      el('section', { className: 'group' }, el('h2', { textContent: '개인정보 처리방침' }), el('div', { className: 'two' }, field('officerKo', '개인정보 담당자 (이름 또는 부서)', s.officerKo || '박진희 (대표이사)'), field('officerEn', '개인정보 담당자 (영어)', s.officerEn || 'Jinhee Park (Representative Director)'), field('retentionKo', '보관 기간', s.retentionKo || '문의 처리 완료 후 최대 1년', { req: 1 }), field('retentionEn', '보관 기간 (영어)', s.retentionEn || 'up to one year after your inquiry is closed', { req: 1 }))),
      el('div', { className: 'save' }, el('button', { className: 'btn', textContent: '회사 정보 저장' })));
    f.onsubmit = async e => { e.preventDefault(); const v = Object.fromEntries([...new FormData(f)].map(([k, x]) => [k, x.trim()])); if (await attempt(() => Store.saveSite(v), '저장했습니다. 사이트를 새로고침하면 보입니다.')) dirty = false; };
    return [f];
  }

  async function records(kind) {
    const hist = kind === 'history', r = await Store.list(kind); r.sort((a, b) => hist ? String(a.year).localeCompare(String(b.year)) : b.date.localeCompare(a.date));
    const slot = el('div');
    const edit = x => {
      const f = track(el('form', { className: 'edit' })), today = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
      f.append(hist ? field('year', '연도 (예: 2024 또는 2024.03)', x.year, { req: 1 }) : field('date', '날짜', x.date || today, { type: 'date', req: 1 }),
        ...(hist ? [el('div', { className: 'two' }, field('ko', '내용', x.ko, { req: 1 }), field('en', '내용 (영어)', x.en))] : [el('div', { className: 'two' }, field('titleKo', '제목', x.titleKo, { req: 1 }), field('titleEn', '제목 (영어)', x.titleEn), field('bodyKo', '내용', x.bodyKo, { long: 1, req: 1 }), field('bodyEn', '내용 (영어)', x.bodyEn, { long: 1 })), el('label', { className: 'chk' }, el('input', { type: 'checkbox', name: 'published', checked: x.published ?? true }), '사이트에 공개')]),
        el('div', { className: 'acts' }, el('button', { className: 'btn', textContent: '저장' }), el('button', { type: 'button', className: 'plain', textContent: '취소', onclick: () => { dirty = false; slot.replaceChildren(); } })));
      f.onsubmit = async e => { e.preventDefault(); const v = Object.fromEntries([...new FormData(f)].map(([k, t]) => [k, t.trim()])); if (!hist) v.published = f.published.checked; if (await attempt(() => Store.save(kind, x.id, v), '저장했습니다.')) { dirty = false; open(kind); } };
      slot.replaceChildren(f); f.querySelector('input').focus();
    };
    const add = el('button', { className: 'btn', textContent: hist ? '연혁 추가' : '소식 쓰기', onclick: () => edit({}) });
    return [slot, add, el('div', { style: 'height:22px' }), ...(r.length ? r.map(x => el('article', { className: 'row' }, el('div', { className: 'row-h' }, el('b', { textContent: hist ? x.year : x.titleKo }), el('small', { textContent: hist ? '' : `${x.date} · ${x.published ? '공개' : '비공개'}` })), el('p', { textContent: hist ? x.ko : x.bodyKo }),
      el('div', { className: 'acts' }, el('button', { className: 'plain', textContent: '수정', onclick: () => edit(x) }), el('button', { className: 'plain danger', textContent: '삭제', onclick: async () => { if (confirm('삭제할까요? 되돌릴 수 없습니다.') && await attempt(() => Store.remove(kind, x.id), '삭제했습니다.')) open(kind); } })))) : [el('p', { className: 'empty', textContent: hist ? '아직 연혁이 없습니다.' : '아직 소식이 없습니다.' })])];
  }

  Store.onUser(u => {
    const ok = !!u?.admin; $('#login').hidden = ok; $('#app').hidden = !ok;
    if (u && !ok) $('#login-msg').textContent = u.error ? '관리자 권한을 확인하지 못했습니다. 잠시 후 새로고침해 주세요.' : `이 계정은 관리자로 등록되지 않았습니다. 등록에 필요한 UID: ${u.uid}`;
    if (ok) open('inq'); else $('#body').replaceChildren();
  }).catch(() => { $('#login-msg').textContent = '아직 Firebase와 연결되지 않았습니다.'; });
})();
