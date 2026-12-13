{
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const top = document.querySelector('.top');
  const burger = document.querySelector('.burger');

  burger.addEventListener('click', () => {
    const open = top.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(open));
  });
  for (const a of document.querySelectorAll('.nav a')) {
    a.addEventListener('click', () => { top.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); });
  }

  // Split the hero headline into words that rise in one after another.
  const h1 = document.querySelector('.split');
  if (h1 && !reduce) {
    let i = 0;
    const wrap = (node) => {
      for (const child of [...node.childNodes]) {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          for (const part of child.textContent.split(/(\s+)/)) {
            if (!part.trim()) { frag.append(part); continue; }
            const w = document.createElement('span'); w.className = 'wd';
            const s = document.createElement('span'); s.textContent = part;
            s.style.animationDelay = (0.15 + i++ * 0.12) + 's';
            w.append(s); frag.append(w);
          }
          child.replaceWith(frag);
        } else if (child.nodeType === 1 && child.tagName !== 'BR') wrap(child);
      }
    };
    wrap(h1);
  }

  // Reveal elements as they scroll into view.
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach((el, n) => {
    el.style.transitionDelay = (n % 3) * 0.08 + 's';
    io.observe(el);
  });

  // Count up the DOT and MC numbers once.
  const countIO = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      countIO.unobserve(e.target);
      const end = Number(e.target.dataset.count), t0 = performance.now(), dur = 1400;
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / dur), eased = 1 - (1 - p) ** 3;
        e.target.textContent = String(Math.round(end * eased)).padStart(7, '0');
        if (p < 1) requestAnimationFrame(tick);
      };
      if (!reduce) requestAnimationFrame(tick);
    }
  }, { threshold: 0.6 });
  document.querySelectorAll('[data-count]').forEach((el) => countIO.observe(el));

  // Glow that follows the pointer on cards, with a slight tilt.
  for (const card of document.querySelectorAll('.tilt')) {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', x * 100 + '%');
      card.style.setProperty('--my', y * 100 + '%');
      if (!reduce) card.style.transform = `perspective(800px) rotateY(${(x - 0.5) * 6}deg) rotateX(${(0.5 - y) * 6}deg)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  }

  // Scroll-linked effects: header, progress bar, video parallax, truck, step line.
  const bar = document.querySelector('.progress i');
  const video = document.querySelector('.hero-video');
  const road = document.querySelector('.road');
  const truck = document.querySelector('.truck');
  const steps = document.querySelector('.steps');
  const items = steps ? [...steps.children] : [];
  if (reduce && video) { video.removeAttribute('autoplay'); video.pause(); }

  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = window.scrollY, vh = window.innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    top.classList.toggle('solid', y > 40);
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (reduce) return;
    if (video && y < vh * 1.2) video.style.transform = `scale(1.08) translateY(${y * 0.25}px)`;
    if (road && truck) {
      const r = road.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      const span = road.clientWidth + truck.clientWidth;
      truck.style.setProperty('--tx', (p * span - truck.clientWidth) + 'px');
    }
    if (steps) {
      const r = steps.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * 0.6 - r.top) / r.height));
      steps.style.setProperty('--fill', p);
      items.forEach((li) => li.classList.toggle('lit', li.getBoundingClientRect().top < vh * 0.6));
    }
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
  if (reduce) items.forEach((li) => li.classList.add('lit'));

  // Quote form: preview only, nothing is sent yet.
  const form = document.getElementById('quote-form');
  const msg = document.getElementById('form-msg');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    msg.textContent = 'Thanks! This is a preview, so nothing was sent. On the live site your request will reach us directly.';
    form.reset();
  });
}
