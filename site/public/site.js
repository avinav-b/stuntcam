// stuntcam.dev page script: the theme toggle, Copy buttons, the hero's terminal-and-Simulator loop and,
// on docs pages, the current heading in "On this page". The design system's own scripts do the rest.

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------------------------------------------------------- theme */
for (const b of document.querySelectorAll('[data-theme-toggle]')) {
  const sync = () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    b.setAttribute('aria-pressed', String(dark));
  };
  sync();
  b.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch {}
    // the reload keeps the chosen quick-start tab
    const tab = document.querySelector('[role="tab"][aria-selected="true"]');
    try { if (tab?.id) sessionStorage.setItem('tab', tab.id); } catch {}
    sync();
    // the effect grounds take the palette when they mount: reload to draw them in the new colours
    location.reload();
  });
}

// after a theme reload, the tab that was open
try {
  const id = sessionStorage.getItem('tab');
  if (id) { sessionStorage.removeItem('tab'); setTimeout(() => document.getElementById(id)?.click(), 0); }
} catch {}

/* ---------------------------------------------------------------- nav menus: swap without a flash */
// With a menu open, pointing at the other word swaps the menus at once; the open delay is only for the first one.
const navBar = document.querySelector('header.nav');
if (navBar && matchMedia('(hover: hover)').matches) {
  // a menu counts as open 150 ms after its word is hovered (the CSS open delay), and until 200 ms after the pointer
  // leaves it without reaching the other word
  let open = false, openTimer, closeTimer;
  for (const item of navBar.querySelectorAll('.nav__item:has(> .nav__menu)')) {
    item.addEventListener('pointerenter', () => {
      clearTimeout(closeTimer);
      navBar.classList.toggle('nav--swap', open);
      openTimer = setTimeout(() => { open = true; }, 150);
    });
    item.addEventListener('pointerleave', () => {
      clearTimeout(openTimer);
      closeTimer = setTimeout(() => { open = false; navBar.classList.remove('nav--swap'); }, 200);
    });
  }
}

/* ---------------------------------------------------------------- Copy buttons */
const live = document.createElement('p');
live.className = 'sr-only';
live.setAttribute('role', 'status');
document.body.append(live);
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button.copy, button.copy-line');
  if (!b) return;
  const text = b.dataset.copy ?? '';
  const line = b.classList.contains('copy-line');
  let ok = true;
  try { await navigator.clipboard.writeText(text); } catch { ok = false; }
  if (!ok) {
    // no clipboard access: select the text so ⌘C copies it
    const code = b.closest('.t-cmd, .line, .code-block')?.querySelector('code') ?? b.closest('.line');
    if (code) { const r = document.createRange(); r.selectNodeContents(code); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); }
  }
  live.textContent = ok ? 'Copied to the clipboard' : 'Selected: press ⌘C to copy';
  if (!line) b.textContent = ok ? 'Copied' : 'Press ⌘C';
  if (ok) b.dataset.copied = '';
  clearTimeout(b._t);
  b._t = setTimeout(() => { if (!line) b.textContent = 'Copy'; delete b.dataset.copied; live.textContent = ''; }, 1600);
});

/* ---------------------------------------------------------------- the hero demo */
const demo = document.querySelector('[data-demo]');
if (demo) {
  const log = demo.querySelector('[data-demo-log]');
  const video = demo.querySelector('video');
  const sim = 'iPhone 17';
  const steps = [
    { cmd: 'npx stuntcam source video:cat.mov', out: `${sim}: source video:…/cat.mov`, shot: 'video' },
    { cmd: "npx stuntcam source qr:'stuntcam.dev'", out: `${sim}: source qr:"stuntcam.dev"`, shot: 'qr' },
    { cmd: 'npx stuntcam source image:cafe.jpg', out: `${sim}: source image:…/cafe.jpg`, shot: 'image' },
  ];
  const line = (html, cls) => { const p = document.createElement('p'); if (cls) p.className = cls; p.innerHTML = html; log.append(p); while (log.children.length > 6) log.firstElementChild.remove(); return p; };
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const setShot = (s) => {
    demo.dataset.shot = s;
    if (!video) return;
    if (s === 'video') { video.preload = 'auto'; video.play().catch(() => {}); } else video.pause();
  };

  // the finished picture: what the terminal last did and what the phone shows
  line('<span class="t-p">$</span>npx stuntcam up');
  line('armed (launchd mode, build 7f3c91a0d2e4)', 't-o');
  line('<span class="t-p">$</span>npx stuntcam source image:cafe.jpg', 'is-now');
  line(`${sim}: source image:…/cafe.jpg`, 't-o is-now');
  setShot('image');

  let paused = reduced, visible = true, i = 0, timer = 0, gen = 0;
  const wait = (ms) => new Promise((r) => { timer = setTimeout(r, ms); });
  const running = () => !paused && visible && !document.hidden;

  let active = false;
  async function play(g) {
    active = true;
    try {
      while (g === gen && running()) {
        const s = steps[i % steps.length];
        log.querySelectorAll('.is-now').forEach((el) => el.classList.remove('is-now'));
        const p = line('<span class="t-p">$</span><span class="typed"></span><span class="caret"></span>', 'is-now');
        const typed = p.querySelector('.typed');
        for (const ch of s.cmd) {
          if (g !== gen) { p.remove(); return; }
          typed.textContent += ch;
          await wait(38);
        }
        p.querySelector('.caret').remove();
        await wait(320); if (g !== gen) return;
        line(esc(s.out), 't-o is-now');
        await wait(260); if (g !== gen) return;
        setShot(s.shot);
        i++;
        await wait(2900);
      }
    } finally { if (g === gen) active = false; }
  }
  const start = () => { if (active || !running()) return; clearTimeout(timer); gen++; play(gen); };
  const stop = () => {
    clearTimeout(timer); gen++; active = false;
    log.querySelectorAll('.caret').forEach((c) => c.closest('p')?.remove());   // a command cut off mid-typing
    if (video) video.pause();
  };

  // the pause button in the terminal's title bar stops and resumes the loop (it starts paused under reduced motion)
  const pauseBtn = demo.querySelector('[data-demo-pause]');
  const showPaused = () => {
    pauseBtn?.setAttribute('aria-pressed', String(paused));
    pauseBtn?.setAttribute('aria-label', paused ? 'Play the demo' : 'Pause the demo');
  };
  showPaused();
  pauseBtn?.addEventListener('click', () => {
    paused = !paused;
    showPaused();
    if (paused) stop(); else { if (demo.dataset.shot === 'video') setShot('video'); start(); }
  });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else stop(); }).observe(demo);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  setTimeout(start, 1200);
}

