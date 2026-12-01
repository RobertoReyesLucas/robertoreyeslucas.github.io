(function () {
  var root = document.documentElement;
  var btn = document.querySelector('.theme-toggle');
  var media = window.matchMedia('(prefers-color-scheme: dark)');

  function current() {
    return root.getAttribute('data-theme') || (media.matches ? 'dark' : 'light');
  }
  function label() {
    btn.setAttribute('aria-label', current() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  }
  btn.addEventListener('click', function () {
    var next = current() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    label();
  });
  if (media.addEventListener) media.addEventListener('change', label);
  label();

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  var carousel = document.querySelector('.carousel');
  var controls = document.querySelector('.carousel-controls');
  if (carousel && controls) {
    var btns = controls.querySelectorAll('.carousel-btn');
    var update = function () {
      var max = carousel.scrollWidth - carousel.clientWidth;
      controls.hidden = max <= 4;
      btns[0].disabled = carousel.scrollLeft <= 4;
      btns[1].disabled = carousel.scrollLeft >= max - 4;
    };
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var card = carousel.querySelector('.post-card');
        var step = card ? card.offsetWidth + 16 : carousel.clientWidth;
        carousel.scrollBy({ left: step * Number(b.dataset.dir), behavior: 'smooth' });
      });
    });
    carousel.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  // Services: preselect a package in the consultation form and send it
  var form = document.getElementById('consult-form');
  if (form) {
    var select = document.getElementById('f-package');
    var status = form.querySelector('.form-status');
    var setStatus = function (msg, ok) {
      status.textContent = msg;
      status.className = 'form-status ' + (ok ? 'is-ok' : 'is-error');
    };
    var setPackage = function (key) {
      for (var i = 0; i < select.options.length; i++) {
        if (select.options[i].getAttribute('data-key') === key) { select.selectedIndex = i; return true; }
      }
      return false;
    };

    document.querySelectorAll('.js-book').forEach(function (link) {
      link.addEventListener('click', function (e) {
        var key = link.getAttribute('data-package');
        var group = link.getAttribute('data-plan-group');
        if (group) {
          var checked = document.querySelector('input[name="' + group + '"]:checked');
          if (checked) key = checked.value;
        }
        if (key) setPackage(key);
        e.preventDefault();
        var target = document.getElementById('consult');
        var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        if (history.replaceState) history.replaceState(null, '', '#consult');
        setTimeout(function () { document.getElementById('f-name').focus({ preventScroll: true }); }, reduce ? 0 : 500);
      });
    });

    var params = new URLSearchParams(window.location.search);
    if (params.get('package')) setPackage(params.get('package'));
    if (params.get('sent') === '1') setStatus('Thanks, your request has been sent. I\'ll be in touch soon.', true);

    form.addEventListener('submit', function (e) {
      if (form.botcheck && form.botcheck.checked) { e.preventDefault(); return; }
      var data = new FormData(form);
      var endpoint = form.getAttribute('data-endpoint');
      var mailto = form.getAttribute('data-mailto');
      var button = form.querySelector('button[type="submit"]');

      if (endpoint && window.fetch) {
        e.preventDefault();
        button.disabled = true;
        setStatus('Sending…', true);
        data.delete('redirect');
        fetch(endpoint, { method: 'POST', headers: { Accept: 'application/json' }, body: data })
          .then(function (r) { return r.json(); })
          .then(function (res) {
            if (!res.success) throw new Error(res.message);
            form.reset();
            setStatus('Thanks, your request has been sent. I\'ll be in touch soon.', true);
          })
          .catch(function () {
            setStatus('Sorry, something went wrong. Please email me at reyeslucasroberto@gmail.com.', false);
          })
          .then(function () { button.disabled = false; });
      } else if (mailto) {
        e.preventDefault();
        var lines = [
          'Name: ' + data.get('name'),
          'Email: ' + data.get('email'),
          'Business: ' + (data.get('business') || '-'),
          'Website: ' + (data.get('website') || '-'),
          'Package: ' + data.get('package'),
          '',
          data.get('message')
        ];
        window.location.href = 'mailto:' + mailto +
          '?subject=' + encodeURIComponent('Consultation request: ' + data.get('package')) +
          '&body=' + encodeURIComponent(lines.join('\n'));
        setStatus('Your email app should open with your request ready to send. If it doesn\'t, write to ' + mailto + '.', true);
      }
    });
  }

  var items = document.querySelectorAll('.section, .card');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.classList.add('js-reveal');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }
})();
