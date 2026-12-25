(() => {
  const letter = document.getElementById('letter');
  const $ = (s) => document.querySelector(s),
    cover = $('#cover'),
    main = $('main'),
    reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const movie = $('#movie');
  document
    .querySelectorAll('.showMovie')
    .forEach((button) => (button.onclick = () => movie.showModal()));
  movie.querySelector('button').onclick = () => movie.close();
  movie.onclick = (e) => {
    if (e.target === movie) movie.close();
  };
  const piano = $('#piano'),
    music = $('#music');
  let wanted = true;
  function indicate(playing) {
    music.setAttribute('aria-pressed', String(playing));
    music.querySelector('span').textContent = playing
      ? 'Music on'
      : 'Music off';
  }
  function playSoftly() {
    try {
      const start = piano.play();
      if (start) start.catch(() => indicate(false));
    } catch (err) {
      indicate(false);
    }
  }
  piano.onplaying = () => indicate(true);
  piano.onpause = piano.onerror = () => indicate(false);
  music.onclick = () => {
    wanted = piano.paused;
    if (wanted) playSoftly();
    else piano.pause();
  };
  cover.addEventListener('click', (event) => {
    if (letter.open) {
      event.preventDefault();
      return;
    }
    const keyboard = event.detail === 0;
    // Preserve native disclosure if enhanced opening cannot start.
    if (!reduce) {
      cover.classList.add('open');
      main.classList.add('enter');
      main.setAttribute('inert', '');
      setTimeout(() => main.classList.remove('enter'), 1120);
    }
    letter.open = true;
    event.preventDefault();
    setTimeout(
      () => {
        main.classList.remove('enter');
        main.removeAttribute('inert');
        cover.classList.remove('open');
        if (keyboard) $('h1').focus({ preventScroll: true });
      },
      reduce ? 0 : 1900,
    );
    window.scrollTo(0, 0);
    music.hidden = false;
    if (wanted) playSoftly();
    if (!reduce) stops.forEach((el) => el.classList.add('wait'));
    schedule();
  });
  $('#again').onclick = () => {
    letter.open = false;
    window.scrollTo(0, 0);
    cover.focus();
    music.hidden = true;
    piano.pause();
    piano.currentTime = 0;
  };
  $('#scroll').onclick = () =>
    $('.plan').scrollIntoView({ behavior: reduce ? 'instant' : 'smooth' });
  const route = $('.route'),
    stops = [...document.querySelectorAll('.stop')];
  let scheduled = false;
  function updateRoute() {
    scheduled = false;
    if (!letter.open || reduce) return;
    const bounds = route.getBoundingClientRect(),
      h = innerHeight;
    const positions = stops.map((el) => el.getBoundingClientRect());
    const progress = Math.max(
      0,
      Math.min(1, (h * 0.53 - bounds.top) / bounds.height),
    );
    route.style.setProperty('--progress', progress);
    positions.forEach((box, i) => {
      const el = stops[i],
        center = box.top + box.height / 2;
      if (box.top < h * 0.92) el.classList.remove('wait');
      el.classList.toggle('lit', center < h * 0.54);
      el.style.setProperty(
        '--drift',
        Math.max(-9, Math.min(9, (h * 0.5 - center) * 0.034)) + 'px',
      );
    });
  }
  function schedule() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(updateRoute);
    }
  }
  if (!reduce) {
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    if (window.ResizeObserver) new ResizeObserver(schedule).observe(route);
  }
  for (let i = 0; i < 85; i++) {
    let s = document.createElement('i');
    s.className = 'star';
    s.style.cssText =
      'top:' +
      Math.random() * 100 +
      '%;left:' +
      Math.random() * 100 +
      '%;opacity:' +
      Math.random() * 0.75;
    $('footer').append(s);
  }
  // Use the same high-resolution PNG for the mobile preview and the download.
  async function drawKeepsake() {
    const canvas = document.createElement('canvas'),
      art = new Image();
    canvas.width = 1080;
    canvas.height = 1620;
    art.src = 'movie-night.webp';
    const c = canvas.getContext('2d'),
      cream = '#fff7eb',
      wine = '#843749';
    await Promise.all([
      art.decode(),
      document.fonts.load('64px Book'),
      document.fonts.load('156px Pen'),
    ]);
    function line(text, y, font, color) {
      c.textAlign = 'center';
      c.fillStyle = color;
      c.font = font;
      c.fillText(text, 540, y, 968);
    }
    c.beginPath();
    c.roundRect(0, 0, 1080, 1620, 54);
    c.clip();
    c.fillStyle = cream;
    c.fillRect(0, 0, 1080, 1620);
    c.save();
    c.beginPath();
    c.roundRect(24, 24, 1032, 1032, 36);
    c.clip();
    c.drawImage(art, 24, 24, 1032, 1032);

    const fade = c.createLinearGradient(0, 908, 0, 1056);
    c.save();
    c.shadowColor = 'rgba(0, 0, 0, 0.7)';
    c.shadowBlur = 12;
    c.shadowOffsetY = 4;

    line('Sokheng & Jenny', 125, '82px Pen', '#fff7eb');

    c.restore();

    fade.addColorStop(0, '#fff7eb00');
    fade.addColorStop(1, cream);
    c.fillStyle = fade;
    c.fillRect(24, 908, 1032, 148);
    c.restore();
    line('Our Date', 1170, '164px Pen', wine);
    c.fillStyle = '#f9e1dd';
    c.fillRect(0, 1260, 1080, 360);
    c.strokeStyle = '#c67c80';
    c.lineWidth = 3;
    c.setLineDash([14, 14]);
    c.beginPath();
    c.moveTo(42, 1260);
    c.lineTo(1038, 1260);
    c.stroke();
    line('Saturday, December 26th, 2026', 1396, '67px Book', '#492636');
    line('3 PM to 8 PM, maybe 9', 1510, '68px Pen', wine);
    c.globalCompositeOperation = 'destination-out';
    for (const x of [0, 1080]) {
      c.beginPath();
      c.arc(x, 1260, 42, 0, Math.PI * 2);
      c.fill();
    }
    const img = $('#souvenir');
    img.src = canvas.toDataURL('image/png');
    $('#save').disabled = false;
    $('#save').onclick = () => {
      const a = document.createElement('a');
      a.download = 'Jenny-and-Sokheng-26-Dec-2026.png';
      a.href = img.src;
      document.body.append(a);
      a.click();
      a.remove();
      $('#keepsake small').hidden = false;
    };
  }
  drawKeepsake();
})();
