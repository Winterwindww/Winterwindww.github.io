(function () {
  'use strict';
  const root = document.documentElement;
  const header = document.getElementById('header');
  const sky = document.querySelector('.breeze-sky');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = window.matchMedia('(max-width: 767px)');
  const sparks = new Set();
  let motion = !reduced.matches;
  let press = null;
  let frame = 0;
  function cancelSparks() {
    sparks.forEach(function (particle) { particle.getAnimations().forEach(function (animation) { animation.cancel(); }); particle.remove(); });
    sparks.clear();
  }
  function makeSky() {
    if (!sky || sky.childElementCount) return;
    const fragment = document.createDocumentFragment();
    const starCount = narrow.matches ? 12 : 26;
    const snowCount = narrow.matches ? 10 : 23;
    for (let i = 0; i < starCount; i++) {
      const star = document.createElement('i');
      star.className = 'breeze-star' + (i % 5 === 0 ? ' cross' : '');
      star.style.left = (12 + Math.random() * 84) + '%';
      star.style.top = (8 + Math.random() * 64) + '%';
      star.style.setProperty('--duration', (3 + Math.random() * 5) + 's');
      star.style.setProperty('--delay', (-Math.random() * 8) + 's');
      fragment.appendChild(star);
    }
    for (let i = 0; i < snowCount; i++) {
      const snow = document.createElement('i');
      snow.className = 'breeze-snow';
      snow.style.setProperty('--left', (Math.random() * 115) + '%');
      snow.style.setProperty('--size', (1.2 + Math.random() * 2.3) + 'px');
      snow.style.setProperty('--duration', (12 + Math.random() * 14) + 's');
      snow.style.setProperty('--delay', (-Math.random() * 25) + 's');
      snow.style.setProperty('--blur', (i % 4 === 0 ? '.8px' : '0px'));
      fragment.appendChild(snow);
    }
    const shooting = document.createElement('i');
    shooting.className = 'breeze-shooting';
    fragment.appendChild(shooting);
    sky.appendChild(fragment);
  }


  function paint() {
    frame = 0;
    if (!header) return;
    const rect = header.getBoundingClientRect();
    const visible = rect.bottom > 0;
    root.classList.toggle('breeze-sky-away', !visible);

  }
  function schedule() { if (!frame) frame = requestAnimationFrame(paint); }
  function updateMotion() {
    motion = !reduced.matches;
    root.classList.toggle('breeze-still', !motion);
    if (motion) makeSky(); else cancelSparks();
    schedule();
  }
  reduced.addEventListener('change', updateMotion);
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  const palettes = [
    ['#b46bcb', '#9372d9', '#e084ad', '#d9a758'],
    ['#648fc9', '#7a6dcc', '#6eb8bc', '#ad8bdb'],
    ['#dc85a9', '#ba7cbd', '#e5a87e', '#ce8fa6'],
    ['#b28ad1', '#8e91d2', '#c185b0', '#c8a66c']
  ];
  const effects = ['stars', 'firework', 'petals', 'ripple'];
  let lastEffect = -1;
  function random(min, max) { return min + Math.random() * (max - min); }
  function transform(x, y, rotation, scale) {
    return 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%) rotate(' + rotation + 'deg) scale(' + scale + ')';
  }
  function animateParticle(shape, effect, color, width, height, frames, duration) {
    const particle = document.createElement('span');
    particle.className = 'breeze-spark breeze-spark-' + shape;
    particle.dataset.effect = effect;
    particle.setAttribute('aria-hidden', 'true');
    particle.style.width = width + 'px';
    particle.style.height = height + 'px';
    particle.style.color = color;
    document.body.appendChild(particle);
    sparks.add(particle);
    const animation = particle.animate(frames, { duration: duration, easing: 'linear', fill: 'forwards' });
    function remove() { particle.remove(); sparks.delete(particle); }
    animation.finished.then(remove, remove);
  }
  function burst(x, y) {
    const choices = effects.map(function (_, i) { return i; }).filter(function (i) { return i !== lastEffect; });
    const index = choices[Math.floor(Math.random() * choices.length)];
    lastEffect = index;
    const effect = effects[index];
    const palette = palettes[Math.floor(Math.random() * palettes.length)];
    const rotation = random(0, Math.PI * 2);
    const count = Math.round(random(narrow.matches ? 8 : 11, narrow.matches ? 12 : 17));
    const strength = random(.8, 1.2);
    for (let i = 0; i < count; i++) {
      const color = palette[Math.floor(Math.random() * palette.length)];
      const angle = rotation + Math.PI * 2 * (i + random(-.35, .35)) / count;
      const distance = random(35, 85) * strength;
      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance;
      let shape = i % 4 === 0 ? 'dot' : 'star';
      let width = shape === 'dot' ? random(4, 6) : random(12, 19);
      let height = width;
      let duration = random(850, 1200);
      let frames;
      if (effect === 'petals') {
        shape = 'petal';
        width = random(8, 13);
        height = width * 1.5;
        duration = random(1200, 1650);
        const turn = random(-160, 160);
        const drift = random(-55, 55);
        frames = [
          { transform: transform(x, y, turn, .4), opacity: .9 },
          { transform: transform(x + dx * .75, y + dy * .55 - 28, turn + 70, 1), opacity: 1, offset: .3 },
          { transform: transform(x + dx + drift, y + dy * .2 + 35, turn + 170, .85), opacity: .85, offset: .7 },
          { transform: transform(x + dx + drift * .5, y + dy * .2 + 85, turn + 250, .45), opacity: 0 }
        ];
      } else if (effect === 'firework') {
        shape = i % 3 === 0 ? 'dot' : 'streak';
        width = shape === 'dot' ? random(4, 6) : random(10, 19);
        height = shape === 'dot' ? width : random(2, 3);
        duration = random(800, 1250);
        const turn = angle * 180 / Math.PI;
        frames = [
          { transform: transform(x, y, turn, .5), opacity: 1 },
          { transform: transform(x + dx, y + dy - 8, turn + 10, 1), opacity: 1, offset: .45 },
          { transform: transform(x + dx * 1.15, y + dy + 45, turn + 50, .25), opacity: 0 }
        ];
      } else {
        if (effect === 'ripple') { shape = 'dot'; width = height = random(4, 7); }
        const turn = random(-80, 80);
        frames = [
          { transform: transform(x, y, turn, .5), opacity: 1 },
          { transform: transform(x + dx * .8, y + dy * .8 + 8, turn + 55, .9), opacity: 1, offset: .6 },
          { transform: transform(x + dx, y + dy + 25, turn + 105, .25), opacity: 0 }
        ];
      }
      animateParticle(shape, effect, color, width, height, frames, duration);
    }
    if (effect === 'ripple') {
      for (let i = 0; i < 2; i++) {
        const size = random(55, 85) + i * 32;
        animateParticle('ring', effect, palette[i], size, size, [
          { transform: transform(x, y, 0, .08), opacity: .9 },
          { transform: transform(x, y, 0, .55), opacity: .65, offset: .4 },
          { transform: transform(x, y, 0, 1.3), opacity: 0 }
        ], 800 + i * 180);
      }
    }
  }
  document.addEventListener('pointerdown', function (event) { press = { x: event.clientX, y: event.clientY }; }, { passive: true });
  document.addEventListener('pointerup', function (event) {
    const origin = press;
    press = null;
    if (!motion || !origin || event.button !== 0 || !Element.prototype.animate || sparks.size > 72) return;
    if (Math.hypot(event.clientX - origin.x, event.clientY - origin.y) > 6) return;
    if (window.getSelection() && !window.getSelection().isCollapsed) return;
    if (!(event.target instanceof Element) || event.target.closest('input,textarea,select,[contenteditable]')) return;
    burst(event.clientX, event.clientY);
  }, { passive: true });

  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('breeze-paused', document.hidden);
    if (document.hidden) cancelSparks(); else schedule();
  });
  updateMotion();
})();
