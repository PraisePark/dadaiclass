(function () {
  'use strict';
  var Q = window.QUESTIONS, T = window.TYPES, ORDER = window.TYPE_ORDER;
  var $ = function (id) { return document.getElementById(id); };
  var answers = [];   // 문항별 고른 보기 번호
  var idx = 0;

  // 유형별 최대 점수(보기 수가 달라도 공평하게 비교하려고)
  var maxScore = {};
  ORDER.forEach(function (k) { maxScore[k] = 0; });
  Q.forEach(function (q) {
    var best = {};
    q.a.forEach(function (a) { a[1].split('').forEach(function (k) { best[k] = 1; }); });
    Object.keys(best).forEach(function (k) { maxScore[k] += 1; });
  });

  function show(id) {
    ['s-intro', 's-quiz', 's-result'].forEach(function (s) { $(s).hidden = s !== id; });
    window.scrollTo(0, 0);
  }

  function toast(msg) {
    var t = $('toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toast.h); toast.h = setTimeout(function () { t.hidden = true; }, 2200);
  }

  // 시작 화면의 유형 칩
  $('type-chips').innerHTML = ORDER.map(function (k) {
    return '<li>' + T[k].emoji + ' ' + T[k].name + '</li>';
  }).join('');

  function renderQ() {
    var q = Q[idx];
    $('qno').textContent = idx + 1;
    $('qtotal').textContent = Q.length;
    $('bar').style.width = (idx / Q.length * 100) + '%';
    $('qtext').textContent = q.q;
    var box = $('answers'); box.innerHTML = '';
    q.a.forEach(function (a, i) {
      var b = document.createElement('button');
      b.className = 'ans' + (answers[idx] === i ? ' on' : '');
      b.textContent = a[0];
      b.addEventListener('click', function () { pick(i, b); });
      box.appendChild(b);
    });
    $('back').hidden = idx === 0;
    var first = box.querySelector('.ans'); if (first && idx > 0) first.focus({ preventScroll: true });
  }

  var busy = false;
  function pick(i, el) {
    if (busy) return; busy = true;
    answers[idx] = i;
    el.classList.add('on');
    setTimeout(function () {
      busy = false;
      if (idx < Q.length - 1) { idx++; renderQ(); }
      else { finish(); }
    }, 220);
  }

  function scores(ans) {
    var s = {}; ORDER.forEach(function (k) { s[k] = 0; });
    ans.forEach(function (ai, qi) {
      if (ai == null) return;
      Q[qi].a[ai][1].split('').forEach(function (k) { s[k] += 1; });
    });
    var pct = {};
    ORDER.forEach(function (k) { pct[k] = maxScore[k] ? s[k] / maxScore[k] : 0; });
    // 동점이면 마지막 문항(동물)에 고른 유형, 그다음 ORDER 순
    var last = ans[Q.length - 1] != null ? Q[Q.length - 1].a[ans[Q.length - 1]][1] : '';
    var ranked = ORDER.slice().sort(function (a, b) {
      if (pct[b] !== pct[a]) return pct[b] - pct[a];
      return (last.indexOf(b) >= 0) - (last.indexOf(a) >= 0);
    });
    return { pct: pct, ranked: ranked };
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function renderResult(key, sc) {
    var t = T[key];
    $('r-card').style.background = t.color;
    $('r-emoji').textContent = t.emoji;
    $('r-name').textContent = t.name;
    $('r-tag').textContent = t.tagline;
    $('r-desc').textContent = t.desc;
    $('r-str').innerHTML = t.strengths.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');
    $('r-pos').textContent = t.positions;
    $('r-prac').innerHTML = t.practice.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');
    $('r-tip').textContent = t.tip;
    var p = T[t.partner];
    $('r-partner').textContent = '찰떡 짝꿍: ' + p.emoji + ' ' + p.name + '. 함께 캐치볼하면 서로의 장점이 더 잘 보여요.';

    if (sc) {
      $('r-meter').hidden = false;
      $('r-meter').innerHTML = sc.ranked.map(function (k) {
        var v = Math.round(sc.pct[k] * 100);
        return '<div><span>' + T[k].emoji + ' ' + esc(T[k].name.replace('형', '')) + '</span><i><b style="width:' + v + '%"></b></i><span>' + v + '</span></div>';
      }).join('');
      var k2 = sc.ranked[1], t2 = T[k2];
      $('r-second').hidden = false;
      $('r-second').innerHTML = '<h3>두 번째 기프트: ' + t2.emoji + ' ' + esc(t2.name) + '</h3><p>' + esc(t2.tagline) + '. ' + esc(t2.strengths.join(', ')) + '도 함께 가지고 있어요.</p>';
    } else {
      // 공유 링크로 들어온 경우: 점수 없이 유형 설명만
      $('r-meter').hidden = true;
      $('r-second').hidden = false;
      $('r-second').innerHTML = '<h3>친구가 공유한 결과예요</h3><p>나의 기프트도 궁금하다면 아래 <b>다시 하기</b>를 눌러 직접 해 보세요.</p>';
    }
    show('s-result');
  }

  function finish() {
    $('bar').style.width = '100%';
    var sc = scores(answers);
    var key = sc.ranked[0];
    history.replaceState(null, '', '?r=' + T[key].id);
    renderResult(key, sc);
  }

  function keyById(id) {
    for (var i = 0; i < ORDER.length; i++) if (T[ORDER[i]].id === id) return ORDER[i];
    return null;
  }

  $('start').addEventListener('click', function () { answers = []; idx = 0; show('s-quiz'); renderQ(); });
  $('back').addEventListener('click', function () { if (idx > 0) { idx--; renderQ(); } });
  $('again').addEventListener('click', function () {
    history.replaceState(null, '', location.pathname);
    answers = []; idx = 0; show('s-quiz'); renderQ();
  });

  $('share').addEventListener('click', function () {
    var key = keyById(new URLSearchParams(location.search).get('r'));
    var t = key ? T[key] : null;
    var url = location.origin + location.pathname + (t ? '?r=' + t.id : '');
    var text = t ? '나의 야구 기프트는 ' + t.emoji + ' ' + t.name + '! 너의 기프트는 뭐야?' : '내 야구 기프트는?';
    if (navigator.share) {
      navigator.share({ title: '내 야구 기프트는?', text: text, url: url }).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text + ' ' + url).then(function () { toast('링크를 복사했어요'); }, function () { toast(url); });
    } else { toast(url); }
  });

  // 모든 유형 보기
  $('all-types').innerHTML = ORDER.map(function (k) {
    var t = T[k];
    return '<div class="t"><b>' + t.emoji + ' ' + esc(t.name) + '</b><p>' + esc(t.tagline) + ' · ' + esc(t.positions) + '</p></div>';
  }).join('');

  // 홈 화면에 추가 (안드로이드 크롬)
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; $('install').hidden = false; });
  $('install').addEventListener('click', function () {
    if (!deferred) return;
    deferred.prompt();
    deferred.userChoice.finally(function () { deferred = null; $('install').hidden = true; });
  });

  // 공유 링크(?r=ace)로 들어오면 그 결과를 바로 보여 줘요
  var shared = keyById(new URLSearchParams(location.search).get('r'));
  if (shared) renderResult(shared, null); else show('s-intro');

  // 오프라인에서도 열리도록 (이 폴더 안에서만 동작)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js', { scope: './' }).catch(function () {}); });
  }
})();
