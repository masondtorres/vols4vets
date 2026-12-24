(() => {
  // Shared navigation: static home markup + one accessible enhancement for existing deep pages.
  var portfolioHeader = document.querySelector('header.quick-brand');
  if (portfolioHeader) {
    var portfolio = portfolioHeader.querySelector('[data-portfolio-strip]');
    if (!portfolio) {
      var inSpanish = (document.documentElement.lang || '').toLowerCase().split('-')[0] === 'es';
      portfolioHeader.insertAdjacentHTML('afterbegin', inSpanish ? "<div class=\"portfolio-strip no-print\" data-portfolio-strip><div class=\"portfolio-inner\" role=\"navigation\" aria-label=\"Sitios asociados y redes sociales\"><details class=\"portfolio-disclosure\"><summary>Nuestros sitios</summary><ul class=\"portfolio-panel\" aria-label=\"Nuestros sitios\"><li><a href=\"https://www.smokyinsider.com/\">Smoky Insider</a></li><li><a href=\"https://hikesmoky.com/\">HikeSmoky</a></li><li><a href=\"https://coalbucketwhiskey.com/\">Coal Bucket Whiskey</a></li><li><a href=\"https://www.vols4vets.com/\" aria-current=\"page\">Vols4Vets</a></li><li><a href=\"https://www.gtplaybook.com/\">GT Playbook</a></li><li><a href=\"https://towersbooks.com/\">Towers Books</a></li><li><a href=\"https://masondtorres.com/\">Mason D. Torres</a></li><li><a href=\"https://localtradegarden.com/\">Local Trade Garden</a></li></ul></details><a class=\"portfolio-veterans\" href=\"https://www.vols4vets.com/\">Veteranos</a><details class=\"portfolio-disclosure portfolio-follow\"><summary>Síguenos</summary><ul class=\"portfolio-panel\" aria-label=\"Síguenos\"><li><a href=\"https://www.facebook.com/profile.php?id=61583141036664\" target=\"_blank\" rel=\"noopener noreferrer\">Facebook</a></li><li><a href=\"https://www.instagram.com/vols4vets/\" target=\"_blank\" rel=\"noopener noreferrer\">Instagram</a></li></ul></details></div></div>" : "<div class=\"portfolio-strip no-print\" data-portfolio-strip><div class=\"portfolio-inner\" role=\"navigation\" aria-label=\"Related sites and social channels\"><details class=\"portfolio-disclosure\"><summary>Our Websites</summary><ul class=\"portfolio-panel\" aria-label=\"Our Websites\"><li><a href=\"https://www.smokyinsider.com/\">Smoky Insider</a></li><li><a href=\"https://hikesmoky.com/\">HikeSmoky</a></li><li><a href=\"https://coalbucketwhiskey.com/\">Coal Bucket Whiskey</a></li><li><a href=\"https://www.vols4vets.com/\" aria-current=\"page\">Vols4Vets</a></li><li><a href=\"https://www.gtplaybook.com/\">GT Playbook</a></li><li><a href=\"https://towersbooks.com/\">Towers Books</a></li><li><a href=\"https://masondtorres.com/\">Mason D. Torres</a></li><li><a href=\"https://localtradegarden.com/\">Local Trade Garden</a></li></ul></details><a class=\"portfolio-veterans\" href=\"https://www.vols4vets.com/\">Veterans</a><details class=\"portfolio-disclosure portfolio-follow\"><summary>Follow</summary><ul class=\"portfolio-panel\" aria-label=\"Follow\"><li><a href=\"https://www.facebook.com/profile.php?id=61583141036664\" target=\"_blank\" rel=\"noopener noreferrer\">Facebook</a></li><li><a href=\"https://www.instagram.com/vols4vets/\" target=\"_blank\" rel=\"noopener noreferrer\">Instagram</a></li></ul></details></div></div>");
      portfolio = portfolioHeader.querySelector('[data-portfolio-strip]');
    }
    if (portfolio) {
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


  document.querySelectorAll('.site-switches').forEach((group) => {
    const switches = [...group.querySelectorAll('.site-switch')];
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
  });
})();
