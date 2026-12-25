(() => {
  const page = document.querySelector('.article-page');
  if (!page) return;

  const shell = page.closest('.blog-page');
  const controls = page.querySelector('[data-reader-controls]');
  const sizes = [...controls.querySelectorAll('[data-reader-size]')];
  const theme = controls.querySelector('[data-reader-theme]');
  const outline = page.querySelector('[data-reader-toc]');
  const wide = matchMedia('(min-width: 901px)');
  const prose = page.querySelector('.article-prose');
  const progress = page.querySelector('.article-progress');

  function load(key) {
    try { return localStorage.getItem(`blog-reader-${key}`); } catch { return null; }
  }

  function save(key, value) {
    try { localStorage.setItem(`blog-reader-${key}`, value); } catch { /* Preferences still apply on this page. */ }
  }

  function setSize(value) {
    page.dataset.readerSize = value;
    for (const button of sizes) {
      button.setAttribute('aria-pressed', String(button.dataset.readerSize === value));
    }
  }

  const savedSize = load('size');
  if (sizes.some((button) => button.dataset.readerSize === savedSize)) setSize(savedSize);

  const savedTheme = load('theme');
  if ([...theme.options].some((option) => option.value === savedTheme)) theme.value = savedTheme;
  shell.dataset.readerTheme = theme.value;

  for (const button of sizes) {
    button.addEventListener('click', () => {
      const value = button.dataset.readerSize;
      setSize(value);
      save('size', value);
      scheduleProgress();
    });
  }

  theme.addEventListener('change', () => {
    shell.dataset.readerTheme = theme.value;
    save('theme', theme.value);
  });

  if (outline) {
    const setOutline = () => { outline.open = wide.matches; };
    setOutline();
    wide.addEventListener('change', setOutline);
    outline.addEventListener('click', (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link || wide.matches) return;
      outline.open = false;
      const heading = document.getElementById(link.hash.slice(1));
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
    });
  }

  let frame = 0;

  function scheduleProgress() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      const body = prose.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (Math.min(innerHeight * .6, 480) - body.top) / Math.max(body.height, 1)));
      progress.style.setProperty('--reading-progress', ratio);
      frame = 0;
    });
  }

  controls.hidden = false;
  addEventListener('scroll', scheduleProgress, { passive: true });
  addEventListener('resize', scheduleProgress);
  new ResizeObserver(scheduleProgress).observe(prose);
  scheduleProgress();
})();
