/* =========================================================
   app.js — renders the page from data.json, then wires up
   all glass interactions (tilt, specular, reveal…) and the
   EN / VI language switch.
   To change content, edit data.json — not this file.
   ========================================================= */
(function () {
  'use strict';

  const LANGS = ['en', 'vi'];
  const STORE_KEY = 'pda-lang';
  let lang = 'en';
  let DATA = null;
  let openGroups = null;
  let shouldScrollToProjects = false;

  /* ---------- helpers ---------- */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Translatable value: either a plain string or { "en": "...", "vi": "..." }
  const t = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? (v[lang] != null ? v[lang] : v.en) : v);
  // Safe mini-markup: **bold**, *italic*, \n -> space + <br/> so screen readers & DOM text keep word boundaries
  const fmt = (s) => esc(t(s))
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\n/g, ' <br/>');
  const tx = (s) => esc(t(s));
  // Allow http(s), mailto, in-page anchors and same-site relative paths only
  const safeHref = (h) => {
    const v = String(t(h) || '');
    return /^(https?:|mailto:|#|\/|\.|[\w-]+(\/|\.\w+$))/i.test(v) && !/^\s*javascript:/i.test(v) ? esc(v) : '#';
  };
  const opensNewTab = (h) => /^https?:/i.test(h) || /\.(pdf|jpe?g|png|webp|gif|mp4)$/i.test(h);
  const ui = (k) => (DATA && DATA.ui && DATA.ui[k] != null ? tx(DATA.ui[k]) : '');

  const svg = (w, h, inner, extra = '') =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${inner}</svg>`;

  const ICONS = {
    arrow: (s = 16) => svg(s, s, '<path d="M7 17L17 7"/><path d="M7 7h10v10"/>', 'class="arrow"'),
    arrowPlain: (s = 14) => svg(s, s, '<path d="M7 17L17 7"/><path d="M7 7h10v10"/>'),
    phone: () => svg(16, 16, '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.65 3.5 2 2 0 0 1 3.62 1.5h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.3a16 16 0 0 0 6.29 6.29l1.17-.9a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7a2 2 0 0 1 1.72 2.03z"/>'),
    send: () => svg(16, 16, '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>'),
    mail: (s = 16, extra = '') => svg(s, s, '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>', extra),
    play: (s = 14) => svg(s, s, '<polygon points="6 4 20 12 6 20 6 4"/>'),
    file: (s = 14) => svg(s, s, '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>'),
    image: (s = 14) => svg(s, s, '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>'),
    chevron: () => svg(18, 18, '<path d="m6 9 6 6 6-6"/>', 'class="acc-chevron"'),
    video: (s = 18) => svg(s, s, '<rect x="2" y="4" width="20" height="16" rx="3"/><polygon points="10 9 15 12 10 15 10 9"/>'),
    palette: (s = 18) => svg(s, s, '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
    spark: (s = 18) => svg(s, s, '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/>'),
    globe: (s = 18) => svg(s, s, '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>'),
    star: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`,
    monitor: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>`,
    github: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>',
    linkedin: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>',
    x: '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
    upwork: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.561 13.158c-1.102 0-2.135-.467-3.074-1.227l.228-1.076.008-.042c.207-1.143.849-3.06 2.839-3.06 1.492 0 2.703 1.212 2.703 2.703-.001 1.489-1.212 2.702-2.704 2.702zm0-8.14c-2.539 0-4.51 1.649-5.31 4.366-1.22-1.834-2.148-4.036-2.687-5.892H7.828v7.112c-.002 1.406-1.141 2.546-2.547 2.548-1.405-.002-2.543-1.143-2.545-2.548V3.492H0v7.112c0 2.914 2.37 5.303 5.281 5.303 2.913 0 5.283-2.389 5.283-5.303v-1.19c.529 1.107 1.182 2.229 1.974 3.221l-1.673 7.873h2.797l1.213-5.71c1.063.679 2.285 1.109 3.686 1.109 3 0 5.439-2.452 5.439-5.45 0-3-2.439-5.439-5.439-5.439z"/></svg>',
    zalo: svg(19, 19, '<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9.5 9.5 0 0 1-3.6-.7L3 21l1.6-4.2A8 8 0 0 1 3 11.5a8.4 8.4 0 0 1 9-8.4 8.4 8.4 0 0 1 9 8.4z"/><path d="M8.5 9h5l-5 5.5h5"/><path d="M16 9v5.5"/>'),
    figma: '<svg width="16" height="18" viewBox="0 0 38 57" fill="currentColor" aria-hidden="true"><path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z"/><path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z"/><path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z"/><path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z"/><path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z"/></svg>'
  };

  // Placeholder visuals for project cards without an image
  const THEMES = {
    rice: { gradient: 'linear-gradient(135deg, #f7fbef 0%, #e4f3cf 55%, #cfe9a9 100%)', accent: '#3f7d20', rgb: '63,125,32' },
    sage: { gradient: 'linear-gradient(135deg, #f6faf4 0%, #e2efdf 55%, #c9e0c4 100%)', accent: '#2f6b3a', rgb: '47,107,58' }
  };
  THEMES.indigo = THEMES.rice; // legacy names from the dark theme
  THEMES.cyan = THEMES.sage;

  /* ---------- renderers ---------- */
  function renderLogo(d) {
    const logo = typeof d.site.logo === 'object' && d.site.logo ? d.site.logo : { mark: 'pa', name: d.profile.name };
    return `
    <a href="#hero" class="nav-logo" aria-label="${tx(logo.name)} — ${ui('home')}">
      <svg class="logo-mark" viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="18.75" fill="none" stroke="currentColor" stroke-width="1.5"/>
        <text x="20" y="25.6" text-anchor="middle" font-size="17">${tx(logo.mark)}</text>
      </svg>
      <span class="logo-name">${tx(logo.name)}</span>
    </a>`;
  }

  function renderLangSwitch() {
    const on = lang === 'vi';
    return `
    <button type="button" class="lang-switch" id="langSwitch" role="switch" aria-checked="${on}"
            aria-label="${ui('langSwitch')}" title="${ui('langSwitch')}">
      <span class="lang-opt${on ? '' : ' is-active'}" lang="en">EN</span>
      <span class="lang-track" aria-hidden="true"><span class="lang-knob"></span></span>
      <span class="lang-opt${on ? ' is-active' : ''}" lang="vi">VI</span>
    </button>`;
  }

  function renderNav(d) {
    const links = d.nav.links.map((l) => `<li><a href="${safeHref(l.href)}">${tx(l.label)}</a></li>`).join('');
    const mobile = d.nav.links.concat([d.nav.cta]).map((l) =>
      `<li><a href="${safeHref(l.href)}">${tx(l.label)}</a></li>`).join('');
    return `
  <nav class="glass-nav" id="mainNav" aria-label="Main Navigation">
    ${renderLogo(d)}
    <ul class="nav-links">
      ${links}
      <li><a href="${safeHref(d.nav.cta.href)}" class="nav-cta">${tx(d.nav.cta.label)}</a></li>
    </ul>
    ${renderLangSwitch()}
    <button class="nav-toggle" id="navToggle" aria-label="${ui('menu')}" aria-expanded="false" aria-controls="mobileMenu">
      <span></span><span></span><span></span>
    </button>
  </nav>
  <div id="mobileMenu" class="mobile-menu">
    <ul>${mobile}</ul>
  </div>`;
  }

  function renderHero(d) {
    const p = d.profile;
    const ctas = p.cta.map((c) => {
      const cls = c.style === 'ghost' ? 'btn-ghost' : 'btn-primary';
      const icon = ICONS[c.icon] ? ICONS[c.icon]() : '';
      return c.style === 'ghost'
        ? `<a href="${safeHref(c.href)}" class="${cls}">${icon}${tx(c.label)}</a>`
        : `<a href="${safeHref(c.href)}" class="${cls}">${tx(c.label)}${icon}</a>`;
    }).join('');
    const metrics = p.metrics.map((m) => `
        <div class="metric-item">
          <span class="metric-value">${tx(m.value)}</span>
          <span class="metric-label">${tx(m.label)}</span>
        </div>`).join('');
    return `
    <section id="hero">
      <div class="status-badge"><span class="status-dot" aria-hidden="true"></span><span>${tx(p.status)}</span></div>
      <h1 class="hero-headline">
        <span class="hero-greeting">${tx(p.greeting)}</span>
        <span class="hero-name">${tx(p.name)}</span>
        <span class="hero-tagline"><em>${tx(p.title)}</em> ${tx(p.titleSuffix)}</span>
      </h1>
      <p class="hero-bio">${fmt(p.bio)}</p>
      <div class="hero-cta">${ctas}</div>
      <div class="hero-metrics">${metrics}</div>
      <div class="scroll-indicator" aria-hidden="true"><div class="scroll-line"></div><span class="scroll-text">${ui('scroll')}</span></div>
    </section>`;
  }

  function renderAbout(d) {
    const a = d.about;
    const pillars = a.pillars.map((p) => `
            <div class="impact-item">
              <span class="impact-value">${tx(p.value)}</span>
              <span class="impact-label">${fmt(p.label)}</span>
            </div>`).join('');

    let sideCard = '';
    if (Array.isArray(a.experience) && a.experience.length) {
      const items = a.experience.map((item) => `
            <li class="exp-item">
              <div class="exp-head">
                <span class="exp-role">${tx(item.role)}</span>
                <span class="exp-period">${tx(item.period)}</span>
              </div>
              <div class="exp-org">${tx(item.org)}</div>
              ${t(item.detail) ? `<p class="exp-detail">${fmt(item.detail)}</p>` : ''}
            </li>`).join('');
      sideCard = `
        <div class="liquid-glass-card bento-experience reveal reveal-delay-2">
          <div class="bento-title">${tx(a.experienceTitle || 'Experience')}</div>
          <ol class="exp-list">${items}</ol>
        </div>`;
    } else if (a.quote) {
      sideCard = `
        <div class="liquid-glass-card bento-philosophy reveal reveal-delay-2">
          <span class="quote-mark" aria-hidden="true">“</span>
          <blockquote>
            <p class="quote-text">${fmt(a.quote.text)}</p>
            <footer><span class="quote-author">${tx(a.quote.author)}</span></footer>
          </blockquote>
        </div>`;
    }

    return `
    <section id="about">
      <div class="reveal">
        <span class="section-label">${tx(a.label)}</span>
        <h2 class="section-title">${fmt(a.title)}</h2>
      </div>
      <div class="bento-grid">
        <div class="liquid-glass-card bento-bio reveal reveal-delay-1">
          <div class="bento-title">${tx(a.cardTitle)}</div>
          <p class="bio-text">${fmt(a.bio)}</p>
          <div class="impact-counters">${pillars}</div>
        </div>${sideCard}
      </div>
    </section>`;
  }

  function renderSkills(d) {
    const s = d.skills;
    const cls = ['bento-skills-design', 'bento-skills-eng'];
    const groups = s.groups.map((g, i) => `
        <div class="liquid-glass-card ${cls[i % 2]} reveal reveal-delay-${(i % 2) + 1}">
          <div class="bento-title">${tx(g.title)}</div>
          <div class="skill-chips">${g.items.map((it) => `<span class="skill-chip">${tx(it)}</span>`).join('')}</div>
        </div>`).join('');
    return `
    <section id="skills">
      <div class="reveal">
        <span class="section-label">${tx(s.label)}</span>
        <h2 class="section-title">${fmt(s.title)}</h2>
      </div>
      <div class="bento-grid">${groups}
      </div>
    </section>`;
  }

  function renderProject(p, i, inAccordion) {
    const th = THEMES[p.theme] || THEMES.rice;
    const icon = (ICONS[p.icon] || ICONS.star)(th.accent);
    const tile = `<div style="width:56px;height:56px;border-radius:18px;background:rgba(255,255,255,0.75);border:1px solid rgba(${th.rgb},0.22);display:flex;align-items:center;justify-content:center;box-shadow:0 10px 24px -10px rgba(${th.rgb},0.45);">${icon}</div>`;

    let visual;
    if (p.image && p.image.src) {
      visual = `<div class="project-visual-bg"><img src="${safeHref(p.image.src)}" alt="${tx(p.image.alt || p.title)}" loading="lazy" decoding="async" /></div>`;
    } else {
      const inner = p.comingSoon ? `
                <div style="position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center;">
                  ${tile}
                  <div style="font-size:12px;letter-spacing:0.16em;text-transform:uppercase;color:${th.accent};font-weight:600;">${ui('comingSoon')}</div>
                  <div style="height:4px;width:72px;border-radius:4px;background:rgba(${th.rgb},0.18);"></div>
                </div>` : `<div style="position:relative;z-index:1;">${tile}</div>`;
      visual = `<div class="project-visual-bg visual-gradient" style="background:${th.gradient};">${inner}</div>`;
    }

    const badges = (p.comingSoon ? `<span class="project-badge">${ui('featuredComingSoon')}</span>` : '') +
      (p.category ? `<span class="project-badge${p.comingSoon ? ' is-neutral' : ''}">${tx(p.category)}</span>` : '');

    const linkList = Array.isArray(p.links) ? p.links : (p.link ? [p.link] : []);
    const links = linkList.length ? `
            <div class="project-links">${linkList.map((l) => {
              const href = String(t(l.href) || '');
              const ic = l.icon && ICONS[l.icon] ? ICONS[l.icon]() : ICONS.arrowPlain();
              return `
              <a href="${safeHref(href)}" class="project-link"${opensNewTab(href) ? ' target="_blank" rel="noopener noreferrer"' : ''}>
                ${tx(l.label)} ${ic}
              </a>`;
            }).join('')}
            </div>` : '';

    const revealCls = inAccordion ? '' : ` reveal reveal-delay-${(i % 2) + 1}`;
    return `
        <article class="liquid-glass-card project-card${p.featured ? ' is-featured' : ''}${revealCls}">
          <div class="project-visual">${visual}</div>
          <div class="project-content">
            <div class="project-badges">${badges}</div>
            <h3 class="project-title">${tx(p.title)}</h3>
            <p class="project-desc">${fmt(p.description)}</p>
            <div class="project-tech">${(p.tags || []).map((x) => `<span class="tech-tag">${tx(x)}</span>`).join('')}</div>${links}
          </div>
        </article>`;
  }

  function formatProjectCount(n) {
    if (n === 1) {
      const tpl = DATA && DATA.ui && DATA.ui.projectCountOne ? t(DATA.ui.projectCountOne) : '1 project';
      return esc(tpl);
    }
    const tpl = DATA && DATA.ui && DATA.ui.projectCountMany ? t(DATA.ui.projectCountMany) : '{n} projects';
    return esc(String(tpl).replace('{n}', String(n)));
  }

  function initOpenGroups(groups) {
    if (openGroups !== null) return;
    openGroups = new Set();
    try {
      const params = new URLSearchParams(window.location.search);
      const requested = (params.get('open') || params.get('cat') || '').trim().toLowerCase();
      if (requested && groups.some((g) => String(g.id).toLowerCase() === requested)) {
        const matched = groups.find((g) => String(g.id).toLowerCase() === requested);
        openGroups.add(matched.id);
        shouldScrollToProjects = true;
        return;
      }
    } catch (e) { /* ignore malformed URL */ }
    if (groups.length) openGroups.add(groups[0].id);
  }

  function renderProjects(d) {
    const p = d.projects;
    if (Array.isArray(p.groups) && p.groups.length) {
      initOpenGroups(p.groups);
      const accHtml = p.groups.map((g, gi) => {
        const id = esc(g.id);
        const isOpen = openGroups.has(g.id);
        const items = Array.isArray(g.items) ? g.items : [];
        const iconSvg = ICONS[g.icon] ? ICONS[g.icon](18) : ICONS.spark(18);
        return `
        <div class="project-accordion${isOpen ? ' is-open' : ''} reveal reveal-delay-${(gi % 3) + 1}">
          <button type="button" class="project-acc-trigger" id="acc-trigger-${id}" aria-expanded="${isOpen}" aria-controls="acc-panel-${id}" data-acc-id="${id}">
            <span class="acc-icon" aria-hidden="true">${iconSvg}</span>
            <span class="acc-meta">
              <span class="acc-title">${tx(g.title)}</span>
              ${g.subtitle ? `<span class="acc-subtitle">${tx(g.subtitle)}</span>` : ''}
            </span>
            <span class="acc-count">${formatProjectCount(items.length)}</span>
            ${ICONS.chevron()}
          </button>
          <div class="project-acc-panel" id="acc-panel-${id}" role="region" aria-labelledby="acc-trigger-${id}">
            <div class="project-acc-inner">
              <div class="projects-grid">${items.map((item, idx) => renderProject(item, idx, true)).join('')}</div>
            </div>
          </div>
        </div>`;
      }).join('');
      return `
    <section id="projects">
      <div class="reveal">
        <span class="section-label">${tx(p.label)}</span>
        <h2 class="section-title">${fmt(p.title)}</h2>
      </div>
      <div class="projects-accordion-list">${accHtml}
      </div>
    </section>`;
    }
    return `
    <section id="projects">
      <div class="reveal">
        <span class="section-label">${tx(p.label)}</span>
        <h2 class="section-title">${fmt(p.title)}</h2>
      </div>
      <div class="projects-grid">${(p.items || []).map((item, idx) => renderProject(item, idx, false)).join('')}
      </div>
    </section>`;
  }

  function renderContact(d) {
    const c = d.contact;
    const mailto = 'mailto:' + encodeURIComponent(c.email).replace('%40', '@');
    const socials = [{ name: DATA.ui.sendEmail, icon: 'mail', href: mailto, mail: true }, ...c.socials]
      .map((s) => `
          <a href="${safeHref(s.href)}"${s.mail ? '' : ' target="_blank" rel="noopener noreferrer"'}
             class="social-btn" aria-label="${tx(s.name)}" role="listitem" title="${tx(s.name)}">
            ${s.mail ? ICONS.mail(18) : (ICONS[s.icon] || '')}
          </a>`).join('');
    return `
    <section id="contact">
      <div class="reveal">
        <span class="section-label">${tx(c.label)}</span>
        <h2 class="section-title">${fmt(c.title)}</h2>
      </div>
      <div class="contact-terminal reveal reveal-delay-1">
        <div class="contact-headline">${fmt(c.headline)}</div>
        <p class="contact-desc">${fmt(c.description)}</p>
        <div class="email-chip" id="emailChip" role="button" tabindex="0" aria-label="${ui('copyHint')}" title="${ui('copyHint')}">
          ${ICONS.mail(16, 'style="color:var(--text-tertiary);flex-shrink:0;"')}
          <span class="email-address">${esc(c.email)}</span>
          <span class="copy-btn" id="copyBtn">${ui('copy')}</span>
        </div>
        <form class="contact-form" id="contactForm">
          <div class="form-group">
            <label for="name" class="form-label">${ui('formName')}</label>
            <input type="text" id="name" name="name" class="form-input" placeholder="${ui('formNamePh')}" autocomplete="name" required />
          </div>
          <div class="form-group">
            <label for="email" class="form-label">${ui('formEmail')}</label>
            <input type="email" id="email" name="email" class="form-input" placeholder="you@example.com" autocomplete="email" required />
          </div>
          <div class="form-group full-width">
            <label for="subject" class="form-label">${ui('formSubject')}</label>
            <input type="text" id="subject" name="subject" class="form-input" placeholder="${ui('formSubjectPh')}" />
          </div>
          <div class="form-group full-width">
            <label for="message" class="form-label">${ui('formMessage')}</label>
            <textarea id="message" name="message" class="form-textarea" placeholder="${ui('formMessagePh')}" required></textarea>
          </div>
          <div class="form-group full-width form-actions">
            <button type="submit" class="btn-primary" style="width:fit-content;" id="submitBtn">${ui('formSend')} ${ICONS.send()}</button>
            ${DATA.ui.formNote ? `<p class="form-note">${ui('formNote')}</p>` : ''}
          </div>
        </form>
        <div class="social-dock" role="list" aria-label="Social connections">
          <span class="social-label">${ui('connect')}</span>${socials}
        </div>
      </div>
    </section>`;
  }

  function renderPage(d) {
    document.documentElement.lang = lang;
    document.title = t(d.site.title);
    const md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', t(d.site.description));

    document.getElementById('app').innerHTML = `
  ${renderNav(d)}
  <main>
    ${renderHero(d)}
    ${renderAbout(d)}
    ${renderProjects(d)}
    ${renderSkills(d)}
    ${renderContact(d)}
  </main>
  <footer>
    <p class="footer-colophon">
      ${d.site.footer.map(tx).join('<br/>')}<br/>
      <span style="margin-top:4px;display:inline-block;">${tx(d.site.copyright)}</span>
    </p>
  </footer>`;
  }

  /* ---------- interactions ---------- */
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let observers = [];

  // Once per page load: cursor glow + navbar scroll state
  function initGlobal() {
    const cursorGlow = document.getElementById('cursorGlow');
    if (canHover && cursorGlow && !reducedMotionQuery.matches) {
      let mouseX = -999, mouseY = -999, currentX = -999, currentY = -999;
      document.addEventListener('mousemove', (e) => { mouseX = e.clientX; mouseY = e.clientY; });
      (function animateCursor() {
        currentX += (mouseX - currentX) * 0.08;
        currentY += (mouseY - currentY) * 0.08;
        cursorGlow.style.transform = `translate(${currentX}px, ${currentY}px)`;
        requestAnimationFrame(animateCursor);
      })();
    }
    const onScroll = () => {
      const nav = document.getElementById('mainNav');
      if (nav) nav.classList.toggle('scrolled', window.scrollY > 20);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // After every render: bind listeners to the freshly rendered DOM
  function bindDom(d, revealedIdx) {
    observers.forEach((o) => o.disconnect());
    observers = [];

    if (canHover && !reducedMotionQuery.matches) {
      document.querySelectorAll('.liquid-glass-card').forEach((card) => {
        card.addEventListener('mousemove', (e) => {
          const r = card.getBoundingClientRect();
          card.style.setProperty('--mouse-x', ((e.clientX - r.left) / r.width) * 100 + '%');
          card.style.setProperty('--mouse-y', ((e.clientY - r.top) / r.height) * 100 + '%');
        });
        card.addEventListener('mouseleave', () => {
          card.style.setProperty('--mouse-x', '50%');
          card.style.setProperty('--mouse-y', '50%');
        });
      });
      document.querySelectorAll('.skill-chip').forEach((chip) => {
        chip.addEventListener('mousemove', (e) => {
          const r = chip.getBoundingClientRect();
          chip.style.setProperty('--mouse-x', ((e.clientX - r.left) / r.width * 100) + '%');
          chip.style.setProperty('--mouse-y', ((e.clientY - r.top) / r.height * 100) + '%');
        });
      });
    }

    // Scroll reveal (elements already revealed before a language swap stay visible)
    const revealEls = document.querySelectorAll('.reveal');
    if (revealedIdx) revealEls.forEach((el, i) => { if (revealedIdx.has(i)) el.classList.add('visible'); });
    if ('IntersectionObserver' in window && !reducedMotionQuery.matches) {
      const ro = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) { en.target.classList.add('visible'); ro.unobserve(en.target); }
        });
      }, { threshold: 0.02, rootMargin: '0px 0px 48px 0px' });
      revealEls.forEach((el) => { if (!el.classList.contains('visible')) ro.observe(el); });
      observers.push(ro);
    } else {
      revealEls.forEach((el) => el.classList.add('visible'));
    }

    // Navbar state for the new nav element
    document.getElementById('mainNav').classList.toggle('scrolled', window.scrollY > 20);

    // Mobile nav
    const navToggle = document.getElementById('navToggle');
    const mobileMenu = document.getElementById('mobileMenu');
    navToggle.addEventListener('click', () => {
      const isOpen = mobileMenu.style.display === 'block';
      mobileMenu.style.display = isOpen ? 'none' : 'block';
      navToggle.setAttribute('aria-expanded', String(!isOpen));
    });
    mobileMenu.querySelectorAll('a').forEach((l) => l.addEventListener('click', () => {
      mobileMenu.style.display = 'none';
      navToggle.setAttribute('aria-expanded', 'false');
    }));

    // Language switch
    document.getElementById('langSwitch').addEventListener('click', () => setLang(lang === 'en' ? 'vi' : 'en'));

    // Project category accordions
    document.querySelectorAll('.project-acc-trigger').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-acc-id');
        const wrap = btn.closest('.project-accordion');
        if (!id || !wrap || !openGroups) return;
        const willOpen = !openGroups.has(id);
        if (willOpen) openGroups.add(id);
        else openGroups.delete(id);
        wrap.classList.toggle('is-open', willOpen);
        btn.setAttribute('aria-expanded', String(willOpen));
      });
    });

    if (shouldScrollToProjects) {
      shouldScrollToProjects = false;
      requestAnimationFrame(() => {
        const el = document.getElementById('projects');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    // Email copy
    const emailChip = document.getElementById('emailChip');
    const copyBtn = document.getElementById('copyBtn');
    const EMAIL = d.contact.email;
    const flash = () => {
      copyBtn.textContent = t(d.ui.copied);
      copyBtn.classList.add('copied');
      setTimeout(() => { copyBtn.textContent = t(d.ui.copy); copyBtn.classList.remove('copied'); }, 2200);
    };
    function copyEmail() {
      const fallback = () => {
        const ta = document.createElement('textarea');
        ta.value = EMAIL;
        ta.style.cssText = 'position:fixed;top:-999px;opacity:0;';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        flash();
      };
      if (navigator.clipboard) navigator.clipboard.writeText(EMAIL).then(flash).catch(fallback);
      else fallback();
    }
    emailChip.addEventListener('click', copyEmail);
    emailChip.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); copyEmail(); }
    });

    // Contact form — opens user's default mail client pre-filled so inquiries are never discarded
    const form = document.getElementById('contactForm');
    const btn = document.getElementById('submitBtn');
    const btnHTML = btn.innerHTML;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const nameVal = document.getElementById('name').value.trim();
      const emailVal = document.getElementById('email').value.trim();
      const subjVal = document.getElementById('subject').value.trim() || ('Portfolio Inquiry — ' + nameVal);
      const msgVal = document.getElementById('message').value.trim();
      const bodyText = `Name: ${nameVal}\nEmail: ${emailVal}\n\n${msgVal}`;
      const href = `mailto:${EMAIL}?subject=${encodeURIComponent(subjVal)}&body=${encodeURIComponent(bodyText)}`;

      btn.textContent = t(d.ui.formSending);
      window.location.href = href;
      setTimeout(() => {
        btn.style.background = 'linear-gradient(135deg, #22a05a 0%, #3f7d20 100%)';
        btn.textContent = t(d.ui.formSent);
        setTimeout(() => { btn.style.background = ''; btn.innerHTML = btnHTML; }, 3200);
      }, 450);
    });

    // Active nav link
    const navLinks = document.querySelectorAll('.nav-links a:not(.nav-cta)');
    const so = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        navLinks.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === '#' + en.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' }); // section crossing the middle of the viewport
    document.querySelectorAll('section[id]').forEach((s) => so.observe(s));
    observers.push(so);
  }

  function setLang(next) {
    if (!LANGS.includes(next) || next === lang) return;
    lang = next;
    try { localStorage.setItem(STORE_KEY, lang); } catch (e) { /* private mode */ }

    const revealed = new Set();
    document.querySelectorAll('.reveal').forEach((el, i) => { if (el.classList.contains('visible')) revealed.add(i); });
    const y = window.scrollY;

    document.body.classList.remove('is-switching');
    void document.body.offsetWidth; // restart the cross-fade
    document.body.classList.add('is-switching');
    renderPage(DATA);
    bindDom(DATA, revealed);
    window.scrollTo(0, y);
    const sw = document.getElementById('langSwitch');
    if (sw) sw.focus({ preventScroll: true });
  }

  function initialLang() {
    try {
      const saved = localStorage.getItem(STORE_KEY);
      if (LANGS.includes(saved)) return saved;
    } catch (e) { /* ignore */ }
    return 'en';
  }

  /* ---------- boot ---------- */
  fetch('data.json', { cache: 'no-cache' })
    .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then((data) => {
      DATA = data;
      lang = initialLang();
      renderPage(data);
      initGlobal();
      bindDom(data);
      document.body.classList.add('is-rendered');
    })
    .catch((err) => {
      console.error('Failed to load data.json', err);
      document.getElementById('app').innerHTML =
        '<p style="padding:120px 24px;text-align:center;color:#4b5745">Could not load content. If you opened this file directly, run a local server (e.g. <code>python -m http.server</code>).</p>';
    });
})();
