/* Google Analytics 4 for kcbhangra.com.
   Tracking is ON (measurement ID set Dec 15, 2026).
   Find it in Google Analytics: Admin > Data streams > kcbhangra.com > Measurement ID.
   It looks like G-XXXXXXXXXX. */
(function () {
  var GA_ID = 'G-Y9W7HDH3GZ';

  window.kcbTrack = function () {}; // no-op until GA loads
  if (!/^G-[A-Z0-9]+$/.test(GA_ID)) return;

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(s);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID);

  window.kcbTrack = function (name, params) { window.gtag('event', name, params || {}); };

  /* Count taps on the ways people reach out without a form */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    var channel = /wa\.me/.test(href) ? 'whatsapp'
      : /^mailto:/.test(href) ? 'email'
      : /m\.me\//.test(href) ? 'messenger'
      : /instagram\.com/.test(href) ? 'instagram'
      : null;
    if (channel) window.kcbTrack('contact_click', { channel: channel });
  });
})();
