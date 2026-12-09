(() => {
  const d = document, root = d.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const fine = matchMedia('(pointer:fine)').matches;

  // hero entrance
  addEventListener('load', () => requestAnimationFrame(() => root.classList.add('loaded')));
  setTimeout(() => root.classList.add('loaded'), 1200);

  // reveal on scroll
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
  d.querySelectorAll('.rv, .ph').forEach(el => io.observe(el));

  // progress bar, active nav link, parallax
  const bar = d.querySelector('.bar');
  const links = [...d.querySelectorAll('.nav a[href^="#"]')].filter(a => a.getAttribute('href') !== '#top');
  const secs = links.map(a => d.querySelector(a.getAttribute('href')));
  const px = [...d.querySelectorAll('.px')];
  let ticking = false;
  function frame() {
    ticking = false;
    const max = root.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? scrollY / max : 0) + ')';
    let cur = -1;
    secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * 0.4) cur = i; });
    links.forEach((a, i) => a.classList.toggle('on', i === cur));
    if (!reduce && innerWidth > 900) {
      px.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > innerHeight + 200) return;
        const off = r.top + r.height / 2 - innerHeight / 2;
        el.style.transform = 'translate3d(0,' + (off * -parseFloat(el.dataset.speed)).toFixed(1) + 'px,0)';
      });
    }
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  frame();

  // sign rail
  const rail = d.querySelector('.rail');
  const step = dir => rail.scrollBy({ left: dir * Math.max(280, rail.clientWidth * 0.7), behavior: reduce ? 'auto' : 'smooth' });
  d.querySelectorAll('.rb').forEach(b => b.addEventListener('click', () => step(+b.dataset.dir)));
  rail.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  });

  // lightbox
  const figs = [...d.querySelectorAll('.ph[data-lb]')];
  const lb = d.querySelector('.lb'), lbImg = lb.querySelector('img');
  const lbCap = lb.querySelector('.lb-cap'), lbN = lb.querySelector('.lb-n');
  let idx = 0, lastFocus = null, tx = 0;
  const pad = n => String(n).padStart(2, '0');
  function show(i) {
    idx = (i + figs.length) % figs.length;
    const f = figs[idx], im = f.querySelector('img');
    lbImg.style.animation = 'none'; void lbImg.offsetWidth; lbImg.style.animation = '';
    lbImg.src = im.currentSrc || im.src;
    lbImg.alt = im.alt;
    lbCap.textContent = f.dataset.cap || '';
    lbN.textContent = pad(idx + 1) + ' / ' + pad(figs.length);
  }
  function open(i) {
    lastFocus = d.activeElement; show(i);
    lb.hidden = false; requestAnimationFrame(() => lb.classList.add('on'));
    d.body.style.overflow = 'hidden'; lb.querySelector('.lb-x').focus();
  }
  function close() {
    lb.classList.remove('on'); d.body.style.overflow = '';
    setTimeout(() => { lb.hidden = true; }, 250);
    if (lastFocus) lastFocus.focus();
  }
  figs.forEach((f, i) => {
    f.addEventListener('click', () => open(i));
    f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } });
  });
  lb.querySelector('.lb-x').addEventListener('click', close);
  lb.querySelector('.lb-p').addEventListener('click', () => show(idx - 1));
  lb.querySelector('.lb-nx').addEventListener('click', () => show(idx + 1));
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') show(idx + 1);
    if (e.key === 'ArrowLeft') show(idx - 1);
  });
  lb.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
  });

  // cursor bubble over photos
  const cur = d.querySelector('.cur');
  if (fine && !reduce) {
    let x = -200, y = -200, tx2 = -200, ty2 = -200;
    addEventListener('mousemove', e => { tx2 = e.clientX; ty2 = e.clientY; });
    (function loop() {
      x += (tx2 - x) * 0.18; y += (ty2 - y) * 0.18;
      cur.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      requestAnimationFrame(loop);
    })();
    figs.forEach(f => {
      f.addEventListener('mouseenter', () => cur.classList.add('show'));
      f.addEventListener('mouseleave', () => cur.classList.remove('show'));
    });
  }

  // copy swatches
  const toast = d.querySelector('.toast'); let tt;
  d.querySelectorAll('.sw').forEach(b => b.addEventListener('click', () => {
    const hex = b.dataset.hex;
    try { navigator.clipboard.writeText(hex).catch(() => {}); } catch (e) {}
    toast.textContent = 'Copied ' + hex; toast.classList.add('on');
    clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 1600);
  }));
})();
