(function () {
  'use strict';

  var root = document.documentElement;
  var key = 'mcfort-ps4-host-v1';
  var frame = null;
  var running = false;
  var finished = false;
  var launched = false;
  var messageType = '';
  var lastMessage = '';
  var wobkotPhase = '';
  var payloadRan = false;
  var wobkotObserver = null;
  var cache = window.applicationCache;
  var ua = navigator.userAgent || '';
  var match = ua.match(/PlayStation 4[ \/]([\d.]+)/i);
  var firmware = match ? match[1] : null;
  var version = firmware ? parseFloat(firmware) : NaN;
  var defaults = { theme: 'dark', glow: 'gold', name: 'PS4', credit: 'MCFORT9669 · PS4 WEBKIT', creditMode: 'show', counts: [0, 0, 0], pending: false };
  var prefs = defaults;
  var i;

  function by(id) { return document.getElementById(id); }
  function label(id, value) { by(id).textContent = value; }
  function save() { try { localStorage.setItem(key, JSON.stringify(prefs)); } catch (e) {} }
  try {
    var loaded = JSON.parse(localStorage.getItem(key) || 'null');
    if (loaded && loaded.counts && loaded.counts.length === 3) {
      for (i = 0; i < 3; i++) loaded.counts[i] = Math.max(0, parseInt(loaded.counts[i], 10) || 0);
      prefs = loaded;
    }
  } catch (e) {}

  // A page reload or a browser crash cannot be counted as success.
  if (prefs.pending) { prefs.pending = false; prefs.counts[2]++; save(); }

  function appearance() {
    root.setAttribute('data-theme', prefs.theme || 'dark');
    root.setAttribute('data-glow', prefs.glow || 'gold');
    label('consoleLabel', (prefs.name || '').replace(/^\s+|\s+$/g, '') || 'PS4');
    label('footerCredit', prefs.credit || '');
    by('footerCredit').hidden = prefs.creditMode === 'hide';
  }
  function renderStats() {
    var c = prefs.counts, total = c[0] + c[1];
    label('successCount', c[0]); label('failureCount', c[1]); label('interruptedCount', c[2]);
    label('successRate', total ? Math.round(c[0] * 100 / total) + '%' : '—');
    label('rateDetail', total ? 'Успешных: ' + c[0] + ' из ' + total : 'Нет завершённых попыток');
  }
  function setStep(n, state) {
    var li = by('step' + n);
    li.className = state;
    li.getElementsByTagName('em')[0].textContent = state === 'done' ? 'Готово' : state === 'active' ? 'Выполняется' : state === 'failed' ? 'Ошибка' : 'Ожидание';
  }
  function status(title, detail) { label('statusTitle', title); label('statusDescription', detail); }
  function log(message, cls) {
    if (!message) return;
    var temp = document.createElement('div');
    // A verbose exploit log must not grow the visible host's DOM without bound.
    temp.innerHTML = String(message).slice(-1400).replace(/<br\s*\/?\s*>/gi, '\n').replace(/<\/p>/gi, '\n');
    var plain = (temp.textContent || temp.innerText || '').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
    if (!plain || plain === lastMessage) return;
    lastMessage = plain;
    var box = by('log');
    if (!box.getAttribute('data-started')) { box.textContent = ''; box.setAttribute('data-started', '1'); }
    var line = document.createElement('div');
    line.className = cls === 'error' || cls === 'bad' ? 'bad' : cls === 'success' || cls === 'ok' ? 'good' : cls === 'warn' ? 'warn' : '';
    line.textContent = new Date().toLocaleTimeString('ru-RU') + ' · ' + plain;
    box.appendChild(line);
    while (box.children.length > 24) box.removeChild(box.firstChild);
    label('logCount', box.children.length); label('journalCount', box.children.length);
    label('logRange', 'Показаны последние сообщения (до 24)');
    box.scrollTop = box.scrollHeight;
  }
  function end(success, detail, title) {
    if (!running || finished) return;
    finished = true; running = false;
    prefs.pending = false;
    prefs.counts[success ? 0 : 1]++;
    save(); renderStats();
    setStep(4, success ? 'done' : 'failed'); setStep(5, success ? 'done' : 'failed');
    status(title || (success ? 'GoldHEN загружен' : 'Запуск не удался'), detail);
    log(detail, success ? 'success' : 'error');
    by('start').disabled = true;
    label('notice', success ? 'Проверьте GoldHEN на консоли.' : 'Перезагрузите PS4 перед новой попыткой.');
    // The exploit frame stays alive: removing it may interrupt its payload.
  }
  function route() {
    if (!firmware) return null;
    if (version >= 5.05 && version <= 5.07) return { path: 'ran/doublefree/index.html', type: 'statusG2' };
    if (version >= 6.00 && version < 6.72) return { path: 'ran/psfree/index.html', type: 'statusPSFree' };
    if (version === 6.72) return { path: 'ran/badhoist/index.html', type: 'status672' };
    if (version >= 7.00 && version < 9.00) return { path: 'ran/psfree/index.html', type: 'statusPSFree' };
    if (version >= 9.00 && version <= 14.02) return { path: 'ran/wobkot/index.html', type: 'statusWobkot' };
    return null;
  }
  function launch() {
    if (launched) return;
    var target = route();
    if (!target) {
      status('Запуск недоступен', firmware ? 'Для прошивки ' + firmware + ' в исходном хосте нет маршрута.' : 'Откройте эту страницу в браузере PS4.');
      log(firmware ? 'Нет маршрута для FW ' + firmware : 'Ожидание PS4', 'warn');
      return;
    }
    launched = true; running = true;
    prefs.pending = true; save();
    messageType = target.type;
    setStep(3, 'active');
    status('Запуск GoldHEN · FW ' + firmware, 'Выполняется цепочка исходного хоста. Не закрывайте страницу.');
    log('Запуск цепочки ' + target.path + ' для FW ' + firmware);
    by('start').disabled = true;
    label('notice', 'Ожидание результата от загрузчика…');

    frame = document.createElement('iframe');
    frame.style.cssText = 'position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;opacity:0;pointer-events:none';
    frame.setAttribute('aria-hidden', 'true');
    frame.onload = function () {
      installSuccess(frame.contentWindow);
      if (messageType === 'statusWobkot') watchWobkot(frame.contentWindow);
    };
    frame.onerror = function () { end(false, 'Не удалось загрузить цепочку. Проверьте адрес файлов хоста.'); };
    frame.src = 'ps4freeforall-main/' + target.path;
    document.body.appendChild(frame);
  }
  function installSuccess(win) {
    try {
      win.jailbreakSuccess = function () {
        // This callback is a chain signal; only a confirmed GoldHEN log is success.
        log('Цепочка сообщила о завершении; проверка загрузки GoldHEN…');
      };
    } catch (e) {}
  }
  function wobkotLine(line) {
    if (finished) return;
    line = String(line || '').replace(/^\s+|\s+$/g, '');
    if (!line) return;
    if (/\[[-]\]/.test(line)) {
      log(line, 'error');
      if (/Failed to load script|Error:|Unsupported|exploit is not supported/i.test(line)) {
        end(false, 'Цепочка завершилась ошибкой: ' + line.slice(0, 135));
      }
      return;
    }
    if (/===USERLAND===/.test(line)) wobkotPhase = 'userland';
    else if (/===AFTERGLOW===/.test(line)) wobkotPhase = 'afterglow';
    else if (/===KERNEL===/.test(line)) {
      wobkotPhase = 'kernel';
      setStep(3, 'done'); setStep(4, 'active');
      status('Этап ядра · FW ' + firmware, 'Ожидание завершения загрузки или проверки активного взлома.');
    }
    if (/bin returned/i.test(line)) payloadRan = true;
    if (/===|Achieved jailbreak|Initiate jailbreak|bin returned|Created bin thread|Jailbroken/i.test(line)) log(line);
    if (/===END===/.test(line) && wobkotPhase === 'kernel') {
      if (payloadRan) end(true, 'Исходная цепочка завершила выполнение GoldHEN.', 'GoldHEN: запуск завершён');
      else end(true, 'Цепочка определила активный взлом и пропустила повторную загрузку.', 'GoldHEN уже активен');
    }
  }
  function watchWobkot(win) {
    try {
      var out = win.document.getElementById('console');
      if (!out || !window.MutationObserver) return;
      // Read lines already printed before iframe.onload, then follow new appends.
      var lines = (out.textContent || '').split('\n');
      for (var j = 0; j < lines.length; j++) wobkotLine(lines[j]);
      if (finished) return;
      wobkotObserver = new MutationObserver(function (changes) {
        for (var k = 0; k < changes.length; k++) {
          var added = changes[k].addedNodes;
          for (var n = 0; n < added.length; n++) {
            var fresh = (added[n].textContent || '').split('\n');
            for (var t = 0; t < fresh.length; t++) wobkotLine(fresh[t]);
          }
        }
        if (finished && wobkotObserver) { wobkotObserver.disconnect(); wobkotObserver = null; }
      });
      wobkotObserver.observe(out, { childList: true });
    } catch (e) { log('Не удалось подключить журнал цепочки: ' + e, 'warn'); }
  }
  window.addEventListener('message', function (event) {
    if (!running || !event.data) return;
    if (event.origin !== window.location.origin) return;
    var data = event.data;
    if (data.type === '__slopkit_frame__') { installSuccess(event.source); return; }
    if (data.type !== messageType) return;
    var msg = String(data.msg || '');
    log(msg, data.cls);
    if (/GoldHEN(?:\s+v[\w.]+)?\s+(?:is\s+)?(?:Already\s+)?Loaded|GoldHEN installed|Already [Jj]ailbroken/i.test(msg)) {
      end(true, 'GoldHEN: загрузка подтверждена сообщением исходной цепочки.');
    } else if (data.final === 'err' || /Please restart console and try again|Failed to load GoldHEN|DieError:|Unsupported console|exploit is WIP/i.test(msg)) {
      end(false, 'Исходная цепочка сообщила об ошибке: ' + (msg.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').slice(0, 150) || 'перезагрузите PS4'));
    } else if (data.final && messageType !== 'statusWobkot') {
      setStep(3, 'done'); setStep(4, 'active');
      status('Цепочка завершена', 'Ожидание подтверждения загрузки GoldHEN на PS4.');
    }
  });

  function ready() { setStep(2, 'done'); launch(); }
  function initCache() {
    if (!route()) { launch(); return; }
    if (!cache) {
      setStep(2, 'done');
      log('AppCache недоступен; запуск без офлайн-кэша.', 'warn');
      launch();
      return;
    }
    if (cache.status === cache.IDLE || cache.status === cache.OBSOLETE) { ready(); return; }
    setStep(2, 'active');
    status('Подготовка офлайн-кэша', 'Дождитесь завершения загрузки файлов хоста.');
    log('Загрузка файлов для офлайн-работы.');
    cache.addEventListener('progress', function (e) {
      if (e.lengthComputable && e.total) label('notice', 'Загрузка кэша: ' + Math.round(e.loaded * 100 / e.total) + '%');
    });
    cache.addEventListener('cached', function () {
      setStep(2, 'done');
      status('Кэш готов', 'Перезагрузите страницу на PS4 для запуска GoldHEN.');
      log('Кэш установлен. Перезагрузите страницу.', 'success');
      label('notice', 'Перезапуск страницы для освобождения памяти…');
      setTimeout(function () { window.location.reload(); }, 800);
    });
    cache.addEventListener('noupdate', ready);
    cache.addEventListener('updateready', function () {
      try { cache.swapCache(); } catch (e) {}
      ready();
    });
    cache.addEventListener('error', function () {
      if (cache.status === cache.IDLE || cache.status === cache.OBSOLETE) ready();
      else if (!launched) {
        setStep(2, 'failed');
        status('Ошибка кэша', 'Проверьте соединение или очистите данные сайта на PS4.');
        log('Не удалось подготовить офлайн-кэш.', 'error');
        label('notice', 'Нужна повторная загрузка страницы после проверки сети.');
      }
    });
  }

  var fields = { theme: 'themeChoice', glow: 'glowChoice', name: 'consoleInput', credit: 'creditInput', creditMode: 'creditChoice' };
  for (var prop in fields) {
    if (fields.hasOwnProperty(prop)) (function (p) {
      var field = by(fields[p]);
      field.value = prefs[p] || defaults[p];
      var change = function () { prefs[p] = field.value; appearance(); save(); };
      field.onchange = change;
      if (field.tagName === 'INPUT') field.oninput = change;
    })(prop);
  }
  var returnFocus = null;
  function open(kind, button) {
    returnFocus = button; by('extras').hidden = false;
    by('settingsView').hidden = kind !== 'settings';
    by('guidesView').hidden = kind !== 'help';
    label('extrasTitle', kind === 'settings' ? 'Настройки' : 'Справка');
    by('extrasClose').focus();
  }
  function close() { by('extras').hidden = true; if (returnFocus) returnFocus.focus(); }
  by('settingsOpen').onclick = function () { open('settings', this); };
  by('guidesOpen').onclick = function () { open('help', this); };
  by('extrasClose').onclick = close;
  by('extras').onclick = function (e) { if (e.target === this) close(); };
  document.addEventListener('keydown', function (e) {
    if (by('extras').hidden) return;
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;
    var controls = by('settingsView').hidden ? [by('extrasClose')] : [by('extrasClose'), by('themeChoice'), by('glowChoice'), by('consoleInput'), by('creditInput'), by('creditChoice')];
    var pos = controls.indexOf(document.activeElement);
    if ((e.shiftKey && pos <= 0) || (!e.shiftKey && pos === controls.length - 1)) {
      e.preventDefault(); controls[e.shiftKey ? controls.length - 1 : 0].focus();
    }
  });
  by('start').onclick = launch;
  by('reset').onclick = function () {
    if (running) return;
    prefs.counts = [0, 0, 0]; prefs.pending = false;
    save(); renderStats(); label('notice', 'Статистика сброшена.');
  };

  appearance(); renderStats();
  label('firmwareLabel', firmware ? 'FW ' + firmware : 'FW —');
  if (firmware) { setStep(1, 'done'); initCache(); }
  else { setStep(1, 'failed'); launch(); }
})();
