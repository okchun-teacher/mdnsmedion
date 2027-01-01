/* 특허 표시.
   show: true 로 바꾸면 모두에게 보입니다. false 일 때는 주소 끝에 ?preview=patents 를 붙인 사람에게만 보입니다.
   reg: 등록번호. 비어 있으면 출원번호(app)를 보여 줍니다.
   products: 이 특허가 쓰인 기구의 카탈로그 이름. 적으면 기구 사진에 특허 번호가 붙습니다. 확인된 것만 적습니다. */
(() => {
  const PATENTS = {
    show: false,
    list: [
      { ko: '인공보형물 삽입 가이드 장치', en: 'Implant insertion guide', dKo: '보형물이 들어갈 길을 잡는 가이드와 로드', dEn: 'A guide and rod that set the path for the implant', reg: '10-2392064', app: '10-2020-0098665', year: 2020, products: [] },
      { ko: '보형물 삽입 가이드 장치', en: 'Adjustable implant guide', dKo: '보형물 크기에 맞춰 통로 너비가 변하는 가이드', dEn: 'A guide whose channel width adapts to the implant', reg: '', app: '10-2022-0002147', year: 2022, products: [] },
      { ko: '척추내시경 장치', en: 'Spinal endoscope', dKo: '수술 도구를 받쳐 안내하는 트랙이 있는 내시경', dEn: 'An endoscope with a track that supports and guides tools', reg: '', app: '10-2019-0143618', year: 2019, products: [] },
      { ko: '물관일체형 척추내시경 장치', en: 'Endoscope with integrated sheath', dKo: '내시경 둘레로 물길을 낸 일체형 구조', dEn: 'A one-piece design with a fluid channel around the scope', reg: '', app: '10-2019-0154720', year: 2019, products: [] },
      { ko: '개폐가능한 척추 내시경 장치', en: 'Openable spinal endoscope', dKo: '통로 한쪽을 커버로 여닫는 내시경', dEn: 'An endoscope whose channel opens and closes with a cover', reg: '', app: '10-2018-0031878', year: 2018, products: [] },
      { ko: '내시경장치 (견인손잡이형)', en: 'Endoscope with retractor handle', dKo: '리트랙터와 내시경, 물길을 하나로 묶은 구조', dEn: 'Retractor, scope and fluid channel in one body', reg: '', app: '10-2019-0015670', year: 2019, products: [] },
      { ko: '내시경장치 (착탈 리트랙터형)', en: 'Endoscope with detachable retractor', dKo: '쉬스에 리트랙터를 끼우고 빼는 구조', dEn: 'A retractor that attaches to and detaches from the sheath', reg: '', app: '10-2019-0015669', year: 2019, products: [] },
      { ko: '수술용 물받이', en: 'Surgical water barrier', dKo: '수술 부위 둘레의 물을 모아 밖으로 빼는 물받이', dEn: 'Collects fluid around the surgical site and drains it away', reg: '', app: '10-2019-0094335', year: 2019, products: [] },
    ],
  };
  const preview = new URLSearchParams(location.search).get('preview')?.split(',').includes('patents');
  const on = PATENTS.show || preview;
  const el = (t, p = {}, ...k) => { const n = Object.assign(document.createElement(t), p); n.append(...k); return n; };
  const two = (ko, en) => [el('span', { lang: 'ko', textContent: ko }), ' ', el('span', { lang: 'en', textContent: en })];

  // 카탈로그 기구에 붙는 번호. 등록번호가 있는 특허만 붙입니다.
  window.patentOf = (name, index) => {
    if (!on) return '';
    const hit = PATENTS.list.filter(p => p.reg && p.products.includes(name)).map(p => p.reg);
    if (!hit.length && preview && !PATENTS.show && index === 0) return '<span class="patent-chip"><span lang="ko">특허 번호 자리 (예시)</span><span lang="en">Patent no. (sample)</span></span>';
    return hit.length ? `<span class="patent-chip"><span lang="ko">특허 제${hit.join(', ')}호</span><span lang="en">KR Patent ${hit.join(', ')}</span></span>` : '';
  };
  if (!on) return;
  const sec = document.getElementById('patents');
  document.getElementById('patent-list').append(...PATENTS.list.map(p => el('li', { className: 'glass' },
    el('span', { className: 'glass-year' }, ...two(`${p.year}년 출원`, `Filed ${p.year}`)),
    el('h3', {}, ...two(p.ko, p.en)),
    el('p', {}, ...two(p.dKo, p.dEn)),
    el('span', { className: 'glass-no' }, ...(p.reg ? two(`특허 제${p.reg}호`, `KR Patent ${p.reg}`) : two(`등록 특허\n출원번호 ${p.app}`, `Registered\nApplication ${p.app}`))))));
  sec.hidden = false;
  // 유리 표면의 빛이 마우스를 따라갑니다
  sec.addEventListener('pointermove', e => sec.querySelectorAll('.glass').forEach(c => { const r = c.getBoundingClientRect(); c.style.setProperty('--x', e.clientX - r.left + 'px'); c.style.setProperty('--y', e.clientY - r.top + 'px'); }));
})();
