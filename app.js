/* =========================================================
   app.js — renders the page from data.json, then wires up
   all Liquid Glass interactions (tilt, specular, reveal…).
   To change content, edit data.json — not this file.
   ========================================================= */
(function () {
  'use strict';

  /* ---------- helpers ---------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Safe mini-markup: **bold**, *italic*, \n -> <br/>
  const fmt = (s) => esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br/>');
  const safeHref = (h) => (/^(https?:|mailto:|#|\/|\.)/i.test(h) ? esc(h) : '#');

  const svg = (w, h, inner, extra = '') =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${inner}</svg>`;

  const ICONS = {
    arrow: (s = 16) => svg(s, s, '<path d="M7 17L17 7"/><path d="M7 7h10v10"/>', 'class="arrow"'),
    arrowPlain: (s = 14) => svg(s, s, '<path d="M7 17L17 7"/><path d="M7 7h10v10"/>'),
    phone: () => svg(16, 16, '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.65 3.5 2 2 0 0 1 3.62 1.5h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.3a16 16 0 0 0 6.29 6.29l1.17-.9a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7a2 2 0 0 1 1.72 2.03z"/>'),
    send: () => svg(16, 16, '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>'),
    mail: (s = 18, extra = '') => svg(s, s, '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>', extra),
    star: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`,
    monitor: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>`,
    github: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>',
    linkedin: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>',
    x: '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
    figma: '<svg width="16" height="18" viewBox="0 0 38 57" fill="currentColor" aria-hidden="true"><path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z"/><path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z"/><path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z"/><path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z"/><path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z"/></svg>'
  };

  const THEMES = {
    indigo: {
      gradient: 'linear-gradient(135deg, #090a14 0%, #171b38 50%, #1e1145 100%)',
      accent: '#a5b4fc', rgb: '99,102,241',
      cat: 'color:var(--cyan);background:rgba(6,182,212,0.1);border-color:rgba(6,182,212,0.2);'
    },
    cyan: {
      gradient: 'linear-gradient(135deg, #071724 0%, #0c2d48 50%, #141b3a 100%)',
      accent: '#67e8f9', rgb: '6,182,212',
      cat: 'color:var(--violet);background:rgba(168,85,247,0.1);border-color:rgba(168,85,247,0.2);'
    }
  };

  /* ---------- renderers ---------- */
  function renderNav(d) {
    const links = d.nav.links.map((l) => `<li><a href="${safeHref(l.href)}">${esc(l.label)}</a></li>`).join('');
    const mobile = d.nav.links.map((l) =>
      `<li><a href="${safeHref(l.href)}" class="block py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors">${esc(l.label)}</a></li>`).join('');
    return `
  <nav class="glass-nav" id="mainNav" role="navigation" aria-label="Main Navigation">
    <a href="#hero" class="nav-logo" aria-label="Home">${esc(d.site.logo)}</a>
    <ul class="nav-links" role="list">
      ${links}
      <li><a href="${safeHref(d.nav.cta.href)}" class="nav-cta">${esc(d.nav.cta.label)}</a></li>
    </ul>
    <button class="nav-toggle" id="navToggle" aria-label="Toggle navigation menu" aria-expanded="false">
      <span></span><span></span><span></span>
    </button>
  </nav>
  <div id="mobileMenu" class="fixed top-16 left-0 right-0 z-50 hidden px-6 py-4"
       style="background:rgba(7,8,10,0.96);backdrop-filter:blur(24px);border-bottom:1px solid rgba(255,255,255,0.08);">
    <ul class="flex flex-col gap-4">${mobile}</ul>
  </div>`;
  }

  function renderHero(d) {
    const p = d.profile;
    const ctas = p.cta.map((c) => {
      const cls = c.style === 'ghost' ? 'btn-ghost' : 'btn-primary';
      const icon = ICONS[c.icon] ? ICONS[c.icon]() : '';
      return c.style === 'ghost'
        ? `<a href="${safeHref(c.href)}" class="${cls}">${icon}${esc(c.label)}</a>`
        : `<a href="${safeHref(c.href)}" class="${cls}">${esc(c.label)}${icon}</a>`;
    }).join('');
    const metrics = p.metrics.map((m) => `
        <div class="metric-item">
          <span class="metric-value">${esc(m.value)}</span>
          <span class="metric-label">${esc(m.label)}</span>
        </div>`).join('');
    return `
    <section id="hero">
      <div class="status-badge"><span class="status-dot" aria-hidden="true"></span><span>${esc(p.status)}</span></div>
      <h1 class="hero-headline">
        <span class="hero-greeting">${esc(p.greeting)}</span>
        <span class="hero-name">${esc(p.name)}</span>
        <span class="hero-tagline"><em>${esc(p.title)}</em> ${esc(p.titleSuffix)}</span>
      </h1>
      <p class="hero-bio">${fmt(p.bio)}</p>
      <div class="hero-cta">${ctas}</div>
      <div class="hero-metrics">${metrics}</div>
      <div class="scroll-indicator" aria-hidden="true"><div class="scroll-line"></div><span class="scroll-text">Scroll</span></div>
    </section>`;
  }

  function renderAbout(d) {
    const a = d.about;
    const pillars = a.pillars.map((p) => `
            <div class="impact-item">
              <span class="impact-value">${esc(p.value)}</span>
              <span class="impact-label">${fmt(p.label)}</span>
            </div>`).join('');
    return `
    <section id="about">
      <div class="reveal">
        <span class="section-label">${esc(a.label)}</span>
        <h2 class="section-title">${fmt(a.title)}</h2>
      </div>
      <div class="bento-grid">
        <div class="liquid-glass-card bento-bio reveal reveal-delay-1">
          <div class="bento-title">${esc(a.cardTitle)}</div>
          <p class="bio-text">${fmt(a.bio)}</p>
          <div class="impact-counters">${pillars}</div>
        </div>
        <div class="liquid-glass-card bento-philosophy reveal reveal-delay-2">
          <span class="quote-mark" aria-hidden="true">"</span>
          <blockquote>
            <p class="quote-text">${fmt(a.quote.text)}</p>
            <footer><span class="quote-author">${esc(a.quote.author)}</span></footer>
          </blockquote>
        </div>
      </div>
    </section>`;
  }

  function renderSkills(d) {
    const s = d.skills;
    const cls = ['bento-skills-design', 'bento-skills-eng'];
    const groups = s.groups.map((g, i) => `
        <div class="liquid-glass-card ${cls[i % 2]} reveal reveal-delay-${(i % 2) + 1}">
          <div class="bento-title">${esc(g.title)}</div>
          <div class="skill-chips">${g.items.map((it) => `<span class="skill-chip">${esc(it)}</span>`).join('')}</div>
        </div>`).join('');
    return `
    <section id="skills" style="padding-top: 0;">
      <div class="reveal">
        <span class="section-label">${esc(s.label)}</span>
        <h2 class="section-title">${fmt(s.title)}</h2>
      </div>
      <div class="bento-grid" style="margin-top: 40px;">${groups}
      </div>
    </section>`;
  }

  function renderProject(p, i) {
    const t = THEMES[p.theme] || THEMES.indigo;
    const icon = (ICONS[p.icon] || ICONS.star)(t.accent);
    const badgeStyle = `color:${t.accent};background:rgba(${t.rgb},0.12);border-color:rgba(${t.rgb},0.25);`;
    const visual = p.comingSoon ? `
              <div style="position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;width:80%;text-align:center;">
                <div style="width:52px;height:52px;border-radius:16px;background:rgba(${t.rgb},0.2);border:1px solid rgba(${t.rgb},0.4);display:flex;align-items:center;justify-content:center;box-shadow:0 0 25px rgba(${t.rgb},0.3);">${icon}</div>
                <div style="font-size:12px;letter-spacing:0.15em;text-transform:uppercase;color:${t.accent};font-weight:600;">Coming Soon</div>
                <div style="height:6px;background:rgba(255,255,255,0.15);border-radius:4px;width:50%;"></div>
              </div>` : `
              <div style="position:relative;z-index:1;display:flex;align-items:center;justify-content:center;">
                <div style="width:52px;height:52px;border-radius:16px;background:rgba(${t.rgb},0.2);border:1px solid rgba(${t.rgb},0.4);display:flex;align-items:center;justify-content:center;box-shadow:0 0 25px rgba(${t.rgb},0.3);">${icon}</div>
              </div>`;
    const badges = (p.comingSoon
      ? `<span class="project-badge" style="${badgeStyle}">Featured Project — Coming Soon</span>` : '') +
      `<span class="project-badge" style="${t.cat}">${esc(p.category)}</span>`;
    const link = p.link ? `
            <a href="${safeHref(p.link.href)}" class="project-link"${/^https?:/i.test(p.link.href) ? ' target="_blank" rel="noopener noreferrer"' : ''}>
              ${esc(p.link.label)} ${ICONS.arrowPlain()}
            </a>` : '';
    return `
        <div class="liquid-glass-card project-card reveal reveal-delay-${(i % 2) + 1}">
          <div class="project-visual">
            <div class="project-visual-bg visual-gradient" style="background: ${t.gradient};">${visual}
            </div>
          </div>
          <div class="project-content">
            <div class="project-badges">${badges}</div>
            <h3 class="project-title">${esc(p.title)}</h3>
            <p class="project-desc">${fmt(p.description)}</p>
            <div class="project-tech">${(p.tags || []).map((x) => `<span class="tech-tag">${esc(x)}</span>`).join('')}</div>${link}
          </div>
        </div>`;
  }

  function renderProjects(d) {
    const p = d.projects;
    return `
    <section id="projects">
      <div class="reveal">
        <span class="section-label">${esc(p.label)}</span>
        <h2 class="section-title">${fmt(p.title)}</h2>
      </div>
      <div class="projects-grid">${p.items.map(renderProject).join('')}
      </div>
    </section>`;
  }

  function renderContact(d) {
    const c = d.contact;
    const mailto = 'mailto:' + encodeURIComponent(c.email).replace('%40', '@');
    const socials = [{ name: 'Send Email', icon: 'mail', href: mailto, mail: true }, ...c.socials]
      .map((s) => `
          <a href="${safeHref(s.href)}"${s.mail ? '' : ' target="_blank" rel="noopener noreferrer"'}
             class="social-btn" aria-label="${esc(s.name)}" role="listitem" title="${esc(s.name)}">
            ${s.mail ? ICONS.mail() : (ICONS[s.icon] || '')}
          </a>`).join('');
    return `
    <section id="contact">
      <div class="reveal">
        <span class="section-label">${esc(c.label)}</span>
        <h2 class="section-title">${fmt(c.title)}</h2>
      </div>
      <div class="contact-terminal reveal reveal-delay-1">
        <div class="contact-headline">${fmt(c.headline)}</div>
        <p class="contact-desc">${fmt(c.description)}</p>
        <div class="email-chip" id="emailChip" role="button" tabindex="0" aria-label="Click to copy email address" title="Click to copy">
          ${ICONS.mail(16, 'style="color:var(--text-secondary);"')}
          <span class="email-address">${esc(c.email)}</span>
          <span class="copy-btn" id="copyBtn">Copy</span>
        </div>
        <form class="contact-form" id="contactForm" novalidate>
          <div class="form-group">
            <label for="name" class="form-label">Full Name</label>
            <input type="text" id="name" name="name" class="form-input" placeholder="Your Name" autocomplete="name" required />
          </div>
          <div class="form-group">
            <label for="email" class="form-label">Email Address</label>
            <input type="email" id="email" name="email" class="form-input" placeholder="you@example.com" autocomplete="email" required />
          </div>
          <div class="form-group full-width">
            <label for="subject" class="form-label">Subject</label>
            <input type="text" id="subject" name="subject" class="form-input" placeholder="AI Workflow / Multimedia Project / General Inquiry" />
          </div>
          <div class="form-group full-width">
            <label for="message" class="form-label">Message</label>
            <textarea id="message" name="message" class="form-textarea" placeholder="Tell me about your project, timeline, and goals…" required></textarea>
          </div>
          <div class="form-group full-width" style="margin-top:4px;">
            <button type="submit" class="btn-primary" style="width:fit-content;" id="submitBtn">Send Message ${ICONS.send()}</button>
          </div>
        </form>
        <div class="social-dock" role="list" aria-label="Social connections">
          <span class="social-label">Connect</span>${socials}
        </div>
      </div>
    </section>`;
  }

  function renderPage(d) {
    document.title = d.site.title;
    const md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', d.site.description);

    document.getElementById('app').innerHTML = `
  ${renderNav(d)}
  <main>
    ${renderHero(d)}
    ${renderAbout(d)}
    ${renderSkills(d)}
    ${renderProjects(d)}
    ${renderContact(d)}
  </main>
  <footer>
    <p class="footer-colophon">
      ${d.site.footer.map(esc).join('<br/>')}<br/>
      <span style="margin-top:4px;display:inline-block;">${esc(d.site.copyright)}</span>
    </p>
  </footer>`;
  }

  /* ---------- interactions (unchanged behaviour) ---------- */
  function initInteractions(d) {
    const cursorGlow = document.getElementById('cursorGlow');
    let mouseX = 0, mouseY = 0, currentX = 0, currentY = 0;
    document.addEventListener('mousemove', (e) => { mouseX = e.clientX; mouseY = e.clientY; });
    (function animateCursor() {
      currentX += (mouseX - currentX) * 0.08;
      currentY += (mouseY - currentY) * 0.08;
      cursorGlow.style.transform = `translate(${currentX}px, ${currentY}px)`;
      requestAnimationFrame(animateCursor);
    })();

    // Specular reflection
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

    // Scroll reveal
    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
      const ro = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) { en.target.classList.add('visible'); ro.unobserve(en.target); }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
      revealEls.forEach((el) => ro.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add('visible'));
    }

    // Navbar scroll state
    const nav = document.getElementById('mainNav');
    window.addEventListener('scroll', () => nav.classList.toggle('scrolled', window.scrollY > 20), { passive: true });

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

    // Email copy
    const emailChip = document.getElementById('emailChip');
    const copyBtn = document.getElementById('copyBtn');
    const EMAIL = d.contact.email;
    const flash = () => {
      copyBtn.textContent = 'Copied! ✓';
      copyBtn.classList.add('copied');
      setTimeout(() => { copyBtn.textContent = 'Copy'; copyBtn.classList.remove('copied'); }, 2200);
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

    // Contact form (simulated)
    const form = document.getElementById('contactForm');
    const btn = document.getElementById('submitBtn');
    const btnHTML = btn.innerHTML;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      btn.disabled = true;
      btn.style.opacity = '0.6';
      btn.innerHTML = 'Sending…';
      setTimeout(() => {
        btn.style.opacity = '1';
        btn.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
        btn.innerHTML = 'Message Sent! ✓';
        form.reset();
        setTimeout(() => { btn.disabled = false; btn.style.background = ''; btn.innerHTML = btnHTML; }, 3000);
      }, 1400);
    });

    // Active nav link
    const navLinks = document.querySelectorAll('.nav-links a');
    const so = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        navLinks.forEach((l) => {
          l.style.color = l.getAttribute('href') === '#' + en.target.id ? 'var(--text-primary)' : '';
        });
      });
    }, { threshold: 0.4 });
    document.querySelectorAll('section[id]').forEach((s) => so.observe(s));

    // Project card 3D tilt
    document.querySelectorAll('.project-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        card.style.transform = `translateY(-5px) rotateX(${-dy * 4}deg) rotateY(${dx * 4}deg) scale(1.012)`;
        card.style.transition = 'transform 0.1s linear, background 0.5s, box-shadow 0.5s';
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        card.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1), background 0.5s, box-shadow 0.5s';
      });
    });
  }

  /* ---------- boot ---------- */
  fetch('data.json', { cache: 'no-cache' })
    .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then((data) => { renderPage(data); initInteractions(data); document.body.classList.add('is-rendered'); })
    .catch((err) => {
      console.error('Failed to load data.json', err);
      document.getElementById('app').innerHTML =
        '<p style="padding:120px 24px;text-align:center;color:#9ca3af">Could not load content. If you opened this file directly, run a local server (e.g. <code>python -m http.server</code>).</p>';
    });
})();
