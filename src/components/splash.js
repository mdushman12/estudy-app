export function renderSplash(onFinish) {
  const el = document.createElement('div');
  el.className = 'splash-screen';
  el.setAttribute('role', 'button');
  el.setAttribute('aria-label', 'Estudy splash screen — click to enter');
  el.innerHTML = `
    <div class="splash-book" aria-hidden="true">
      <div class="splash-book-base"></div>
      <div class="splash-page left"></div>
      <div class="splash-page right"></div>
      <div class="splash-page flipper"></div>
    </div>
    <h1 class="splash-title">Estudy</h1>
    <p class="splash-tagline">Read • Learn • Grow</p>
    <div class="splash-loader" aria-hidden="true">
      <div class="splash-loader-fill"></div>
    </div>
    <span class="splash-hint">Tap anywhere to open library</span>
  `;

  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    el.classList.add('fade-out');
    setTimeout(() => {
      el.remove();
      onFinish?.();
    }, 440);
  };

  const timer = setTimeout(finish, 1850);
  el.addEventListener('click', () => {
    clearTimeout(timer);
    finish();
  });

  return el;
}
