(function () {
  function track(name) { try { if (window.gtag) gtag('event', name); } catch (e) {} }
  var KINDS = { channel: '채널 간판', acrylic: '아크릴 간판', flex: '플렉스 간판', blade: '돌출 간판', aframe: '입간판', film: '유리 썬팅', indoor: '실내 사인물' };
  var state = { kind: 'channel', slide: 0, region: '서울' };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // 사진 폴더: assets/images/<종류>/1.jpg, 2.jpg … 를 찾아 번호가 큰 것부터 보여줍니다.
  // 새 사진은 지금 있는 가장 큰 번호 다음 번호로 올리면 자동으로 맨 앞에 나옵니다.
  var IMG = 'assets/images/', lists = {};
  function exists(url) {
    return fetch(url, { method: 'HEAD' }).then(function (r) { return r.ok; }, function () { return false; });
  }
  function listFolder(folder) {
    if (lists[folder]) return lists[folder];
    var found = [];
    function batch(start) {
      var nums = [0, 1, 2, 3, 4, 5].map(function (i) { return start + i; });
      return Promise.all(nums.map(function (n) { return exists(IMG + folder + '/' + n + '.jpg'); })).then(function (ok) {
        var any = false;
        ok.forEach(function (v, i) { if (v) { found.push(nums[i]); any = true; } });
        return any ? batch(start + 6) : found.sort(function (a, b) { return b - a; });
      });
    }
    return (lists[folder] = batch(1));
  }
  // 슬라이드 칸만 먼저 만들고, 사진은 보이는 장과 그 앞뒤 장만 불러옵니다.
  function fill(track, folder, nums, alt, withBg) {
    track.innerHTML = '';
    nums.forEach(function (n) {
      var d = document.createElement('div'); d.className = 'slide';
      var src = IMG + folder + '/' + n + '.jpg';
      d.innerHTML = (withBg ? '<img class="bg" alt="" aria-hidden="true" draggable="false">' : '') +
        '<img class="fg" alt="' + alt + ' ' + n + '" draggable="false">';
      $$('img', d).forEach(function (im) { im.setAttribute('data-src', src); });
      track.appendChild(d);
    });
  }
  // 슬라이드가 화면 가까이 오기 전에는 사진을 하나도 받지 않습니다.
  var nearIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var c = e.target; c.setAttribute('data-near', '1'); nearIO.unobserve(c);
      $$('.track', c).forEach(function (t) { if (t.hasAttribute('data-wait')) { var w = +t.getAttribute('data-wait'); t.removeAttribute('data-wait'); loadAround(t, w); } });
    });
  }, { rootMargin: '300px 0px' }) : null;
  if (nearIO) $$('[aria-roledescription="carousel"]').forEach(function (c) { nearIO.observe(c); });
  function loadAround(track, i) {
    var car = track.closest('[aria-roledescription="carousel"]');
    if (nearIO && car && !car.hasAttribute('data-near')) { track.setAttribute('data-wait', i); return; }
    var slides = $$('.slide', track), n = slides.length;
    [i, i + 1, i - 1].forEach(function (j) {
      var sl = slides[(j + n) % n]; if (!sl) return;
      $$('img[data-src]', sl).forEach(function (im) {
        im.onload = function () { im.classList.add('on'); };
        im.decoding = 'async'; im.src = im.getAttribute('data-src'); im.removeAttribute('data-src');
      });
    });
  }

  // 간판 종류별 시공 사례 슬라이드
  function slidesOf(kind) { return $$('.kind-slides[data-kind="' + kind + '"] .slide'); }
  function renderSlider() {
    var n = slidesOf(state.kind).length;
    $$('.kind-slides').forEach(function (el) {
      var on = el.getAttribute('data-kind') === state.kind;
      el.hidden = !on;
      var t = $('.track', el);
      if (t) t.style.transform = 'translateX(-' + (on ? state.slide * 100 : 0) + '%)';
      if (on && t && n) loadAround(t, state.slide);
    });
    if ($('#kind-label')) $('#kind-label').textContent = KINDS[state.kind];
    $('#slide-no').textContent = n ? state.slide + 1 : 0;
    $('#slide-total').textContent = n;
  }
  function showKind(kind) {
    state.kind = kind; state.slide = 0;
    $$('.pill[data-kind]').forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-kind') === kind ? 'true' : 'false'); });
    var box = $('.kind-slides[data-kind="' + kind + '"]');
    if (box.getAttribute('data-filled')) { renderSlider(); return; }
    renderSlider();
    listFolder(kind).then(function (nums) {
      fill($('.track', box), kind, nums, KINDS[kind] + ' 시공 사례', true);
      box.setAttribute('data-filled', '1');
      if (state.kind === kind) renderSlider();
    });
  }
  $$('.pill[data-kind]').forEach(function (b) {
    b.addEventListener('click', function () { showKind(b.getAttribute('data-kind')); });
    // 사진이 한 장이라도 있는 종류만 버튼을 보여줍니다.
    listFolder(b.getAttribute('data-kind')).then(function (nums) { b.hidden = !nums.length; });
  });
  function go(i) { var n = slidesOf(state.kind).length || 1; state.slide = (i + n) % n; renderSlider(); }
  $('#slide-prev').addEventListener('click', function () { go(state.slide - 1); });
  $('#slide-next').addEventListener('click', function () { go(state.slide + 1); });

  // 견적 요청: 구글 앱스 스크립트로 보내면 사장님 Gmail이 signhero@naver.com으로 메일을 보냅니다.
  // 앱스 스크립트를 웹 앱으로 배포한 뒤 나온 주소를 아래 따옴표 안에 넣으세요. (apps-script/README.md 참고)
    var SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxRLFpKCu4lwUhEPsYpTc0YIF8HbtedVtlT3rBqlQ5BGB0iAlqCyXRKw9IR3GkrDgx8/exec'; // 정식 견적 접수 주소

  var form = $('#quote-form'), err = $('#quote-error'), btn = $('#quote-submit'), openedAt = Date.now();
  function showError(t) { err.textContent = t; err.hidden = false; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements;
    var name = f.namedItem('name').value.trim(), tel = f.namedItem('tel').value.trim();
    if (!name || !tel) { showError('성함과 연락처를 적어주세요.'); return; }
    if (!/^(01[016789]\d{7,8}|0\d{8,10})$/.test(tel.replace(/[^0-9]/g, ''))) { showError('연락처를 다시 확인해 주세요. 예: 010-1234-5678'); return; }
    if (!SCRIPT_URL) { showError('지금은 온라인 접수를 준비 중입니다. 010-3886-0990으로 전화나 문자 주세요.'); return; }
    err.hidden = true; btn.disabled = true; btn.textContent = '보내는 중…';
    var body = new URLSearchParams({
      name: name, shop: f.namedItem('shop').value.trim(), tel: tel,
      message: f.namedItem('message').value.trim(), website: f.namedItem('hp_k7').value,
      page: location.href, t: String(Date.now() - openedAt)
    });
    fetch(SCRIPT_URL, { method: 'POST', mode: 'no-cors', body: body })
      .then(function () {
        $('#sent-line').textContent = name + '님, 견적 요청을 잘 받았습니다.';
        track('quote_submit');
        form.reset(); $('#quote-form-wrap').hidden = true; $('#quote-done').hidden = false;
      })
      .catch(function () { showError('전송에 실패했습니다. 010-3886-0990으로 전화나 문자 주세요.'); })
      .then(function () { btn.disabled = false; btn.textContent = '견적 요청 보내기'; });
  });
  $('#quote-reset').addEventListener('click', function () { $('#quote-form-wrap').hidden = false; $('#quote-done').hidden = true; });

  // 사장님 작업 사진 슬라이드
  var about = 0, aboutN = 1, aboutLast = Date.now();
  listFolder('about').then(function (nums) {
    var t = $('#about .track');
    fill(t, 'about', nums, '박현우 대표 작업 사진', false);
    aboutN = nums.length || 1;
    $('#about-total').textContent = nums.length;
    aboutGo(0);
  });
  function aboutGo(i) {
    about = (i + aboutN) % aboutN;
    var t = $('#about .track'); if (t) { t.style.transform = 'translateX(-' + about * 100 + '%)'; if ($('.slide', t)) loadAround(t, about); }
    $('#about-no').textContent = about + 1;
    aboutLast = Date.now();
  }
  $('#about-prev').addEventListener('click', function () { aboutGo(about - 1); });
  $('#about-next').addEventListener('click', function () { aboutGo(about + 1); });

  // 사진을 마우스나 손가락으로 끌어서 넘기기 (끄는 동안 사진이 따라 움직입니다)
  function draggable(el, getTrack, getIndex, onPrev, onNext) {
    var x0 = null, y0 = 0, dx = 0, track = null, horizontal = null;
    el.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || e.target.closest('button')) return;
      x0 = e.clientX; y0 = e.clientY; dx = 0; horizontal = null; track = getTrack();
    });
    el.addEventListener('pointermove', function (e) {
      if (x0 === null || !track) return;
      dx = e.clientX - x0;
      if (horizontal === null && (Math.abs(dx) > 6 || Math.abs(e.clientY - y0) > 6)) {
        horizontal = Math.abs(dx) > Math.abs(e.clientY - y0);
        if (horizontal) { el.setPointerCapture(e.pointerId); track.style.transition = 'none'; }
      }
      if (horizontal) track.style.transform = 'translateX(calc(-' + getIndex() * 100 + '% + ' + dx + 'px))';
    });
    function end() {
      if (x0 === null) return;
      x0 = null;
      if (!track || !horizontal) return;
      track.style.transition = '';
      var w = el.clientWidth || 1;
      if (dx < -Math.min(60, w * 0.15)) onNext();
      else if (dx > Math.min(60, w * 0.15)) onPrev();
      else track.style.transform = 'translateX(-' + getIndex() * 100 + '%)';
    }
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }
  draggable($('#about [aria-roledescription="carousel"]'), function () { return $('#about .track'); }, function () { return about; },
    function () { aboutGo(about - 1); }, function () { aboutGo(about + 1); });
  draggable($('#quote [aria-roledescription="carousel"]'), function () { return $('.kind-slides:not([hidden]) .track'); }, function () { return state.slide; },
    function () { go(state.slide - 1); }, function () { go(state.slide + 1); });

  // 3초마다 자동으로 넘기기.
  // 멈추는 경우: 마우스를 사진 위에 올렸을 때, 손가락으로 끄는 동안, 키보드로 버튼을 고르고 있을 때, 화면 밖이거나 다른 탭일 때.
  // 손가락으로 만지거나 버튼을 누른 뒤에는 3초 쉬고 다시 넘어갑니다.
  // 휴대폰·PC의 '동작 줄이기' 설정이 켜져 있어도 똑같이 옆으로 미끄러지며 넘어갑니다.
  (function () {
    var box = $('#about [aria-roledescription="carousel"]'), hover = false, drag = false, kbd = false, inView = false;
    box.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hover = true; });
    box.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { hover = false; aboutLast = Date.now(); } });
    box.addEventListener('pointerdown', function () { drag = true; });
    function release() { drag = false; aboutLast = Date.now(); }
    box.addEventListener('pointerup', release);
    box.addEventListener('pointercancel', release);
    box.addEventListener('focusin', function (e) { kbd = !!(e.target.matches && e.target.matches(':focus-visible')); });
    box.addEventListener('focusout', function () { kbd = false; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { var v = es[0].isIntersecting; if (v && !inView) aboutLast = Date.now(); inView = v; }, { threshold: 0.4 }).observe(box);
    } else { inView = true; }
    setInterval(function () {
      if (hover || drag || kbd || !inView || document.hidden) return;
      if (Date.now() - aboutLast < 3000) return;
      aboutGo(about + 1);
      var pl = $('.spill', box); if (pl && pl.classList.contains('fade')) refade(pl);
    }, 250);
  })();

  // 사진: assets/images/ 에 정해진 이름(예: about-1.jpg)으로 올리면 자동으로 들어갑니다.
  // 화면에 보이기 직전에만 불러오므로 사진이 많아도 첫 화면이 느려지지 않습니다.
  function loadPhoto(ph) {
    if (ph.getAttribute('data-loaded')) return;
    ph.setAttribute('data-loaded', '1');
    var img = new Image();
    img.decoding = 'async';
    img.alt = ph.textContent.trim();
    img.onload = function () { ph.textContent = ''; ph.appendChild(img); };
    img.src = ph.getAttribute('data-src');
  }
  var phs = $$('.ph[data-src]');
  if ('IntersectionObserver' in window) {
    var pio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { loadPhoto(e.target); pio.unobserve(e.target); } });
    }, { rootMargin: '400px 400px' });
    phs.forEach(function (ph) { pio.observe(ph); });
  } else { phs.forEach(loadPhoto); }

  // 넘김 버튼: 처음엔 또렷하게 보이다가 배경만 서서히 투명해집니다. 넘길 때마다 다시 보였다가 흐려집니다.
  function refade(pill) { pill.classList.remove('fade'); void pill.offsetWidth; pill.classList.add('fade'); }
  var pills = $$('.spill');
  if ('IntersectionObserver' in window) {
    var fio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { refade(e.target); fio.unobserve(e.target); } });
    }, { threshold: 1 });
    pills.forEach(function (pl) { fio.observe(pl); });
  } else { pills.forEach(refade); }
  $$('[aria-roledescription="carousel"]').forEach(function (c) {
    var pl = $('.spill', c);
    if (pl) c.addEventListener('pointerup', function () { if (pl.classList.contains('fade')) refade(pl); });
  });

  // 메뉴: 지금 보고 있는 섹션 표시
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        $$('.nl').forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('data-spy') === e.target.id ? 'location' : 'false'); });
      });
    }, { rootMargin: '-80px 0px -65% 0px' });
    ['about', 'process', 'reviews', 'quote', 'area'].forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }
  // 휴대폰: 긴 후기는 7줄까지만 보이고 "더 보기"로 펼칩니다.
  var narrow = window.matchMedia('(max-width: 767px)');
  $$('.rv > figure').forEach(function (f) {
    var q = $('blockquote', f); if (!q) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'rvmore'; b.textContent = '더 보기'; b.setAttribute('aria-expanded', 'false');
    b.addEventListener('click', function () {
      var open = f.classList.toggle('open');
      b.textContent = open ? '접기' : '더 보기'; b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    q.insertAdjacentElement('afterend', b);
    function check() { b.hidden = !narrow.matches || (!f.classList.contains('open') && q.scrollHeight <= q.clientHeight + 2); }
    check(); window.addEventListener('resize', check);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(check);
  });

  // 휴대폰 아래 고정 버튼: 견적 폼이나 맨 아래 연락처가 보일 때는 숨깁니다.
  var bar = $('.mbar');
  if (bar && 'IntersectionObserver' in window) {
    var seen = {};
    var bio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { seen[e.target.tagName + (e.target.id || '')] = e.isIntersecting; });
      var hide = Object.keys(seen).some(function (k) { return seen[k]; });
      bar.classList.toggle('away', hide);
    }, { rootMargin: '0px 0px -30% 0px' });
    var form = $('#quote form') || $('#quote'); if (form) bio.observe(form);
    var ft = $('footer'); if (ft) bio.observe(ft);
  }
  // 방문자 통계: 견적 보내기, 전화, 카카오톡 버튼을 누른 횟수를 따로 셉니다.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var h = a.getAttribute('href');
    if (h.indexOf('tel:') === 0) track('call_click');
    else if (h.indexOf('open.kakao.com') > -1) track('kakao_click');
  });
  showKind('channel');
})();
