(function () {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 980px)');
  const header = document.querySelector('.header');
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.navigation');
  const modal = document.querySelector('.modal');
  const progress = document.querySelector('.scroll-progress');
  const form = document.querySelector('.form');
  function setMenu(open, restoreFocus = false) {
    header.classList.toggle('is-menu-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    navigation.inert = mobile.matches && !open;
    if (restoreFocus) menuButton.focus();
  }
  setMenu(false);
  menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  mobile.addEventListener('change', () => setMenu(false));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && header.classList.contains('is-menu-open')) setMenu(false, true);
  });
  document.addEventListener('click', e => {
    if (!header.contains(e.target) && header.classList.contains('is-menu-open')) setMenu(false);
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor || e.button > 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const hash = anchor.getAttribute('href');
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    e.preventDefault();
    const circle = anchor.dataset.tariffSelect || anchor.closest('[data-tariff]')?.dataset.tariff;
    if (hash === '#apply' && circle) {
      const select = document.getElementById('f-tariff');
      select.value = circle;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      form.classList.remove('is-sent');
    }
    if (anchor.closest('.modal-overlay')) window.BS_MODAL?.close();
    setMenu(false);
    const top = target.getBoundingClientRect().top + scrollY - header.getBoundingClientRect().height - 20;
    scrollTo({ top: Math.max(0, top), behavior: reduce.matches ? 'instant' : 'smooth' });
    if (location.hash !== hash) history.pushState(null, '', hash);
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  });
  const sectionLinks = [...navigation.querySelectorAll('a')];
  if ('IntersectionObserver' in window) {
    const sections = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        sectionLinks.forEach(link => link.classList.toggle('is-active', link.hash === '#' + entry.target.id));
      });
    }, { rootMargin: '-15% 0px -65% 0px' });
    ['about', 'people', 'format', 'circles'].forEach(id => sections.observe(document.getElementById(id)));
  }
  let scrollQueued = false;
  function updateScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = 'scaleX(' + Math.max(0, Math.min(1, max > 0 ? scrollY / max : 0)) + ')';
    header.classList.toggle('is-scrolled', scrollY > 40);
    scrollQueued = false;
  }
  addEventListener('scroll', () => {
    if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateScroll); }
  }, { passive: true });
  addEventListener('resize', updateScroll, { passive: true });
  updateScroll();

  const hero = document.querySelector('.hero');
  const sculpture = document.querySelector('.sculpture-tilt');
  hero.addEventListener('pointermove', e => {
    if (reduce.matches || e.pointerType === 'touch') return;
    const rect = hero.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - .5;
    const y = (e.clientY - rect.top) / rect.height - .5;
    sculpture.style.transform = 'perspective(1000px) rotateY(' + x * 10 + 'deg) rotateX(' + -y * 8 + 'deg) translate3d(' + x * 13 + 'px,' + y * 10 + 'px,0)';
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { sculpture.style.transform = ''; });
  if (window.gsap && window.ScrollTrigger && !reduce.matches) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from('.hero__word', { y: 55, opacity: .1, duration: 1.15, stagger: .13, ease: 'power3.out', clearProps: 'transform,opacity' });
    gsap.from('.hero-art', { y: 30, opacity: 0, duration: 1.5, delay: .12, ease: 'power3.out', clearProps: 'transform,opacity' });
    ScrollTrigger.batch('.reveal', { start: 'top 94%', once: true, onEnter: elements => gsap.fromTo(elements, { y: 25, opacity: .5 }, { y: 0, opacity: 1, duration: .85, stagger: .06, ease: 'power3.out', clearProps: 'transform,opacity' }) });
    gsap.to('.apply-asterisk', { rotation: 150, ease: 'none', scrollTrigger: { trigger: '#apply', start: 'top bottom', end: 'bottom top', scrub: 1 } });
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }

  const peopleRail = document.querySelector('.people-rail');
  document.querySelectorAll('[data-people]').forEach(button => button.addEventListener('click', () => {
    const distance = peopleRail.clientWidth * .78 * (button.dataset.people === 'next' ? 1 : -1);
    peopleRail.scrollBy({ left: distance, behavior: reduce.matches ? 'instant' : 'smooth' });
  }));
  const people = {
    rogozin: { name: 'Артём Рогозин', business: 'Центральная Похоронная служба', text: 'Руководитель Центральной Похоронной службы. Участник сообщества Business Syndicate.', video: true },
    roma: { name: 'Рома База', business: 'Бар «Связи»', text: 'Основатель бара «Связи». Участник сообщества Business Syndicate.', video: true },
    tony: { name: 'Антон Коновалов', business: 'TonyCars', text: 'Основатель TonyCars. Автомобильный бизнес и сообщество предпринимателей.' },
    leonova: { name: 'Ксюша Леонова', business: 'Раска', text: 'Основательница проекта «Раска». Участница сообщества Business Syndicate.' },
    selezneva: { name: 'Анна Силантьева', business: 'Спа-химчистка', text: 'Владелица спа-химчистки. Участница сообщества Business Syndicate.' },
    kormushonkov: { name: 'Кирилл Кормушонков', business: 'Тату-студия', text: 'Основатель тату-студии. Участник сообщества Business Syndicate.', video: true },
    bubnov: { name: 'Александр Бубнов', business: 'CleanBiz', text: 'Основатель CleanBiz — профессиональной уборки коммерческих помещений.' }
  };
  document.querySelectorAll('[data-person]').forEach(button => button.addEventListener('click', () => {
    const key = button.dataset.person;
    const person = people[key];
    if (!person) return;
    modal.classList.remove('modal--photo');
    window.BS_MODAL.open('<img class="dossier-thumb" src="assets/images/p-' + key + '.webp" alt="' + person.name + '"><span class="dossier-tag">Люди Syndicate</span><h3 class="dossier-name">' + person.name + '</h3><p>' + person.business + '</p><p>' + person.text + '</p>' + (person.video ? '<video controls playsinline preload="metadata" src="https://raw.githubusercontent.com/invisibleyobic/MasterMindnn/e24b4ea5be439b42f0baf06043628e01f5052c1a/assets/video/review-' + key + '.mp4"></video>' : ''));
  }));
  document.querySelectorAll('[data-photo]').forEach(button => button.addEventListener('click', () => {
    modal.classList.add('modal--photo');
    window.BS_MODAL.open('<img class="modal-photo" src="' + button.dataset.photo + '" alt="Участники мастермайнда Business Syndicate">');
  }));
  document.querySelectorAll('[data-tariff]').forEach(card => {
    ['click', 'keydown'].forEach(type => card.addEventListener(type, () => modal.classList.remove('modal--photo')));
  });

  /* The background is an abstract ambient field; its dots are not people or data. */
  const atmosphere = document.getElementById('atmosphere');
  const ambient = atmosphere.getContext('2d');
  if (ambient) {
    let width = 0, height = 0, last = 0;
    let particles = [];
    function resizeAtmosphere() {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      width = innerWidth; height = innerHeight;
      atmosphere.width = Math.round(width * dpr); atmosphere.height = Math.round(height * dpr);
      ambient.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = Array.from({ length: width < 700 ? 26 : 57 }, () => ({ x: Math.random() * width, y: Math.random() * height, vx: (Math.random() - .5) * .11, vy: (Math.random() - .5) * .11, red: Math.random() > .83 }));
      drawAtmosphere(false);
    }
    function drawAtmosphere(move) {
      ambient.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (move) { p.x = (p.x + p.vx + width) % width; p.y = (p.y + p.vy + height) % height; }
        ambient.fillStyle = p.red ? 'rgba(250,30,50,.6)' : 'rgba(180,178,190,.22)';
        ambient.fillRect(p.x, p.y, p.red ? 1.5 : 1, p.red ? 1.5 : 1);
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j], dx = p.x - q.x, dy = p.y - q.y, distance = Math.hypot(dx, dy);
          if (distance > 110) continue;
          ambient.strokeStyle = 'rgba(180,178,190,' + (1 - distance / 110) * .055 + ')';
          ambient.lineWidth = .5; ambient.beginPath(); ambient.moveTo(p.x, p.y); ambient.lineTo(q.x, q.y); ambient.stroke();
        }
      }
    }
    function ambientFrame(time) {
      if (!document.hidden && time - last > 40) { last = time; drawAtmosphere(!reduce.matches); }
      if (!reduce.matches) requestAnimationFrame(ambientFrame);
    }
    resizeAtmosphere();
    addEventListener('resize', resizeAtmosphere, { passive: true });
    if (!reduce.matches) requestAnimationFrame(ambientFrame);
    reduce.addEventListener('change', () => { if (!reduce.matches) requestAnimationFrame(ambientFrame); else drawAtmosphere(false); });
  }

  /* Interactive typographic network, with real spring interpolation and a static reduced-motion mode. */
  const canvas = document.getElementById('connection-canvas');
  const field = document.querySelector('.network-field');
  const ctx = canvas.getContext('2d');
  const wordButtons = [...document.querySelectorAll('[data-network-word]')];
  const status = document.getElementById('network-status');
  if (!ctx) { field.classList.add('no-canvas'); return; }
  let graphWidth = 0, graphHeight = 0, points = [], activeWord = '', activeIndex = -1, visible = false, graphFrameId = 0;
  const mouse = { x: -10000, y: -10000 };
  function wordTargets(word, count) {
    const sample = document.createElement('canvas'); sample.width = Math.floor(graphWidth); sample.height = Math.floor(graphHeight);
    const brush = sample.getContext('2d', { willReadFrequently: true });
    if (!brush) return [];
    let size = Math.min(graphWidth / Math.max(word.length * .72, 4), graphHeight * .42);
    brush.font = '800 ' + size + 'px Manrope,Arial,sans-serif';
    const measured = brush.measureText(word).width;
    if (measured > graphWidth * .84) size *= graphWidth * .84 / measured;
    brush.font = '800 ' + size + 'px Manrope,Arial,sans-serif';
    brush.textAlign = 'center'; brush.textBaseline = 'middle'; brush.fillStyle = '#fff';
    brush.fillText(word, graphWidth / 2, graphHeight / 2);
    const pixels = brush.getImageData(0, 0, sample.width, sample.height).data;
    const targets = [];
    const step = graphWidth < 600 ? 3 : 4;
    for (let y = 0; y < sample.height; y += step) for (let x = 0; x < sample.width; x += step) if (pixels[(y * sample.width + x) * 4 + 3] > 170) targets.push({ x, y });
    if (!targets.length) return [];
    return Array.from({ length: count }, (_, i) => targets[Math.floor(i * targets.length / count)]);
  }
  function assignTargets() {
    const targets = activeWord ? wordTargets(activeWord, points.length) : [];
    points.forEach((point, i) => { point.tx = targets[i]?.x ?? point.homeX; point.ty = targets[i]?.y ?? point.homeY; });
    if (reduce.matches) { points.forEach(p => { p.x = p.tx; p.y = p.ty; }); drawGraph(false); }
  }
  function resizeGraph() {
    const rect = field.getBoundingClientRect(); graphWidth = Math.max(1, rect.width); graphHeight = Math.max(1, rect.height);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(graphWidth * dpr); canvas.height = Math.round(graphHeight * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    points = Array.from({ length: graphWidth < 600 ? 250 : 430 }, () => {
      const angle = Math.random() * Math.PI * 2, radius = Math.sqrt(Math.random());
      const x = graphWidth / 2 + Math.cos(angle) * radius * graphWidth * .42;
      const y = graphHeight / 2 + Math.sin(angle) * radius * graphHeight * .42;
      return { x, y, homeX: x, homeY: y, tx: x, ty: y, vx: 0, vy: 0, phase: Math.random() * Math.PI * 2 };
    });
    assignTargets(); drawGraph(false);
  }
  function drawGraph(move) {
    ctx.clearRect(0, 0, graphWidth, graphHeight);
    const time = performance.now() * .00035;
    const grid = new Map(), cellSize = activeWord ? 28 : 64;
    for (const point of points) {
      if (move) {
        const x = point.tx + (activeWord ? 0 : Math.sin(time + point.phase) * 5), y = point.ty + (activeWord ? 0 : Math.cos(time + point.phase) * 5);
        point.vx = (point.vx + (x - point.x) * .024) * .83;
        point.vy = (point.vy + (y - point.y) * .024) * .83;
        const dx = mouse.x - point.x, dy = mouse.y - point.y, distance = Math.hypot(dx, dy);
        if (distance < 70 && distance > 1) { point.vx -= dx / distance * .25; point.vy -= dy / distance * .25; }
        point.x += point.vx; point.y += point.vy;
      }
      const key = Math.floor(point.x / cellSize) + ',' + Math.floor(point.y / cellSize);
      if (!grid.has(key)) grid.set(key, []); grid.get(key).push(point);
    }
    for (const point of points) {
      const cellX = Math.floor(point.x / cellSize), cellY = Math.floor(point.y / cellSize);
      let links = 0;
      for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) {
        if (links > 3) break;
        for (const other of grid.get((cellX + x) + ',' + (cellY + y)) || []) {
          if (point === other || links > 3) continue;
          const distance = Math.hypot(point.x - other.x, point.y - other.y);
          if (distance > cellSize || distance < 3) continue;
          ctx.beginPath(); ctx.strokeStyle = 'rgba(250,30,50,' + (1 - distance / cellSize) * (activeWord ? .14 : .17) + ')';
          ctx.lineWidth = .65; ctx.moveTo(point.x, point.y); ctx.lineTo(other.x, other.y); ctx.stroke(); links++;
        }
      }
      const close = Math.hypot(mouse.x - point.x, mouse.y - point.y) < 85;
      ctx.fillStyle = close ? '#fff' : activeWord ? '#f3e5e8' : 'rgba(250,50,68,.85)';
      ctx.beginPath(); ctx.arc(point.x, point.y, activeWord ? 1.55 : close ? 2 : 1.45, 0, Math.PI * 2); ctx.fill();
    }
  }
  function graphFrame() {
    graphFrameId = 0;
    if (!visible || document.hidden || reduce.matches) return;
    drawGraph(true); graphFrameId = requestAnimationFrame(graphFrame);
  }
  function setWord(word) {
    activeWord = word; activeIndex = wordButtons.findIndex(button => button.dataset.networkWord === word);
    wordButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.networkWord === word)));
    status.textContent = word ? 'Сеть собрана в слово: ' + word : 'Свободная сеть связей';
    field.querySelector('.network-word-fallback').textContent = word || 'СВЯЗИ РЕШАЮТ';
    assignTargets();
  }
  wordButtons.forEach(button => button.addEventListener('click', () => setWord(button.dataset.networkWord)));
  field.addEventListener('click', () => setWord(wordButtons[(activeIndex + 1) % wordButtons.length].dataset.networkWord));
  field.addEventListener('pointermove', e => {
    if (reduce.matches) return;
    const rect = field.getBoundingClientRect(); mouse.x = e.clientX - rect.left; mouse.y = e.clientY - rect.top;
  }, { passive: true });
  field.addEventListener('pointerleave', () => { mouse.x = -10000; mouse.y = -10000; });
  new ResizeObserver(resizeGraph).observe(field);
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    if (visible && !graphFrameId && !reduce.matches) graphFrameId = requestAnimationFrame(graphFrame);
    if (!visible && graphFrameId) { cancelAnimationFrame(graphFrameId); graphFrameId = 0; }
  }, { rootMargin: '100px' }).observe(field);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && visible && !graphFrameId && !reduce.matches) graphFrameId = requestAnimationFrame(graphFrame);
  });
  reduce.addEventListener('change', () => {
    assignTargets();
    if (visible && !graphFrameId && !reduce.matches) graphFrameId = requestAnimationFrame(graphFrame);
  });
  document.fonts?.ready.then(assignTargets);
})();
