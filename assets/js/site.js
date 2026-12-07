/* EDGY Kultur · wenig Vanilla-JS: Hero-Video, Einblenden, Anmeldeformulare */
(function () {
  'use strict';
  var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)');
  var hatIO = 'IntersectionObserver' in window;

  /* Kapitel blenden beim Scrollen ein (kurz, dezent, abschaltbar) */
  if (hatIO && !ruhig.matches) {
    document.documentElement.classList.add('js');
    var beobachter = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('sichtbar'); beobachter.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    document.querySelectorAll('[data-einblenden]').forEach(function (el) { beobachter.observe(el); });
  }

  /* Hero-Video im Logo: startet erst nach dem Laden der Seite, nie bei reduzierter Bewegung,
     pausiert außerhalb des Bildschirms, mit Pause-Knopf */
  var film = document.querySelector('.logo-video__film');
  var knopf = document.querySelector('.video-knopf');
  if (film && !ruhig.matches) {
    var angehalten = false;
    var sichtbar = true;
    var spielen = function () {
      if (angehalten || !sichtbar) return;
      var p = film.play();
      if (p && p.catch) p.catch(function () { if (knopf) knopf.hidden = true; });
    };
    var setzeKnopf = function () {
      knopf.setAttribute('aria-pressed', angehalten ? 'true' : 'false');
      knopf.textContent = angehalten ? 'Play ▶' : 'Pause ‖';
      knopf.setAttribute('aria-label', angehalten ? 'Video abspielen' : 'Video anhalten');
    };
    var starten = function () {
      film.preload = 'auto';
      spielen();
      if (knopf) {
        knopf.hidden = false;
        setzeKnopf();
        knopf.addEventListener('click', function () {
          angehalten = !angehalten;
          if (angehalten) film.pause(); else spielen();
          setzeKnopf();
        });
      }
      if (hatIO) {
        new IntersectionObserver(function (e) {
          sichtbar = e[0].isIntersecting;
          if (sichtbar) spielen(); else film.pause();
        }).observe(film);
      }
    };
    var spaeter = function () {
      if ('requestIdleCallback' in window) requestIdleCallback(starten, { timeout: 2500 });
      else setTimeout(starten, 600);
    };
    if (document.readyState === 'complete') spaeter();
    else window.addEventListener('load', spaeter);
  }

  /* Anmeldung Inner Circle / Kulturpost über Brevo (Double-Opt-in) */
  var mailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  document.querySelectorAll('form.anmeldung').forEach(function (form) {
    var status = form.querySelector('.form-status');
    var ziel = form.getAttribute('action') || '';
    var eingerichtet = /^https:\/\//.test(ziel);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var mail = form.querySelector('input[type=email]');
      var ok = form.querySelector('input[name=OPT_IN]');
      if (!mailOk.test(mail.value.trim())) { status.textContent = 'Bitte eine gültige E-Mail-Adresse eingeben.'; mail.focus(); return; }
      if (!ok.checked) { status.textContent = 'Bitte das Häkchen setzen, damit wir dir schreiben dürfen.'; ok.focus(); return; }
      if (!eingerichtet) { status.textContent = 'Die Anmeldung startet in Kürze. Bis dahin: info@edgykultur.de'; return; }
      var knopf = form.querySelector('button[type=submit]');
      knopf.disabled = true;
      status.textContent = 'Einen Moment …';
      fetch(ziel, { method: 'POST', body: new FormData(form), mode: 'no-cors' })
        .then(function () {
          form.reset();
          status.textContent = 'Fast geschafft: Wir haben dir eine Mail geschickt. Bitte bestätige die Anmeldung dort.';
        })
        .catch(function () {
          status.textContent = 'Das hat nicht geklappt. Versuch es später noch einmal oder schreib an info@edgykultur.de.';
        })
        .then(function () { knopf.disabled = false; });
    });
  });
})();
