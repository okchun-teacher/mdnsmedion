/* 로고의 주황색 선을 사이트 곳곳에 잇습니다.
   SHOW 를 true 로 바꾸면 모두에게 보입니다. false 일 때는 ?preview=line 을 붙인 사람에게만 보입니다. */
(() => {
  const SHOW = false;
  if (!SHOW && !(new URLSearchParams(location.search).get('preview') || '').split(',').includes('line')) return;
  const $ = s => document.querySelector(s), NS = 'http://www.w3.org/2000/svg';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || !window.gsap || !window.ScrollTrigger;
  document.documentElement.classList.add('line-on');

  // 로고에서 잰 꺾임 모양: 로고 가로 480px 기준, 선 높이를 0으로 둔 좌표
  const SHAPE = [[0, 0], [12.5, -36.5], [35.5, 30.5], [58.5, -36.5], [72, 0], [140, 0], [158, -19.5], [178, 0]], DOT = 213;
  const mk = (t, a, p) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); p && p.append(n); return n; };

  // host 안에 선을 그립니다. at(w, h)는 꺾임이 시작하는 x, 선의 y, 배율 k, 굵기 sw, 시작 x0 를 돌려줍니다
  function draw(host, cls, at) {
    const svg = mk('svg', { class: 'logo-line ' + cls, 'aria-hidden': 'true' });
    const path = mk('path', { pathLength: 1, fill: 'none', stroke: 'currentColor', 'stroke-linejoin': 'round' }, svg), dot = mk('circle', { fill: 'currentColor' }, svg);
    host.prepend(svg);
    const lay = () => {
      const { width: w, height: h } = svg.getBoundingClientRect(); if (!w) return;
      const o = at(w, h), X = v => (o.x + v * o.k).toFixed(1), Y = v => (o.y + v * o.k).toFixed(1);
      path.setAttribute('d', `M${o.x0 || 0} ${o.y}L${SHAPE.map(([x, y]) => X(x) + ' ' + Y(y)).join('L')}L${w} ${o.y}`);
      path.setAttribute('stroke-width', o.sw); dot.setAttribute('cx', X(DOT)); dot.setAttribute('cy', o.y); dot.setAttribute('r', o.sw * 2.1);
      svg.style.setProperty('--x0', (o.x0 || 0) + 'px');
      svg.style.setProperty('--dot', (o.x + DOT * o.k - (o.x0 || 0)) / (w - (o.x0 || 0)));
    };
    new ResizeObserver(lay).observe(svg); lay();
    const set = v => { path.style.strokeDashoffset = 1 - v; dot.style.transform = `scale(${v >= +svg.style.getPropertyValue('--dot') ? 1 : 0})`; };
    set(still ? 1 : 0);
    return { svg, set };
  }
  const grow = (l, vars) => { const s = { v: 0 }; return gsap.to(s, { v: 1, onUpdate: () => l.set(s.v), ...vars }); };

  // 1. 첫 화면: 기구 뒤로 선이 한 번 그려집니다
  const hero = draw($('.hero'), 'line-hero', (w, h) => {
    const r = $('#slides').getBoundingClientRect(), b = $('.hero').getBoundingClientRect(), wide = w > 900, k = wide ? Math.min(2.5, r.width / 250) : r.width / 290;
    return { x0: wide ? r.left - b.left : 0, x: r.left - b.left + r.width * (wide ? .1 : .08), y: Math.round(r.top - b.top + r.height * .76), k, sw: wide ? 4 : 3 };
  });
  if (!still) grow(hero, { duration: 2, delay: .5, ease: 'power2.inOut' });

  // 2. 대표 제품: 어두운 배경 아래쪽을 지나갑니다
  const feat = draw($('.featured'), 'line-featured', (w, h) => {
    const wrap = Math.min(w, 1240), side = (w - wrap) / 2 + (w < 720 ? 16 : 40), k = w > 800 ? 1.15 : .8;
    return { x: w - side - DOT * k - 40, y: h - (w > 800 ? 62 : 40), k, sw: w > 800 ? 3 : 2.5 };
  });
  if (!still) grow(feat, { ease: 'none', scrollTrigger: { trigger: '.featured', start: 'top 70%', end: 'bottom 95%', scrub: .6 } });

  // 3. 특허: 유리 카드 뒤로 크게 지나갑니다
  const pat = $('#patents');
  if (!pat.hidden) {
    pat.querySelector('.pulse').remove();
    const l = draw(pat, 'line-patents', (w, h) => { const k = Math.min(5, w / 250), g = $('#patent-list').getBoundingClientRect(), p = pat.getBoundingClientRect(); return { x: w / 2 - 107 * k, y: Math.round(g.top - p.top + g.height / 2), k, sw: w > 800 ? 5 : 4 }; });
    if (!still) grow(l, { ease: 'none', scrollTrigger: { trigger: pat, start: 'top 65%', end: 'center 45%', scrub: .6 } });
  }

  // 4. 머리글: 읽은 만큼 선이 자라고 끝에 로고의 점이 붙습니다
  const bar = document.createElement('i'); bar.className = 'read-line'; bar.setAttribute('aria-hidden', 'true'); $('.site-header').append(bar);
  const read = () => { const r = document.documentElement, max = r.scrollHeight - innerHeight; bar.style.setProperty('--p', max > 0 ? Math.min(1, scrollY / max) : 0); };
  addEventListener('scroll', read, { passive: true }); addEventListener('resize', read); read();

  // 5. 맨 아래: 로고 속 선이 화면 끝까지 이어집니다
  const fl = document.createElement('i'); fl.className = 'foot-line'; fl.setAttribute('aria-hidden', 'true'); $('.footer-logo').after(fl);
})();