/* ---------------------------------------------------------------- docs: "On this page" follows the reading */
const toc = document.querySelector('[data-toc]');
if (toc) {
  const links = [...toc.querySelectorAll('a[href^="#"]')];
  const heads = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1)))).filter(Boolean);
  const mark = () => {
    let cur = heads[0];
    for (const h of heads) if (h.getBoundingClientRect().top < 120) cur = h;
    for (const a of links) a.toggleAttribute('data-current', a.hash.slice(1) === cur?.id);
  };
  addEventListener('scroll', mark, { passive: true });
  mark();
}

/* ---------------------------------------------------------------- docs: code blocks */
// A shell block gets one Copy per command (a paste is never more than one command, and never a comment);
// any other block gets one Copy for the whole block. The header strip holds the label, so nothing covers code.
const LANGS = { sh: 'Terminal', bash: 'Terminal', shell: 'Terminal', zsh: 'Terminal', yaml: 'YAML', yml: 'YAML', swift: 'Swift', js: 'JavaScript', javascript: 'JavaScript', json: 'JSON', text: '' };
const ICON_COPY = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect class="i-copy" x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path class="i-copy" d="M10.5 3.5v-.5A1.5 1.5 0 0 0 9 1.5H4A1.5 1.5 0 0 0 2.5 3v5A1.5 1.5 0 0 0 4 9.5h.5"/><path class="i-done" d="m3.5 8.5 3 3 6-7"/></svg>';
for (const pre of document.querySelectorAll('.prose pre')) {
  const lang = (pre.dataset.language || '').toLowerCase();
  const shell = LANGS[lang] === 'Terminal';
  const box = document.createElement('div');
  box.className = 'code-block' + (shell ? ' code-block--shell' : '');
  const head = document.createElement('div');
  head.className = 'code-block__head';
  const label = document.createElement('span');
  label.textContent = LANGS[lang] ?? lang.toUpperCase();
  head.append(label);
  pre.before(box);
  box.append(head, pre);
  if (lang === 'text') { label.textContent = 'Usage'; continue; }   // a command's synopsis: read, not pasted
  if (!shell) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'copy';
    b.textContent = 'Copy';
    b.setAttribute('aria-label', `Copy this ${label.textContent || 'code'}`);
    b.dataset.copy = (pre.querySelector('code')?.innerText ?? pre.innerText).trimEnd();
    head.append(b);
    continue;
  }
  const hint = document.createElement('span');
  hint.className = 'code-block__hint';
  hint.textContent = 'Copy one command at a time';
  head.append(hint);
  const lines = [...pre.querySelectorAll('.line')];
  for (let i = 0; i < lines.length; i++) {
    const first = lines[i];
    let text = first.textContent;
    if (!text.trim() || text.trim().startsWith('#')) continue;
    const group = [text];
    while (/\\\s*$/.test(text) && i + 1 < lines.length) { text = lines[++i].textContent; group.push(text); }
    const cmd = group.join('\n').replace(/\s+#\s[^\n'"]*$/, '').trim();
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'copy-line';
    b.dataset.copy = cmd;
    b.setAttribute('aria-label', `Copy ${cmd.split('\n')[0].replace(/\s*\\$/, '')}`);
    b.innerHTML = ICON_COPY;
    first.prepend(b);
  }
}

// tables wider than the column scroll inside a box that says so, and keyboards can scroll it
const tables = [...document.querySelectorAll('.prose table')].map((t) => {
  const wrap = document.createElement('div');
  wrap.className = 'table-scroll';
  t.before(wrap);
  wrap.append(t);
  return wrap;
});
const fitTables = () => {
  for (const w of tables) {
    const wide = w.scrollWidth > w.clientWidth + 1;
    w.classList.toggle('is-scrollable', wide);
    if (wide) { w.tabIndex = 0; w.setAttribute('role', 'region'); w.setAttribute('aria-label', 'Table, scrolls sideways'); }
    else { w.removeAttribute('tabindex'); w.removeAttribute('role'); w.removeAttribute('aria-label'); }
  }
};
fitTables();
addEventListener('resize', fitTables, { passive: true });

// a link on every section heading, to share a place on the page
for (const h of document.querySelectorAll('.prose :is(h2, h3)[id]')) {
  const a = document.createElement('a');
  a.className = 'heading-anchor';
  a.href = `#${h.id}`;
  a.setAttribute('aria-label', `Link to “${h.textContent.trim()}”`);
  a.textContent = '#';
  h.append(a);
}

// the docs menu starts closed on narrow screens (the page comes first) and open on wide ones
const menu = document.querySelector('[data-docs-menu]');
if (menu) {
  const wide = matchMedia('(min-width: 1024px)');
  const set = () => { menu.open = wide.matches; };
  set();
  wide.addEventListener('change', set);
}
