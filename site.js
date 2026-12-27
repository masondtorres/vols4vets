/* Header enhancement runs at the end of the static header, before main is
   parsed. Keep the original body-dependent work at DOMContentLoaded. */
(function () {
function initializeNavigation() {
  document.documentElement.classList.add('is-enhanced');
  // Shared navigation: static home markup + one accessible enhancement for existing deep pages.
  var portfolioHeader = document.querySelector('header.home-header, header.site-header');
  if (portfolioHeader) {
    var portfolio = portfolioHeader.querySelector('[data-portfolio-strip]');
    if (!portfolio) {
      var inSpanish = (document.documentElement.lang || '').toLowerCase().split('-')[0] === 'es';
      portfolioHeader.insertAdjacentHTML('afterbegin', inSpanish ? "<div class=\"portfolio-strip no-print\" data-portfolio-strip><div class=\"portfolio-inner\" role=\"navigation\" aria-label=\"Sitios asociados y redes sociales\"><details class=\"portfolio-disclosure\"><summary>Nuestros sitios</summary><ul class=\"portfolio-panel\" aria-label=\"Nuestros sitios\"><li><a href=\"https://www.smokyinsider.com/\">Smoky Insider</a></li><li><a href=\"https://hikesmoky.com/\">HikeSmoky</a></li><li><a href=\"https://coalbucketwhiskey.com/\">Coal Bucket Whiskey</a></li><li><a href=\"https://www.vols4vets.com/\" aria-current=\"page\">Vols4Vets</a></li><li><a href=\"https://www.gtplaybook.com/\">GT Playbook</a></li><li><a href=\"https://towersbooks.com/\">Towers Books</a></li><li><a href=\"https://masondtorres.com/\">Mason D. Torres</a></li><li><a href=\"https://localtradegarden.com/\">Local Trade Garden</a></li></ul></details><a class=\"portfolio-veterans\" href=\"https://www.vols4vets.com/\">Veteranos</a><details class=\"portfolio-disclosure portfolio-follow\"><summary>Síguenos</summary><ul class=\"portfolio-panel\" aria-label=\"Síguenos\"><li><a href=\"https://www.facebook.com/profile.php?id=61583141036664\" target=\"_blank\" rel=\"noopener noreferrer\">Facebook</a></li><li><a href=\"https://www.instagram.com/vols4vets/\" target=\"_blank\" rel=\"noopener noreferrer\">Instagram</a></li></ul></details></div></div>" : "<div class=\"portfolio-strip no-print\" data-portfolio-strip><div class=\"portfolio-inner\" role=\"navigation\" aria-label=\"Related sites and social channels\"><details class=\"portfolio-disclosure\"><summary>Our Websites</summary><ul class=\"portfolio-panel\" aria-label=\"Our Websites\"><li><a href=\"https://www.smokyinsider.com/\">Smoky Insider</a></li><li><a href=\"https://hikesmoky.com/\">HikeSmoky</a></li><li><a href=\"https://coalbucketwhiskey.com/\">Coal Bucket Whiskey</a></li><li><a href=\"https://www.vols4vets.com/\" aria-current=\"page\">Vols4Vets</a></li><li><a href=\"https://www.gtplaybook.com/\">GT Playbook</a></li><li><a href=\"https://towersbooks.com/\">Towers Books</a></li><li><a href=\"https://masondtorres.com/\">Mason D. Torres</a></li><li><a href=\"https://localtradegarden.com/\">Local Trade Garden</a></li></ul></details><a class=\"portfolio-veterans\" href=\"https://www.vols4vets.com/\">Veterans</a><details class=\"portfolio-disclosure portfolio-follow\"><summary>Follow</summary><ul class=\"portfolio-panel\" aria-label=\"Follow\"><li><a href=\"https://www.facebook.com/profile.php?id=61583141036664\" target=\"_blank\" rel=\"noopener noreferrer\">Facebook</a></li><li><a href=\"https://www.instagram.com/vols4vets/\" target=\"_blank\" rel=\"noopener noreferrer\">Instagram</a></li></ul></details></div></div>");
      portfolio = portfolioHeader.querySelector('[data-portfolio-strip]');
    }
    if (portfolio) {
      // Keep the existing social destinations; name the dropdown clearly.
      const follow = portfolio.querySelector('.portfolio-follow');
      if (follow) {
        const label = document.documentElement.lang.toLowerCase().split('-')[0] === 'es' ? 'Síguenos' : 'Follow Us';
        follow.querySelector('summary').textContent = label;
        follow.querySelector('.portfolio-panel').setAttribute('aria-label', label);
      }
      document.addEventListener('pointerdown', function(event) { if(!portfolio.contains(event.target)) portfolio.querySelectorAll('details.portfolio-disclosure').forEach(function(details) { details.open = false; }); });
      portfolio.querySelectorAll('details.portfolio-disclosure').forEach(function(details) {
        details.addEventListener('toggle', function() {
          if (!details.open) return;
          portfolio.querySelectorAll('details.portfolio-disclosure').forEach(function(other) { if(other !== details) other.open = false; });
        });
        details.addEventListener('keydown', function(event) {
          if(event.key === 'Escape') { event.stopPropagation();details.open = false;details.querySelector('summary').focus(); }
        });
      });
    }
  }

  var current = location.pathname.replace(/\/$/, '').replace(/\.html$/, '') || '/';
  var nav = document.getElementById('main-nav');
  var button = document.querySelector('[data-nav-toggle]');
  if (nav && !nav.querySelector('a[href="/veteran-perks"]')) {
    var perksLink = document.createElement('a');
    perksLink.href = '/veteran-perks';
    perksLink.textContent = 'Veteran Perks';
    var navCta = nav.querySelector('.nav-cta');
    nav.insertBefore(perksLink, navCta || null);
  }

  if (nav) {
    nav.querySelectorAll('a[href]').forEach(function (link) {
      var href = (link.getAttribute('href') || '').replace(/\/$/, '').replace(/\.html$/, '') || '/';
      if (href === current) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function setNav(open) {
    if (!button || !nav) return;
    button.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    button.textContent = open ? 'Close' : 'Menu';
  }

  if (button && nav) {
    button.addEventListener('click', function () {
      setNav(button.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') setNav(false);
    });
  }
}

function initializeLanguage() {
  var header = document.querySelector('header.site-header,header.home-header');
  if (!header) return;
  var localizedHomes = {en:'/',es:'/es',de:'/de','pt-br':'/pt-br',fr:'/fr'};
  var route = location.pathname.replace(/\/$/, '').replace(/\.html$/, '') || '/';
  var actual = Object.keys(localizedHomes).find(function (code) {return localizedHomes[code] === route;});
  var choice = 'en';
  try {
    if (actual) localStorage.setItem('v4v-language', actual);
    var stored = localStorage.getItem('v4v-language');
    if (Object.prototype.hasOwnProperty.call(localizedHomes, stored)) choice = stored;
  } catch (error) {}
  if (!header.querySelector('.v4v-language')) {
    var options = [['en','EN','English'],['es','ES','Español'],['de','DE','Deutsch'],['pt-br','PT-BR','Português do Brasil'],['fr','FR','Français']];
    var region = document.createElement('div');
    region.className = 'v4v-language no-print';
    region.setAttribute('role','group');
    region.setAttribute('aria-label','Language');
    var container = document.createElement('div');
    container.className = 'v4v-language-inner';
    var label = document.createElement('span');
    label.className = 'v4v-language-label';
    label.textContent = 'Language';
    container.append(label);
    options.forEach(function (option) {
      var link = document.createElement('a');
      var lang = option[0] === 'pt-br' ? 'pt-BR' : option[0];
      var matchingRoute = [...document.querySelectorAll('link[rel="alternate"][hreflang]')].find(function (candidate) {
        return candidate.hreflang.toLowerCase() === lang.toLowerCase();
      });
      var target = matchingRoute ? new URL(matchingRoute.href, location.href) : null;
      link.href = target && target.hostname === 'www.vols4vets.com'
        ? target.pathname + target.search + target.hash
        : localizedHomes[option[0]];
      link.hreflang = lang;
      link.lang = lang;
      link.setAttribute('aria-label',option[2]);
      link.textContent = option[1];
      container.append(link);
    });
    region.append(container);
    header.append(region);
  }
  // Returning via a brand link preserves the chosen guide; plain URLs remain
  // directly shareable and existing English content is never forcibly redirected.
  function syncBrandChoice(scope) {
    if (choice !== 'en') {
      scope.querySelectorAll('a.brand[href="/"]').forEach(function (brand) {
        brand.href = localizedHomes[choice];
      });
    }
  }
  // The header exists at this script boundary; footer links do not yet.
  syncBrandChoice(header);
  document.addEventListener('DOMContentLoaded', function () {
    syncBrandChoice(document);
  }, { once: true });
}

function initializeSwitches() {
  const header = document.querySelector('header.site-header, header.home-header');
  if (!header) return;
  const row = header.querySelector('.nav-wrap, .home-header-inner');
  if (!row) return;
  const existingMenu = row.querySelector('#main-nav, nav');
  const existingPicker = header.querySelector('.v4v-language');
  if (!existingMenu || !existingPicker) return;
  const currentLocale = document.documentElement.lang.toLowerCase();
  const labels = {en:['Menu','Language'],es:['Menú','Idioma'],de:['Menü','Sprache'],'pt-br':['Menu','Idioma'],fr:['Menu','Langue']};
  const [menuLabel,languageLabel] = labels[currentLocale] || labels.en;
  const style = document.createElement('style');
  style.textContent = ".site-switches{display:flex;gap:.5rem;align-items:center;justify-content:flex-end;flex-wrap:wrap;flex:none}\n.site-switch{position:relative}\n.site-switch summary{display:flex;align-items:center;justify-content:center;gap:.4rem;min-height:44px;box-sizing:border-box;list-style:none;border:1px solid transparent;border-radius:.58rem;padding:.35rem .65rem;white-space:nowrap;font:inherit;font-size:.875rem;font-weight:800;cursor:pointer}\n.site-switch summary::-webkit-details-marker{display:none}\n.site-switch summary::after{content:\"\";width:.42rem;height:.42rem;border-inline-end:2px solid currentColor;border-block-end:2px solid currentColor;transform:rotate(45deg);margin-inline-start:.1rem;margin-block-end:.2rem}\n.site-switch[open] summary::after{transform:rotate(225deg);margin-block-end:-.2rem}\n.site-switch--nav summary{background:#173d2f;color:#fff;border-color:#173d2f}\n.site-switch--language summary{background:#fff7df;color:#512c05;border-color:#9c681f}\n.site-switch summary:focus-visible,.site-panel a:focus-visible{outline:3px solid #2865b3;outline-offset:3px}\n.site-panel{position:absolute;inset-inline-end:0;top:calc(100% + .4rem);display:grid;list-style:none;margin:0;padding:.35rem;gap:.15rem;min-width:min(14rem,calc(100vw - 2rem));width:max-content;max-width:calc(100vw - 2rem);max-height:min(58vh,28rem);overflow:auto;border:1px solid #b4c5d9;border-radius:.65rem;background:#fff;color:#172033;box-shadow:0 9px 24px #0b203d40;z-index:55}\n.site-switch:not([open])>.site-panel{display:none!important}\n.site-panel a{display:flex;align-items:center;min-height:44px;padding:.35rem .65rem;border-radius:.4rem;text-decoration:none;color:#172033;white-space:normal;overflow-wrap:anywhere}\n.site-panel a:hover,.site-panel a[aria-current=page]{background:#eaf2ff;color:#153e7a;text-decoration:underline;text-underline-offset:.2rem}\n@media(max-width:410px){.site-switches{gap:.3rem}.site-switch summary{padding-inline:.4rem;font-size:.84rem}}\n@media print{.site-switches{display:none!important}}\n\nheader .v4v-header-switches{margin-inline-start:auto;align-self:center}\nheader .v4v-header-switches .site-panel a{background:#fff;color:#172419}\nheader .v4v-header-switches .site-panel a:hover,header .v4v-header-switches .site-panel a[aria-current=page]{background:#e8f5ed;color:#173d2f}\n.home-header-inner,.site-header .nav-wrap{position:relative}\n@media(max-width:550px){header .v4v-header-switches{flex:1 1 auto;min-width:min-content}}\n@media(max-width:480px){.site-switches{position:relative}.site-switches .site-switch{position:static}}\n\nheader .v4v-header-switches .site-panel{display:grid;grid-template-columns:minmax(0,1fr);justify-content:stretch}\nheader .v4v-header-switches .site-panel a{border:0;padding:.35rem .65rem;outline-offset:0}\nheader .v4v-header-switches .site-panel a:focus-visible{outline:3px solid #2865b3;outline-offset:-3px}\n";
  document.head.append(style);
  const group = document.createElement('div');
  group.className = 'site-switches v4v-header-switches no-print';
  function build(kind, label, source) {
    const details = document.createElement('details');
    details.className = 'site-switch site-switch--' + kind;
    const summary = document.createElement('summary');
    summary.textContent = label;
    const panel = document.createElement('nav');
    panel.className = 'site-panel';
    panel.setAttribute('aria-label', label);
    const names = {en:'English',es:'Español',de:'Deutsch','pt-br':'Português (Brasil)',fr:'Français'};
    source.querySelectorAll('a[href]').forEach((link) => {
      const copy = link.cloneNode(true);
      if (kind === 'language') {
        const lang = (link.getAttribute('hreflang') || '').toLowerCase();
        if (lang !== 'en' && lang !== 'es') return;
        const name = link.getAttribute('aria-label') || names[lang];
        if (name) copy.textContent = name;
        if (!copy.hasAttribute('aria-current') && copy.pathname.replace(/\/$/,'') === location.pathname.replace(/\/$/,'')) copy.setAttribute('aria-current','page');
      }
      panel.append(copy);
    });
    details.append(summary, panel);
    return details;
  }
  const menu = build('nav', menuLabel, existingMenu);
  const language = build('language', languageLabel, existingPicker);
  if (!menu.querySelector('a') || language.querySelectorAll('a').length !== 2) return;
  group.append(menu, language);
  existingMenu.replaceWith(group);
  row.querySelector('[data-nav-toggle]')?.remove();
  existingPicker.remove();

  // Two structural bands: approved brand and urgent help above; existing
  // portfolio, search (where present), and menu/language controls below.
  // Move the original nodes intact rather than rebuilding destinations.
  const crisis = header.previousElementSibling;
  const brand = row.querySelector('.brand');
  const portfolio = header.querySelector('[data-portfolio-strip]');
  if (crisis && crisis.matches('.home-emergency, .crisis-bar') && brand && portfolio) {
    const languageCode = currentLocale.split('-')[0];
    const shortLabels = {
      en: {title:'Veteran crisis help',call:'988, press 1',text:'Text 838255',chat:'Chat',danger:'Call 911 (danger)',help:'Urgent help'},
      es: {title:'Crisis de veteranos',call:'988, marca 1',text:'SMS 838255',chat:'Chat',danger:'Llama 911 (peligro)',help:'Ayuda urgente'},
      de: {title:'Veteranen-Krisenhilfe',call:'988, dann 1',text:'SMS 838255',chat:'Chat',danger:'911 bei Gefahr',help:'Dringende Hilfe'},
      pt: {title:'Crise de veteranos',call:'988, tecle 1',text:'SMS 838255',chat:'Bate-papo',danger:'Ligue 911 (perigo)',help:'Ajuda urgente'},
      fr: {title:'Crise des anciens combattants',call:'988, puis 1',text:'SMS 838255',chat:'Clavardage',danger:'Appelez 911 (danger)',help:'Aide urgente'}
    };
    const labels = shortLabels[languageCode] || shortLabels.en;
    const inner = crisis.querySelector('.home-emergency-inner, .crisis-inner');
    if (inner) {
      const fullLabel = inner.querySelector(':scope > strong, :scope > .crisis-copy');
      if (fullLabel) {
        fullLabel.classList.add('v4v-crisis-full-label');
        const compact = document.createElement('strong');
        compact.className = 'v4v-crisis-short-label';
        compact.setAttribute('aria-hidden','true');
        compact.textContent = labels.title;
        inner.insertBefore(compact, fullLabel);
      }
      inner.querySelectorAll('a[href]').forEach((a) => {
        const href = a.getAttribute('href');
        const fullText = a.textContent.trim();
        const shortText =
          href === 'tel:988' ? labels.call :
          href === 'sms:838255' ? labels.text :
          href === 'tel:911' ? labels.danger :
          href === 'https://www.veteranscrisisline.net/get-help-now/chat/' ? labels.chat :
          href === '/resources-crisis-support' || href.endsWith('/urgent-help') ? labels.help : '';
        if (!shortText || !fullText) return;
        if (!a.hasAttribute('aria-label')) a.setAttribute('aria-label', fullText);
        const full = document.createElement('span');
        full.className = 'v4v-crisis-full-text';
        full.textContent = fullText;
        const compact = document.createElement('span');
        compact.className = 'v4v-crisis-short-text';
        compact.setAttribute('aria-hidden','true');
        compact.textContent = shortText;
        a.replaceChildren(full, compact);
      });
      const top = document.createElement('div');
      top.className = 'v4v-topline';
      header.classList.add('v4v-two-line');
      row.classList.add('v4v-bottomline');
      top.append(brand, crisis);
      header.insertBefore(top, row);
      row.prepend(portfolio);
    }
  }
  const switches = [menu, language];
  switches.forEach((item) => item.addEventListener('toggle', () => {
    if (item.open) switches.forEach((other) => { if (other !== item) other.open = false; });
  }));
  group.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const item = event.target.closest('.site-switch[open]');
    if (!item) return;
    item.open = false;
    item.querySelector('summary').focus();
    event.stopPropagation();
  });
  document.addEventListener('pointerdown', (event) => {
    if (!group.contains(event.target)) switches.forEach((item) => { item.open = false; });
  });
}

function initializeBody() {
  var current = location.pathname.replace(/\/$/, '').replace(/\.html$/, '') || '/';
  var p = ['865', '224', '6873'].join('-');
  var e = ['vols4', 'vets', '@', 'gmail', '.', 'com'].join('');
  var tel = 'tel:+1' + p.replace(/-/g, '');
  var mail = 'mailto:' + e;
  document.querySelectorAll('a').forEach(function (link) {
    if (link.hasAttribute('data-direct-contact')) return;
    var href = link.getAttribute('href') || '';
    if (href === tel || href === mail) {
      link.setAttribute('href', '/about#contact');
      link.removeAttribute('target');
      link.removeAttribute('rel');
      link.textContent = 'Protected contact section';
    }
  });

  var reveal = document.querySelector('[data-reveal-contact]');
  var target = document.querySelector('[data-contact-target]');
  if (reveal && target) {
    reveal.addEventListener('click', function () {
      target.hidden = false;
      target.innerHTML = '<h3>Contact details</h3><p><strong>Phone</strong><br><span>' + p + '</span></p><p><strong>Email</strong><br><span>' + e.replace('@', ' [at] ').replace('.', ' [dot] ') + '</span></p><p class="small">Copy the details manually. Direct call and email links are disabled to reduce bot scraping. Do not send Social Security numbers, claim numbers, medical records or passwords.</p>';
      reveal.setAttribute('aria-expanded', 'true');
      reveal.textContent = 'Contact details shown';
      reveal.disabled = true;
    });
  }

  var pathPages = [
    '/resources-crisis-support', '/resources-va-benefits-healthcare', '/resources-jobs-training', '/resources-travel-tickets', '/resources-discounts-deals', '/resources-banking-insurance', '/resources-housing-legal', '/resources-family-support', '/resources-east-tennessee', '/resources-national-global', '/resources-state-benefits', '/resources-education', '/resources-business-entrepreneurship', '/resources-disability-caregiver', '/resources-women-veterans', '/resources-retirees', '/resources-east-tennessee-discounts', '/resources-veteran-owned-businesses', '/east-tennessee-veteran-resources', '/sevierville-veteran-resources', '/sevier-county-veteran-resources', '/knoxville-veteran-resources', '/knox-county-veteran-resources', '/mountain-home-va-guide', '/tennessee-va-benefits-help', '/start-va-disability-claim', '/what-to-bring-vso', '/replace-dd214', '/homeless-veteran-help-east-tennessee', '/veteran-job-help-east-tennessee', '/veteran-legal-aid-east-tennessee', '/women-veterans-east-tennessee', '/military-family-caregiver-help', '/sevier-county-veteran-service-office-guide', '/knox-county-veteran-service-office-guide', '/mountain-home-va-location-checklist', '/american-job-center-east-tennessee-veterans', '/legal-aid-east-tennessee-veterans-guide', '/tennessee-department-veterans-services-guide', '/toolkits', '/va-claim-starter-checklist', '/housing-risk-action-checklist', '/veteran-job-search-starter-kit', '/dd214-replacement-checklist', '/vso-appointment-packet', '/mountain-home-va-appointment-prep', '/legal-aid-deadline-checklist', '/women-veterans-official-support-checklist', '/family-caregiver-support-checklist', '/tennessee-benefits-checklist', '/county-office-call-script', '/after-you-get-your-next-steps', '/most-used'
  ];
  var main = document.getElementById('main');
  if (pathPages.indexOf(current) > -1 && main) {
    var feedback = document.createElement('section');
    feedback.className = 'section section-compact no-print';
    feedback.innerHTML = '<div class="container"><div class="page-feedback"><h2>Did this give you a clear next step?</h2><div class="feedback-actions"><button type="button" data-feedback-answer="yes">Yes</button><button type="button" data-feedback-answer="not-yet">Not yet</button></div><p class="small" aria-live="polite" data-feedback-status></p><p class="small"><a href="/feedback-guidelines">Feedback guidelines</a>. Do not send private details.</p></div></div>';
    main.appendChild(feedback);
    feedback.addEventListener('click', function (event) {
      var btn = event.target.closest('[data-feedback-answer]');
      if (!btn) return;
      var status = feedback.querySelector('[data-feedback-status]');
      if (status) {
        status.textContent = btn.getAttribute('data-feedback-answer') === 'yes'
          ? 'Thanks. Nothing private was collected.'
          : 'Thanks. Try Search, Resources or Report a broken link if a resource did not work. Nothing private was collected.';
      }
    });
  }

  if (main && (document.querySelector('.resource-card') || document.querySelector('.link-list'))) {
    if (!document.querySelector('.broken-link-report')) {
      var report = document.createElement('div');
      report.className = 'broken-link-report no-print';
      report.innerHTML = '<a href="/report-broken-link">Report a broken link</a>';
      var firstResource = document.querySelector('.resource-card,.link-list');
      var section = firstResource && firstResource.classList.contains('resource-card') ? firstResource.closest('.section') : null;
      if (firstResource && firstResource.classList.contains('link-list') && firstResource.parentNode) {
        firstResource.parentNode.insertBefore(report, firstResource);
      } else if (section && section.parentNode) {
        report.className = 'container broken-link-report no-print';
        section.parentNode.insertBefore(report, section);
      } else {
        main.appendChild(report);
      }
    }
  }

  // The action plan can encode health, housing, disability or legal needs.
  // Never hand these choices to an external AI provider. Official links remain
  // in the plan itself. Strip obsolete controls from locally saved older plans.
  var triageResult = document.querySelector('[data-triage-result]');
  if (triageResult) {
    function removeLegacyExternalAI() {
      triageResult.querySelectorAll('[data-ask-grok-wrap]').forEach(function (element) {
        element.remove();
      });
    }
    var observer = new MutationObserver(removeLegacyExternalAI);
    observer.observe(triageResult, { childList: true, subtree: true });
    removeLegacyExternalAI();
  }
}

let headerInitialized = false;
function initializeHeader() {
  if (headerInitialized) return;
  headerInitialized = true;
  // Preserve each former event listener's isolation if a header is malformed.
  try {
    initializeNavigation();
  } finally {
    try {
      initializeLanguage();
    } finally {
      initializeSwitches();
    }
  }
}

// Preserve body/privacy work even if a malformed header cannot initialize.
document.addEventListener('DOMContentLoaded', initializeBody, { once: true });

// A legacy cached page may still use the former deferred execution boundary.
if (document.querySelector('header.site-header, header.home-header')) {
  initializeHeader();
} else {
  document.addEventListener('DOMContentLoaded', initializeHeader, { once: true });
}
})();
