/* KC Bhangra lead forms.
   Progressive enhancement for forms marked data-ajax: they still post to
   Formspree as normal HTML if this file never loads.
   - data-contact-either="emailId,phoneId": at least one of the two must be filled
   - on success the form is replaced by its .form-success panel and a GA4
     generate_lead event fires (only if analytics is switched on) */
(function () {
  function track(name, params) {
    if (typeof window.kcbTrack === 'function') window.kcbTrack(name, params);
  }

  document.querySelectorAll('form[data-ajax]').forEach(function (form) {
    var either = (form.getAttribute('data-contact-either') || '').split(',');
    var a = either[0] && document.getElementById(either[0]);
    var b = either[1] && document.getElementById(either[1]);
    var msg = 'Add an email or a phone number so we can reach you.';

    function checkEither() {
      if (!a || !b) return true;
      var ok = a.value.trim() !== '' || b.value.trim() !== '';
      a.setCustomValidity(ok ? '' : msg);
      return ok;
    }
    if (a && b) {
      a.addEventListener('input', checkEither);
      b.addEventListener('input', checkEither);
    }

    var errorBox = form.querySelector('.form-error');
    var button = form.querySelector('button[type="submit"]');
    var success = form.querySelector('.form-success');

    var again = form.querySelector('[data-form-again]');
    if (again) {
      again.addEventListener('click', function () {
        form.reset();
        if (success) { success.hidden = true; success.classList.remove('is-visible'); }
        Array.prototype.forEach.call(form.children, function (el) {
          if (el !== success && el !== errorBox) el.hidden = false;
        });
        if (button) { button.disabled = false; if (form.getAttribute('data-label')) button.innerHTML = form.getAttribute('data-label'); }
        var first = form.querySelector('input:not([type=hidden])');
        if (first) first.focus();
      });
    }

    form.addEventListener('submit', function (e) {
      checkEither();
      if (!form.checkValidity()) {
        e.preventDefault();
        form.reportValidity();
        return;
      }
      if (!window.fetch || !window.FormData) return; // plain POST fallback
      e.preventDefault();
      if (errorBox) errorBox.hidden = true;
      var label = button ? button.innerHTML : '';
      form.setAttribute('data-label', label);
      if (button) { button.disabled = true; button.textContent = 'Sending…'; }

      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      }).then(function (res) {
        if (!res.ok) throw new Error('status ' + res.status);
        Array.prototype.forEach.call(form.children, function (el) {
          if (el !== success) el.hidden = true;
        });
        if (success) {
          success.hidden = false;
          success.classList.add('is-visible');
          success.setAttribute('tabindex', '-1');
          success.focus({ preventScroll: true });
          success.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }
        track('generate_lead', { form_name: form.getAttribute('data-lead') || 'form' });
      }).catch(function () {
        if (errorBox) errorBox.hidden = false;
        if (button) { button.disabled = false; button.innerHTML = label; }
      });
    });
  });
})();
