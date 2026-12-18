(function () {
  var DISMISS_KEY = 'akhss-install-dismissed';
  var ua = navigator.userAgent;
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isStandalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  // In-app browsers (Instagram, Facebook, etc.) can't add to Home Screen.
  var isInAppBrowser = /FBAN|FBAV|Instagram|Line\/|Snapchat|TikTok|LinkedInApp|GSA\//.test(ua);

  var installBtns = Array.prototype.slice.call(document.querySelectorAll('.install-trigger'));
  function showButtons(show) { installBtns.forEach(function (b) { b.hidden = !show; }); }
  function onInstallClick(fn) { installBtns.forEach(function (b) { b.addEventListener('click', fn); }); }
  var installCard = document.getElementById('install-card');
  var installText = document.getElementById('install-text');
  var sheet = document.getElementById('install-sheet');
  var offlineStatus = document.getElementById('offline-status');
  var deferredPrompt = null;

  function dismissed() {
    try { return localStorage.getItem(DISMISS_KEY) === '1'; } catch (_) { return false; }
  }
  function remember() {
    try { localStorage.setItem(DISMISS_KEY, '1'); } catch (_) {}
  }
  function openSheet() { sheet.hidden = false; requestAnimationFrame(function () { sheet.classList.add('open'); }); }
  function closeSheet() {
    sheet.classList.remove('open');
    setTimeout(function () { sheet.hidden = true; }, 250);
    remember();
  }

  // Offline support
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').then(function () {
        return navigator.serviceWorker.ready;
      }).then(function () {
        if (offlineStatus) offlineStatus.hidden = false;
      }).catch(function () {});
    });
  }

  if (isStandalone) {
    // Already installed: no install prompts needed.
    installCard.querySelector('h3').textContent = 'Installed and ready offline.';
    installText.textContent = 'All ten tests are saved on this device, so you can practise without a connection.';
    return;
  }

  if (isIOS) {
    showButtons(true);
    if (isInAppBrowser) {
      installText.textContent = 'To install, open this page in Safari first, then tap Share → Add to Home Screen.';
      document.getElementById('sheet-steps').innerHTML =
        '<li>Open the browser menu and choose <b>Open in Safari</b>.</li>' +
        '<li>In Safari, tap <b>Share</b> and then <b>Add to Home Screen</b>.</li>';
    } else {
      installText.textContent = 'Add AKHSS to your Home Screen. It opens like an app and works offline.';
    }
    onInstallClick(openSheet);
    // Show the guide automatically once on iPhone/iPad.
    if (!dismissed()) setTimeout(openSheet, 1500);
  } else {
    // Chrome, Edge, Samsung Internet (Android & desktop) offer a real install prompt.
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferredPrompt = e;
      showButtons(true);
      installText.textContent = 'Install AKHSS as an app. It opens in its own window and works offline.';
    });
    onInstallClick(function () {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      deferredPrompt.userChoice.finally(function () {
        deferredPrompt = null;
        showButtons(false);
      });
    });
    window.addEventListener('appinstalled', function () {
      showButtons(false);
      installCard.querySelector('h3').textContent = 'Installed!';
      installText.textContent = 'Open AKHSS from your Home Screen or app list. It works offline.';
    });
  }

  sheet.addEventListener('click', function (e) {
    if (e.target === sheet || e.target.closest('[data-close]')) closeSheet();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !sheet.hidden) closeSheet();
  });
})();
