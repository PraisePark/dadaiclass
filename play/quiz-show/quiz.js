/*
  다함께 퀴즈왕
  - 사회자 화면(TV, 컴퓨터) 한 대가 문제와 점수를 모두 들고 있어요. 서버에 저장하는 것은 없어요.
  - 휴대폰은 PeerJS(WebRTC)로 사회자 화면에 바로 이어져요. 처음 서로를 찾을 때만 PeerJS의 무료 연결 서버를 써요.
  - 'TV 한 대로' 는 인터넷 연결 없이, 맞힌 사람을 사회자가 눌러서 점수를 줘요.
  - 직접 만든 문제는 이 기기의 localStorage 에만 있어요.
*/
(function () {
  'use strict';
  var app = document.getElementById('app'), PREFIX = 'dadai-quizshow-', MAX = 12, KEY = 'quizshow-mine-v1', BASE = 100, FIRST = [30, 20, 10];
  var KIND = { ox: 'O일까 X일까', choice: '보기에서 고르기', text: '글자로 답하기', letters: '한 글자씩 힘 합치기', buzz: '먼저 누르기' };
  var COLORS = ['mint', 'peach', 'butter', 'sky'], NUM = ['1', '2', '3', '4'];
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var $ = function (s) { return app.querySelector(s); };
  var chars = function (s) { return Array.from(String(s || '').normalize('NFC').replace(/\s/g, '')); };
  var norm = function (s) { return String(s || '').normalize('NFC').toLowerCase().replace(/[\s.,!?'"~·\-]/g, ''); };
  var vals = function (o) { return Object.keys(o).map(function (k) { return o[k]; }); };
  var draw = function (cls, html) { document.body.className = cls; app.innerHTML = html; };
  var toastT, toast = function (m) { var t = document.getElementById('toast'); t.textContent = m; t.className = 'on'; clearTimeout(toastT); toastT = setTimeout(function () { t.className = ''; }, 3200); };
  var store = { get: function (s, k) { try { return s.getItem(k); } catch (e) { return null; } }, set: function (s, k, v) { try { s.setItem(k, v); return true; } catch (e) { return false; } } };
  // 시험할 때만: 내 컴퓨터에서 띄운 연결 서버를 써요 (localhost 에서만 통해요)
  var peerOpts = function () {
    var q = new URLSearchParams(location.search), o = { debug: 0 };
    if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && q.get('peerport')) { o.host = location.hostname; o.port = +q.get('peerport'); o.path = '/'; o.secure = false; }
    return o;
  };
  var awake = function () { try { if (navigator.wakeLock && !document.hidden) navigator.wakeLock.request('screen').catch(function () {}); } catch (e) {} };

  /* ---------- 소리 ---------- */
  var ac, mute = store.get(localStorage, 'quizshow-mute') === '1';
  var beep = function (list) {
    if (mute) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      list.forEach(function (n) {
        var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + n[1]; o.type = 'triangle'; o.frequency.value = n[0];
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.22, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + n[2]);
        o.connect(g).connect(ac.destination); o.start(t); o.stop(t + n[2] + .02);
      });
    } catch (e) {}
  };
  var SND = { tick: [[880, 0, .08]], join: [[523, 0, .12], [784, .1, .16]], open: [[392, 0, .12], [523, .12, .2]], show: [[523, 0, .14], [659, .12, .14], [784, .24, .3]], win: [[523, 0, .16], [659, .15, .16], [784, .3, .16], [1047, .45, .6]], place: [[440, 0, .12], [587, .12, .25]] };

  /* ---------- 문제 묶음 ---------- */
  var mine = []; try { mine = JSON.parse(store.get(localStorage, KEY)) || []; if (!Array.isArray(mine)) mine = []; } catch (e) { mine = []; }
  var saveMine = function () { if (!store.set(localStorage, KEY, JSON.stringify(mine))) toast('이 브라우저에는 저장할 수 없어요. 창을 닫으면 사라져요.'); };
  var okQ = function (q) {
    if (!q || !String(q.q || '').trim()) return false;
    if (q.t === 'choice') return q.o && q.o.length === 4 && q.o.every(function (x) { return String(x).trim(); }) && q.a >= 0 && q.a < 4;
    if (q.t === 'ox') return q.a === 'O' || q.a === 'X';
    if (q.t === 'text') return !!norm(q.a);
    if (q.t === 'letters') return chars(q.a).length >= 2 && chars(q.a).length <= 8;
    return q.t === 'buzz';
  };
  var findPack = function (id) { return window.PACKS.concat(mine).filter(function (p) { return p.id === id; })[0]; };
  var ansText = function (q) { return q.t === 'choice' ? q.o[q.a] : q.t === 'text' ? String(q.a).split(',')[0].trim() : q.a; };

  /* ---------- 처음 화면 ---------- */
  var setup = { pack: null, mode: 'phone', time: 20, n: 10, fast: true, mix: true, teams: ['', '', '', ''] };
  function home() {
    draw('', '<div class="home"><nav><a href="../../works/quiz-show/">작품 소개</a></nav>' +
      '<h1>다함께 퀴즈왕</h1><p class="lead">TV나 컴퓨터에 문제를 띄우고, 가족은 휴대폰으로 답해요. 문제를 고르면 시작해요.</p>' +
      '<form class="join" data-f="goJoin"><b>휴대폰으로 답하러 왔나요? TV에 보이는 방 번호를 넣어 주세요.</b><input type="text" id="code" inputmode="numeric" maxlength="4" placeholder="0000" aria-label="TV에 보이는 방 번호 네 자리" autocomplete="off"><button class="btn ink">참여하기</button></form>' +
      '<h2>문제 고르기</h2><div class="packs">' + window.PACKS.map(function (p) { return '<button class="pack ' + p.color + '" data-a="setup" data-id="' + p.id + '"><b>' + esc(p.name) + '</b><span>' + esc(p.desc) + '<br>' + p.qs.length + '문제</span></button>'; }).join('') + '</div>' +
      '<h2>AI로 문제 만들기</h2><form class="ask" data-f="goGen"><label for="req">무슨 문제를 몇 개 만들까요?</label><div><input type="text" id="req" maxlength="120" autocomplete="off" placeholder="예: 브롤스타즈로 10문제 생성해줘" value="' + esc(gen.req) + '"><button class="btn main">만들기</button></div><p>' + EX.map(function (x) { return '<button type="button" data-a="ex">' + x + '</button>'; }).join('') + '</p></form>' +
      '<h2>우리 집 문제</h2><div class="mine">' + mine.map(function (p) {
        var n = p.qs.filter(okQ).length;
        return '<div class="row"><b>' + esc(p.name || '이름 없는 묶음') + ' <small>' + n + '문제</small></b><div><button class="quiet" data-a="edit" data-id="' + p.id + '">고치기</button><button class="btn main" data-a="setup" data-id="' + p.id + '"' + (n ? '' : ' disabled') + '>시작</button></div></div>';
      }).join('') + '<button class="pack new" data-a="newPack"><b>새 문제 만들기</b><span>"아빠가 제일 좋아하는 음식은?"처럼 우리 가족만 아는 문제가 제일 재밌어요.</span></button></div>' +
      '<p class="note">만든 문제는 이 기기에만 저장돼요. 문제를 띄울 컴퓨터에서 만들어 주세요.</p></div>');
  }

  /* ---------- AI로 문제 만들기 ----------
     이 사이트에는 서버가 없어서 AI를 직접 부르지 않아요. 부탁하는 말을 만들어 복사해 주고,
     쓰던 AI가 준 답을 붙여 넣으면 '우리 집 문제'로 바꿔요. */
  var gen = { req: store.get(sessionStorage, 'quizshow-req') || '' }, EX = ['브롤스타즈로 10문제 생성해줘', '포켓몬스터로 20문제 생성해줘', '공룡으로 10문제, 유치원생도 풀 수 있게'];
  var AIS = [['ChatGPT', 'https://chatgpt.com/'], ['Claude', 'https://claude.ai/new'], ['Gemini', 'https://gemini.google.com/app']];
  var count = function (r) { var m = /(\d+)\s*(?:문제|개|문항)/.exec(r); return m ? Math.max(1, Math.min(30, +m[1])) : 10; };
  var topic = function (r) { return r.replace(/\d+\s*(?:문제|개|문항).*$/, '').trim().replace(/(으로|로)$/, '').trim().slice(0, 18); };
  var askText = function (r) {
    return ['가족 퀴즈쇼에서 쓸 문제를 만들어 줘.', '', '부탁: ' + r, '문제 수: ' + count(r) + '개', '',
      '지킬 것', '- 확실한 사실만 문제로 내 줘. 인터넷 검색을 할 수 있으면 정답을 확인해 줘.', '- 업데이트로 자주 바뀌는 숫자나 순위는 묻지 마.', '- 정답은 하나뿐이어야 해. 문제에 정답이 드러나면 안 돼.',
      '- 보기 고르기(choice)를 가장 많이, OX(ox)와 글자로 답하기(text)를 조금 섞어 줘.', '- 문제는 60자, 보기는 20자, 설명은 60자를 넘기지 마.', '',
      '아래 모양 그대로 한 줄에 하나씩, 코드 블록 하나에 담아 줘. 다른 말은 쓰지 마.',
      '{"name":"묶음 이름"}', '{"t":"choice","q":"문제","o":["보기","보기","보기","보기"],"a":"정답 보기와 똑같은 글자","w":"짧은 설명"}', '{"t":"ox","q":"맞는지 틀리는지 묻는 문장","a":"O","w":"짧은 설명"}', '{"t":"text","q":"문제","a":"정답, 다르게 쓴 정답","w":"짧은 설명"}'].join('\n');
  };
  function genView() {
    draw('', '<div class="home gen"><nav><button class="quiet" data-a="home">처음으로</button></nav><h1 style="font-size:clamp(34px,5vw,56px)">AI로 문제 만들기</h1><p class="lead">“' + esc(gen.req) + '”</p>' +
      '<h2>1. AI에게 부탁해요</h2><p>평소에 쓰는 AI를 누르면 부탁하는 말이 복사되고 새 창이 열려요. 대화 칸에 붙여 넣고 보내 주세요.</p><div class="act" style="margin-top:14px">' + AIS.map(function (x) { return '<a class="btn" target="_blank" rel="noopener" data-a="copyAsk" href="' + x[1] + '">' + x[0] + '</a>'; }).join('') + '<button class="btn" data-a="copyAsk">복사만 하기</button></div>' +
      '<details><summary>복사되는 말 보기</summary><pre>' + esc(askText(gen.req)) + '</pre></details>' +
      '<h2>2. AI의 답을 붙여 넣어요</h2><form data-f="take"><textarea id="got" rows="7" aria-label="AI의 답" placeholder="AI가 준 답을 모두 복사해서 여기에 붙여 넣어요"></textarea><p class="warn" id="gerr" role="alert" hidden></p><div class="act" style="margin-top:14px"><button class="btn main">문제로 바꾸기</button></div></form>' +
      '<p class="note">AI도 틀릴 수 있어요. 다음 화면에서 정답을 한 번 훑어보고 시작해 주세요.</p></div>');
  }
  // 글 속에서 { } 덩어리를 찾아요. 앞뒤에 다른 말이 섞이거나 답이 중간에 끊겨도 읽을 수 있는 문제는 살려요
  function objects(s) {
    var out = [], i = 0;
    while ((i = s.indexOf('{', i)) >= 0) {
      var d = 0, str = false, j = i, c, end = -1;
      for (; j < s.length; j++) { c = s[j]; if (str) { if (c === '\\') j++; else if (c === '"') str = false; } else if (c === '"') str = true; else if (c === '{') d++; else if (c === '}' && !--d) { end = j; break; } }
      var o = null; if (end > 0) try { o = JSON.parse(s.slice(i, end + 1).replace(/,\s*([\]}])/g, '$1')); } catch (e) {}
      if (o) { out.push(o); i = end + 1; } else i++;
    }
    return out;
  }
  function readAI(text) {
    var name = '', qs = [], add = function (o) {
      if (!o || typeof o !== 'object') return;
      if (o.q == null) { if (typeof o.name === 'string') name = name || o.name; Object.keys(o).forEach(function (k) { if (Array.isArray(o[k])) o[k].forEach(add); }); return; }
      var s = function (v, n) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n); }, q = blank(['choice', 'ox', 'text'].indexOf(o.t) >= 0 ? o.t : Array.isArray(o.o) ? 'choice' : 'text');
      q.q = s(o.q, 90); q.w = s(o.w, 90); if (!q.q) return;
      if (q.t === 'choice') {
        q.o = (Array.isArray(o.o) ? o.o : []).slice(0, 4).map(function (x) { return s(x, 24); }); while (q.o.length < 4) q.o.push('');
        var right = s(o.a, 24), k = q.o.indexOf(right); if (k < 0) q.o.forEach(function (x, n) { if (norm(x) && norm(x) === norm(right)) k = n; });
        if (k >= 0) { var ans = q.o[k]; for (var i = 3; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = q.o[i]; q.o[i] = q.o[j]; q.o[j] = t; } k = q.o.indexOf(ans); } // 정답 자리가 한쪽에 몰리지 않게
        q.a = k;
      } else if (q.t === 'ox') q.a = /^(o|ㅇ|true|맞)/i.test(s(o.a, 9)) ? 'O' : /^(x|false|틀)/i.test(s(o.a, 9)) ? 'X' : '';
      else q.a = s(o.a, 80);
      if (!qs.some(function (x) { return norm(x.q) === norm(q.q); })) qs.push(q);
    };
    objects(text).forEach(add);
    return { name: name.trim().slice(0, 24), qs: qs.slice(0, 50) };
  }
  function copy(text) {
    var t = document.createElement('textarea'), ok = false; t.value = text; t.style.cssText = 'position:fixed;top:0;opacity:0;font-size:16px'; document.body.appendChild(t); t.select(); t.setSelectionRange(0, text.length);
    try { ok = document.execCommand('copy'); } catch (e) {} t.remove();
    if (ok) return Promise.resolve(true);
    return navigator.clipboard ? navigator.clipboard.writeText(text).then(function () { return true; }, function () { return false; }) : Promise.resolve(false);
  }

  /* ---------- 준비 화면 ---------- */
  function setupView() {
    var p = findPack(setup.pack); if (!p) return home();
    var total = p.qs.filter(okQ).length, pick = function (k, list) { return list.map(function (x) { return '<button data-a="opt" data-k="' + k + '" data-v="' + x[0] + '" aria-pressed="' + (String(setup[k]) === String(x[0])) + '">' + x[1] + '</button>'; }).join(''); };
    var isMine = mine.indexOf(p) >= 0;
    draw('', '<div class="home"><nav><button class="quiet" data-a="home">처음으로</button>' + (isMine ? '' : '<button class="quiet" data-a="copyPack">이 문제를 복사해서 고치기</button>') + '</nav>' +
      '<h1 style="font-size:clamp(34px,5vw,56px)">' + esc(p.name || '이름 없는 묶음') + '</h1><p class="lead">' + total + '문제가 들어 있어요.</p>' +
      '<h2>어떻게 답할까요?</h2><div class="modes"><button class="mode" data-a="opt" data-k="mode" data-v="phone" aria-pressed="' + (setup.mode === 'phone') + '"><b>휴대폰으로 답하기</b>휴대폰마다 QR로 들어와요. 채점과 점수는 저절로 돼요.</button><button class="mode" data-a="opt" data-k="mode" data-v="tv" aria-pressed="' + (setup.mode === 'tv') + '"><b>손 들고 답하기</b>휴대폰 없이 이 화면 하나로 해요. 맞힌 사람을 눌러 점수를 줘요.</button></div>' +
      (setup.mode === 'tv' ? '<h2>누가 하나요?</h2><div class="teams">' + setup.teams.map(function (t, i) { return '<input type="text" maxlength="8" data-team="' + i + '" value="' + esc(t) + '" placeholder="' + (i < 2 ? ['예: 아빠 팀', '예: 엄마 팀'][i] : '비워 둬도 돼요') + '" aria-label="' + (i + 1) + '번째 이름">'; }).join('') + '</div>' : '') +
      '<h2>규칙</h2><div class="opts"><div class="opt"><span>문제 수</span>' + pick('n', [[5, '5문제'], [10, '10문제'], [999, '전부']]) + '</div>' +
      '<div class="opt"><span>시간</span>' + pick('time', [[10, '10초'], [20, '20초'], [40, '40초'], [0, '제한 없음']]) + '</div>' +
      (setup.mode === 'phone' ? '<div class="opt"><span>먼저 맞히면</span>' + pick('fast', [[true, '30점, 20점, 10점 더'], [false, '모두 똑같이']]) + '</div>' : '') +
      '<div class="opt"><span>순서</span>' + pick('mix', [[true, '섞기'], [false, '적힌 순서대로']]) + '</div></div>' +
      '<div class="act"><button class="btn main" data-a="start">' + (setup.mode === 'phone' ? '방 열기' : '퀴즈쇼 시작') + '</button></div></div>');
  }

  /* ---------- 문제 만들기 ---------- */
  var ed = null;
  function edit(redraw) {
    var p = ed; if (!p) return home();
    draw('', '<div class="home ed"><nav><button class="quiet" data-a="home">다 만들었어요</button><button class="quiet" data-a="delPack">이 묶음 지우기</button></nav>' +
      '<label>묶음 이름<input type="text" maxlength="24" data-p="name" value="' + esc(p.name) + '" placeholder="예: 우리 가족 얼마나 알까"></label><h2>문제</h2>' +
      p.qs.map(function (q, i) {
        var body = '<input type="text" maxlength="90" data-i="' + i + '" data-p="q" value="' + esc(q.q) + '" placeholder="' + (q.t === 'buzz' ? '예: 과일 이름 대기!' : '예: 아빠가 제일 좋아하는 음식은?') + '" aria-label="문제">';
        if (q.t === 'choice') body += '<div class="o">' + q.o.map(function (o, j) { return '<input type="radio" name="a' + i + '" data-i="' + i + '" data-p="a" value="' + j + '"' + (q.a === j ? ' checked' : '') + ' aria-label="' + (j + 1) + '번이 정답"><input type="text" maxlength="24" data-i="' + i + '" data-p="o" data-j="' + j + '" value="' + esc(o) + '" placeholder="보기 ' + (j + 1) + '" aria-label="보기 ' + (j + 1) + '">'; }).join('') + '</div><p class="note" style="margin:0">정답 앞의 동그라미를 눌러 주세요.</p>';
        if (q.t === 'ox') body += '<div class="oxs">' + ['O', 'X'].map(function (v) { return '<label><input type="radio" style="width:26px;height:26px" name="a' + i + '" data-i="' + i + '" data-p="a" value="' + v + '"' + (q.a === v ? ' checked' : '') + '>' + v + '가 정답</label>'; }).join('') + '</div>';
        if (q.t === 'text') body += '<input type="text" maxlength="80" data-i="' + i + '" data-p="a" value="' + esc(q.a) + '" placeholder="정답. 여러 개면 쉼표로: 김치찌개, 김치찌게" aria-label="정답">';
        if (q.t === 'letters') body += '<input type="text" maxlength="10" data-i="' + i + '" data-p="a" value="' + esc(q.a) + '" placeholder="정답 낱말, 2~8글자" aria-label="정답 낱말">';
        if (q.t !== 'buzz') body += '<input type="text" maxlength="90" data-i="' + i + '" data-p="w" value="' + esc(q.w) + '" placeholder="정답과 함께 보여 줄 한마디 (없어도 돼요)" aria-label="정답과 함께 보여 줄 한마디">';
        return '<div class="q" data-q="' + i + '"><div class="hd"><b>' + (i + 1) + '</b><select data-i="' + i + '" data-p="t" aria-label="문제 종류">' + Object.keys(KIND).map(function (k) { return '<option value="' + k + '"' + (q.t === k ? ' selected' : '') + '>' + KIND[k] + '</option>'; }).join('') + '</select><span class="sp"></span><button class="quiet" data-a="upQ" data-i="' + i + '"' + (i ? '' : ' disabled') + '>위로</button><button class="quiet" data-a="delQ" data-i="' + i + '">빼기</button></div>' + body + '<p class="warn"' + (okQ(q) ? ' hidden' : '') + '>아직 덜 채웠어요. 이대로면 퀴즈쇼에 나오지 않아요.</p></div>';
      }).join('') + '<div class="act" style="margin-top:4px"><button class="btn" data-a="addQ">문제 추가</button><button class="btn main" data-a="home">저장하고 나가기</button></div><p class="note">쓰는 대로 이 기기에 저장돼요. 이름은 별명으로 적는 편이 좋아요.</p></div>');
  }
  var blank = function (t) { return { t: t, q: '', o: ['', '', '', ''], a: t === 'choice' ? -1 : '', w: '' }; };
  function editInput(el) {
    var k = el.dataset.p, i = el.dataset.i; if (!ed || !k) return;
    if (i == null) { ed[k] = el.value; return saveMine(); }
    var q = ed.qs[+i];
    if (k === 't') { q.t = el.value; q.a = q.t === 'choice' ? -1 : ''; if (!q.o) q.o = ['', '', '', '']; saveMine(); edit(); var s = $('[data-q="' + i + '"] select'); if (s) s.focus(); return; }
    if (k === 'o') q.o[+el.dataset.j] = el.value; else if (k === 'a' && q.t === 'choice') q.a = +el.value; else q[k] = el.value;
    saveMine(); $('[data-q="' + i + '"] .warn').hidden = okQ(q);
  }

  /* ---------- 사회자: 진행 ---------- */
  var H = null, timer = null;
  function start() {
    var p = findPack(setup.pack), qs = p.qs.filter(okQ).slice();
    if (setup.mix) for (var i = qs.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = qs[i]; qs[i] = qs[j]; qs[j] = t; }
    qs = qs.slice(0, setup.n);
    var keep = H && H.mode === setup.mode && H.mode === 'phone' ? H : null;
    H = { mode: setup.mode, name: p.name, qs: qs, i: -1, phase: 'lobby', players: keep ? keep.players : {}, time: setup.time, fast: setup.fast && setup.mode === 'phone', peer: keep && keep.peer, code: keep && keep.code, step: 0 };
    awake(); beep(SND.open);
    if (H.mode === 'tv') {
      var names = setup.teams.map(function (x) { return x.trim(); }).filter(Boolean); if (names.length < 2) names = names.length ? [names[0], '도전자'] : ['1팀', '2팀'];
      names.forEach(function (n, i) { H.players['t' + i] = { id: 't' + i, name: n, score: 0, on: true }; }); next();
    } else { vals(H.players).forEach(reset); if (!H.peer) openRoom(0); lobby(); sendAll(); }
  }
  var reset = function (p) { p.score = 0; clearAns(p); }, clearAns = function (p) { p.ans = null; p.at = 0; p.ok = false; p.gain = 0; p.nth = 0; p.slots = null; };
  var here = function () { return vals(H.players).filter(function (p) { return p.on; }); };
  var ranked = function () { var l = vals(H.players).sort(function (a, b) { return b.score - a.score; }); l.forEach(function (p) { p.rank = 1 + l.filter(function (x) { return x.score > p.score; }).length; }); return l; };

  function openRoom(n) {
    var h = H; if (typeof Peer === 'undefined') { h.err = true; return; }
    h.code = String(1000 + Math.floor(Math.random() * 9000)); h.ready = false;
    var peer = h.peer = new Peer(PREFIX + h.code, peerOpts());
    var slow = setTimeout(function () { if (H && H.peer === peer && !H.ready) { H.err = true; if (H.phase === 'lobby') lobby(); } }, 12000);
    peer.on('open', function () { clearTimeout(slow); if (H && H.peer === peer) { H.ready = true; H.err = false; if (H.phase === 'lobby') lobby(); } });
    peer.on('error', function (e) {
      if (!H || H.peer !== peer) return;
      if (e.type === 'unavailable-id' && !H.ready && n < 6) { clearTimeout(slow); peer.destroy(); openRoom(n + 1); }
      else if (!H.ready) { clearTimeout(slow); H.err = true; if (H.phase === 'lobby') lobby(); }
    });
    // 연결 서버와 끊겨도 이미 들어온 휴대폰은 그대로예요. 새로 들어올 사람을 위해 다시 이어요
    peer.on('disconnected', function () { setTimeout(function () { if (H && H.peer === peer && !peer.destroyed && peer.disconnected) try { peer.reconnect(); } catch (e) {} }, 2000); });
    peer.on('connection', function (c) { c.on('data', function (d) { if (H && H.peer === peer) onPhone(c, d); }); c.on('close', function () { left(c); }); c.on('error', function () { left(c); }); });
  }
  function left(c) { if (!H) return; vals(H.players).forEach(function (p) { if (p.conn === c && p.on) { p.on = false; p.conn = null; if (H.phase === 'lobby') lobby(); else { strip(); allIn(); } } }); }
  function onPhone(c, d) {
    if (!d || typeof d !== 'object') return;
    if (d.t === 'join') {
      var id = 'p' + String(d.pid || '').slice(0, 24), p = Object.prototype.hasOwnProperty.call(H.players, id) ? H.players[id] : null;
      if (!p) {
        if (vals(H.players).length >= MAX) { c.send({ t: 'full' }); return; }
        var base = String(d.name || '').replace(/\s+/g, ' ').trim().slice(0, 8) || '손님', name = base, k = 2;
        while (vals(H.players).some(function (x) { return x.name === name; })) name = base + ' ' + k++;
        p = H.players[id] = { id: id, name: name, score: 0 }; clearAns(p); beep(SND.join);
      } else if (p.conn && p.conn !== c) { var old = p.conn; p.conn = null; try { old.close(); } catch (e) {} }
      p.conn = c; p.on = true; p.seen = Date.now(); c.pid = id; send(p);
      if (H.phase === 'lobby') lobby(); else strip();
      return;
    }
    var me = H.players[c.pid]; if (!me || me.conn !== c) return;
    me.seen = Date.now(); if (!me.on) { me.on = true; strip(); }
    if (d.t === 'ping') { c.send({ t: 'pong' }); return; }
    if (d.t === 'ans' && H.phase === 'q' && d.i === H.i && d.r === H.round && me.ans == null) {
      var q = H.qs[H.i], v = d.v;
      if (q.t === 'ox') { if (v !== 'O' && v !== 'X') return; }
      else if (q.t === 'choice') { if (!(v === 0 || v === 1 || v === 2 || v === 3)) return; }
      else if (q.t === 'text') { v = String(v || '').trim().slice(0, 30); if (!v) return; }
      else if (q.t === 'letters') { v = chars(v); if (!me.slots || v.length !== me.slots.length) return; }
      else v = 1;
      me.ans = v; me.at = Date.now(); send(me);
      if (q.t === 'buzz') { beep(SND.tick); stage(); } else if (q.t === 'letters') { beep(SND.tick); stage(); } else strip();
      allIn();
    }
  }
  function allIn() {
    if (!H || H.phase !== 'q' || H.mode !== 'phone' || H.qs[H.i].t === 'buzz') return;
    var need = here().filter(function (p) { return H.qs[H.i].t !== 'letters' || p.slots; });
    if (need.length && need.every(function (p) { return p.ans != null; })) { var i = H.i, r = H.round; clearTimeout(H.auto); H.auto = setTimeout(function () { if (H && H.phase === 'q' && H.i === i && H.round === r) reveal(); }, 900); }
  }
  setInterval(function () { // 화면이 꺼진 휴대폰은 끊긴 줄 모를 수 있어서 소식이 없으면 자리 비움으로 봐요
    if (!H || H.mode !== 'phone') return; var ch = false;
    vals(H.players).forEach(function (p) { if (p.on && Date.now() - p.seen > 14000) { p.on = false; ch = true; } });
    if (ch) { if (H.phase === 'lobby') lobby(); else { strip(); allIn(); } }
  }, 3000);
  function send(p) {
    if (!p.conn || !p.conn.open) return;
    var q = H.qs[H.i], v = { t: 'state', phase: H.phase, name: p.name, score: p.score, i: H.i, r: H.round, n: H.qs.length };
    if (q && (H.phase === 'q' || H.phase === 'reveal')) {
      v.type = q.t; v.q = q.q; v.done = p.ans != null; if (q.t === 'choice') v.o = q.o;
      if (q.t === 'letters') { v.slots = p.slots; v.len = chars(q.a).length; }
      if (H.phase === 'reveal') { v.ok = p.ok; v.gain = p.gain; v.nth = p.nth; v.miss = !!H.miss; if (q.t !== 'buzz' && !H.miss) v.a = ansText(q); }
      if (q.t === 'buzz' && p.ans != null) v.place = buzzers().indexOf(p) + 1;
    }
    if (H.phase === 'end') { v.shown = H.step >= H.steps; if (v.shown) { ranked(); v.rank = p.rank; } }
    try { p.conn.send(v); } catch (e) {}
  }
  function sendAll() { if (H.mode === 'phone') vals(H.players).forEach(send); }
  var buzzers = function () { return vals(H.players).filter(function (p) { return p.ans != null; }).sort(function (a, b) { return a.at - b.at; }); };

  function next() {
    if (H.i + 1 >= H.qs.length) return finish();
    H.i++; H.round = 0; H.phase = 'q'; ask();
  }
  function ask() {
    var q = H.qs[H.i], ps = here(); H.round++; H.phase = 'q'; H.miss = false; vals(H.players).forEach(clearAns); clearTimeout(H.auto);
    if (q.t === 'letters' && H.mode === 'phone' && ps.length) chars(q.a).forEach(function (_, k) { var p = ps[(k + H.i) % ps.length]; (p.slots = p.slots || []).push(k); });
    H.t0 = Date.now(); H.limit = q.t === 'buzz' ? 0 : q.t === 'letters' && H.time ? H.time * 2 : H.time; H.last = null;
    clearInterval(timer); if (H.limit) timer = setInterval(tick, 150);
    beep(SND.open); stage(true); sendAll();
  }
  function tick() {
    if (!H || H.phase !== 'q') return clearInterval(timer);
    var leftS = Math.max(0, Math.ceil(H.limit - (Date.now() - H.t0) / 1000)), el = $('.clock');
    if (el && leftS !== H.last) { H.last = leftS; el.textContent = leftS; el.classList.toggle('hot', leftS <= 5); if (leftS <= 5 && leftS > 0) beep(SND.tick); }
    if (leftS <= 0) { clearInterval(timer); if (H.mode === 'phone') reveal(); else beep(SND.place); }
  }
  function reveal() {
    if (H.phase !== 'q') return; var q = H.qs[H.i]; clearInterval(timer); clearTimeout(H.auto); H.phase = 'reveal';
    if (H.mode === 'phone' && q.t !== 'buzz') {
      if (q.t === 'letters') {
        var good = chars(q.a), put = letters(), ok = good.length && good.every(function (c, k) { return norm(c) === norm(put[k]); });
        if (ok) vals(H.players).forEach(function (p) { if (p.slots) give(p, BASE); }); else H.miss = true;
      } else vals(H.players).forEach(function (p) {
        if (p.ans == null) return;
        var right = q.t === 'text' ? String(q.a).split(',').some(function (a) { return norm(a) && norm(a) === norm(p.ans); }) : p.ans === q.a;
        if (right) give(p, BASE);
      });
      order();
    }
    beep(H.miss ? SND.place : SND.show); stage(true); sendAll();
  }
  var give = function (p, n) { p.ok = true; p.gain = n; p.score += n; };
  // 맞힌 사람 가운데 답이 먼저 도착한 순서대로 30, 20, 10점을 더 줘요
  var speedy = function () { var t = H.qs[H.i].t; return H.fast && (t === 'choice' || t === 'ox' || t === 'text'); };
  function order() {
    if (!speedy()) return;
    var l = vals(H.players).filter(function (p) { return p.ok && p.ans != null; });
    l.forEach(function (p) { p.nth = 1 + l.filter(function (x) { return x.at < p.at; }).length; var g = BASE + (FIRST[p.nth - 1] || 0); p.score += g - p.gain; p.gain = g; });
  }
  var letters = function () { var out = []; vals(H.players).forEach(function (p) { if (p.slots && p.ans) p.slots.forEach(function (s, k) { out[s] = p.ans[k]; }); }); return out; };
  function toggle(id) { // 사회자가 직접 점수 주기 (손 들기, 먼저 누르기, 글자 답)
    var p = H.players[id]; if (!p || (H.phase !== 'reveal' && !(H.phase === 'q' && H.qs[H.i].t === 'buzz'))) return;
    if (p.ok) { p.score -= p.gain; p.ok = false; p.gain = 0; p.nth = 0; } else { give(p, BASE); beep(SND.join); }
    order(); if (H.qs[H.i].t === 'buzz') stage(); else { strip(); first(); } if (speedy()) sendAll(); else send(p);
  }
  function finish() {
    H.phase = 'end'; H.step = 0; var l = ranked(), rs = []; l.forEach(function (p) { if (p.rank <= 3 && rs.indexOf(p.rank) < 0) rs.push(p.rank); });
    H.rs = rs.sort(function (a, b) { return b - a; }); H.steps = rs.length; stage(true); sendAll();
  }
  function leave() { clearInterval(timer); if (H) { clearTimeout(H.auto); vals(H.players).forEach(function (p) { if (p.conn) try { p.conn.send({ t: 'bye' }); } catch (e) {} }); var pr = H.peer; if (pr) setTimeout(function () { pr.destroy(); }, 400); } H = null; home(); }

  /* ---------- 사회자: 그리기 ---------- */
  var bar = function (l, r) { return '<div class="bar"><span>' + l + '</span><span class="r">' + (r || '') + '<button class="quiet hidem" data-a="mute">' + (mute ? '소리 켜기' : '소리 끄기') + '</button><button class="quiet hidem" data-a="full">화면 가득</button><button class="quiet" data-a="quit">그만하기</button></span></div>'; };
  var joinURL = function () { return location.origin + location.pathname + location.search + '#join=' + H.code; };
  function lobby() {
    var ps = vals(H.players), body;
    if (H.err) body = '<div class="mid"><h1>방을 열지 못했어요</h1><p class="why">인터넷을 확인하고 다시 눌러 주세요. 휴대폰 없이 손 들고 답하기로도 할 수 있어요.</p><div class="act" style="margin:0;justify-content:center"><button class="btn main" data-a="retry">다시 열기</button><button class="btn" data-a="toTv">손 들고 답하기</button></div></div>';
    else if (!H.ready) body = '<div class="mid"><h1>방을 여는 중이에요</h1></div>';
    else {
      var qr = ''; if (/^http/.test(location.protocol)) try { var q = qrcode(0, 'M'); q.addData(joinURL()); q.make(); qr = '<div class="qr" role="img" aria-label="참여 QR 코드">' + q.createSvgTag({ cellSize: 6, margin: 0, scalable: true }) + '</div>'; } catch (e) {}
      body = '<div class="mid"><div class="lob">' + qr + '<ol><li>휴대폰 카메라로 QR을 찍어 주세요.</li><li>안 되면 <span class="addr">' + esc((location.host + location.pathname).replace(/index\.html$/, '')) + '</span> 에서 방 번호를 넣어요.<span class="code">' + H.code + '</span></li></ol></div></div>';
    }
    draw('stage', '<div class="show">' + bar(esc(H.name) + ' · ' + H.qs.length + '문제') + body + '<div class="foot"><div class="strip" id="strip">' + (ps.length ? ps.map(function (p) { return '<span class="pl' + (p.on ? ' done' : ' off') + '">' + esc(p.name) + '</span>'; }).join('') : '<p class="tip">들어온 사람이 여기에 보여요. 최대 ' + MAX + '명까지 할 수 있어요.</p>') + '</div>' + (H.err ? '' : '<div class="bs"><button class="btn main" data-a="begin" data-main' + (here().length ? '' : ' disabled') + '>' + (ps.length ? here().length + '명으로 시작' : '기다리는 중') + '</button></div>') + '</div></div>');
  }
  function strip() {
    var el = $('#strip'); if (!el || !H || H.phase === 'lobby') return; var q = H.qs[H.i], r = H.phase === 'reveal', tap = r && (H.mode === 'tv' || q.t === 'text') && q.t !== 'buzz';
    var html = tap ? '<p class="tip">' + (H.mode === 'tv' ? '맞힌 사람을 모두 눌러 주세요.' : '맞게 썼는데 틀렸다고 나오면 이름을 눌러 점수를 주세요.') + '</p>' : '';
    html += (H.phase === 'q' ? vals(H.players) : ranked()).map(function (p) {
      var extra = r && q.t === 'text' && H.mode === 'phone' ? (p.ans != null ? '“' + esc(p.ans) + '” ' : '답 없음 ') : '';
      var cls = 'pl' + (p.on ? '' : ' off') + (H.phase === 'q' && p.ans != null ? ' done' : '') + (r && p.ok ? ' ok' : ''), inn = esc(p.name) + ' <small>' + extra + (r && p.gain ? '+' + p.gain + ' · ' : '') + p.score + '점</small>' + (H.phase === 'q' && p.ans != null && H.mode === 'phone' ? '<small>제출</small>' : '');
      return tap ? '<button class="' + cls + '" data-a="give" data-id="' + esc(p.id) + '" aria-pressed="' + !!p.ok + '">' + inn + '</button>' : '<span class="' + cls + '">' + inn + '</span>';
    }).join('');
    var had = document.activeElement && el.contains(document.activeElement) && document.activeElement.dataset.id; el.innerHTML = html;
    if (had) { var b = [].filter.call(el.querySelectorAll('button'), function (x) { return x.dataset.id === had; })[0]; if (b) b.focus(); }
  }
  function first() { // 가장 먼저 맞힌 사람
    var el = $('#first'); if (!el) return; var l = vals(H.players).filter(function (p) { return p.ok && p.nth === 1; });
    el.hidden = !l.length; el.textContent = l.length ? '가장 먼저 맞힌 사람은 ' + l.map(function (p) { return p.name; }).join(', ') : '';
  }
  function stage(fresh) {
    if (H.phase === 'end') return ending();
    var q = H.qs[H.i], r = H.phase === 'reveal', mid = '<p class="kind">' + KIND[q.t] + '</p><h1>' + esc(q.q) + '</h1>', main = '', more = '';
    var cnt = function (v) { var n = vals(H.players).filter(function (p) { return p.ans === v; }).length; return r && H.mode === 'phone' ? '<em>' + n + '명</em>' : ''; };
    if (q.t === 'choice') mid += '<div class="opts4">' + q.o.map(function (o, k) { return '<div class="op ' + COLORS[k] + (r ? (k === q.a ? ' yes' : ' no') : '') + '"><i>' + NUM[k] + '</i>' + esc(o) + cnt(k) + '</div>'; }).join('') + '</div>';
    if (q.t === 'ox') mid += '<div class="opts4 ox">' + ['O', 'X'].map(function (o, k) { return '<div class="op ' + ['sky', 'peach'][k] + (r ? (o === q.a ? ' yes' : ' no') : '') + '">' + o + cnt(o) + '</div>'; }).join('') + '</div>';
    if (q.t === 'text' && r) mid += '<p class="answer">' + esc(ansText(q)) + '</p>';
    if (q.t === 'text' && !r && H.mode === 'phone') mid += '<p class="why">휴대폰에 답을 써 주세요.</p>';
    if (q.t === 'letters') {
      var put = letters(), who = []; vals(H.players).forEach(function (p) { if (p.slots) p.slots.forEach(function (s) { who[s] = p; }); });
      mid += '<div class="boxes">' + chars(q.a).map(function (c, k) {
        var show = r && (!H.miss || H.mode === 'tv'), v = show ? c : r ? put[k] || '' : put[k] ? '✓' : '';
        return '<div><b class="' + (show ? 'good' : put[k] ? 'in' : '') + '">' + esc(v) + '</b>' + (who[k] ? esc(who[k].name) : '') + '</div>';
      }).join('') + '</div>';
      if (H.miss) mid += '<p class="why">아쉬워요. 글자를 모아 봤더니 정답이 아니에요.</p>'; else if (!r && H.mode === 'phone') mid += '<p class="why">자기 칸의 글자 하나씩. 서로 말해도 돼요!</p>';
    }
    if (q.t === 'buzz') {
      if (H.mode === 'phone') { var bz = buzzers(); mid += bz.length ? '<div class="strip" style="justify-content:center">' + bz.map(function (p, k) { return '<button class="pl' + (p.ok ? ' ok' : '') + '" data-a="give" data-id="' + esc(p.id) + '" aria-pressed="' + !!p.ok + '">' + (k + 1) + '. ' + esc(p.name) + (p.ok ? ' <small>+' + p.gain + '</small>' : '') + '</button>'; }).join('') + '</div><p class="why">누른 순서대로 말해요. 잘 말한 사람을 눌러 점수를 주세요.</p>' : '<p class="why">휴대폰의 큰 단추를 먼저 누른 사람부터 말해요.</p>'; }
      else mid += '<div class="strip" style="justify-content:center">' + vals(H.players).map(function (p) { return '<button class="pl' + (p.ok ? ' ok' : '') + '" data-a="give" data-id="' + p.id + '" aria-pressed="' + !!p.ok + '">' + esc(p.name) + (p.ok ? ' <small>+' + p.gain + '</small>' : '') + '</button>'; }).join('') + '</div><p class="why">돌아가며 하나씩 말해요. 끝까지 남은 사람을 눌러 점수를 주세요.</p>';
    }
    if (r && q.w && !H.miss) mid += '<p class="why">' + esc(q.w) + '</p>';
    if (r && speedy()) mid += '<p class="kind" id="first" hidden></p>';
    var lastQ = H.i + 1 >= H.qs.length;
    if (H.miss) { main = '<button class="btn main" data-a="again" data-main>한 번 더 도전</button>'; more = '<button class="btn" data-a="tell">정답 보기</button>'; }
    else if (r || q.t === 'buzz') main = '<button class="btn main" data-a="next" data-main>' + (lastQ ? '결과 보기' : '다음 문제') + '</button>';
    else main = '<button class="btn main" data-a="reveal" data-main>정답 보기</button>';
    var keep = !fresh && document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.id : null;
    draw('stage', '<div class="show">' + bar((H.i + 1) + ' / ' + H.qs.length + (H.mode === 'phone' ? '<span class="hidem"> · 방 번호 ' + H.code + '</span>' : ''), H.limit && !r ? '<span class="clock" aria-label="남은 시간">' + (H.last == null ? H.limit : H.last) + '</span>' : '') + '<div class="mid">' + mid + '</div><div class="foot"><div class="strip" id="strip"></div><div class="bs">' + more + main + '</div></div></div>');
    strip(); first(); var f = keep ? [].filter.call(app.querySelectorAll('[data-id]'), function (x) { return x.dataset.id === keep; })[0] : $('[data-main]'); if (f) f.focus({ preventScroll: true });
  }
  function ending() {
    var l = ranked(), done = H.step >= H.steps, shown = H.rs.slice(0, H.step);
    var col = [2, 1, 3].filter(function (k) { return H.rs.indexOf(k) >= 0; }).map(function (k) { var g = l.filter(function (p) { return p.rank === k; }); return '<div class="h' + k + (shown.indexOf(k) < 0 ? ' hide' : '') + ' ' + ['butter', 'sky', 'peach'][k - 1] + '">' + g.map(function (p) { return esc(p.name); }).join(', ') + '<small>' + g[0].score + '점</small><span>' + k + '등</span></div>'; }).join('');
    draw('stage', '<div class="show">' + bar(esc(H.name)) + '<div class="mid"><h1>' + (done ? '축하해요!' : H.step ? '다음은 누구일까요?' : '결과를 발표할게요') + '</h1><div class="podium">' + col + '</div></div><div class="foot"><div class="strip">' + (done ? l.filter(function (p) { return p.rank > 3; }).map(function (p) { return '<span class="pl">' + p.rank + '등 ' + esc(p.name) + ' <small>' + p.score + '점</small></span>'; }).join('') : '') + '</div><div class="bs">' + (done ? '<button class="btn" data-a="quit2">다른 문제 고르기</button><button class="btn main" data-a="replay" data-main>한 번 더 하기</button>' : '<button class="btn main" data-a="place" data-main>' + H.rs[H.step] + '등 발표</button>') + '</div></div></div>');
    var f = $('[data-main]'); if (f) f.focus({ preventScroll: true });
  }
  function confetti() {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    var c = document.createElement('canvas'), g = c.getContext('2d'); c.className = 'pop'; c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c);
    var cs = ['#FFE55C', '#AEDDC8', '#F5C6B2', '#CBDDF3', '#fff'], a = Array.from({ length: 140 }, function () { return { x: Math.random() * c.width, y: -Math.random() * c.height * .6, v: 180 + Math.random() * 220, r: Math.random() * 6, s: 7 + Math.random() * 9, c: cs[Math.floor(Math.random() * 5)] }; }), t0 = performance.now(), last = t0;
    (function f(t) { var dt = Math.min(.05, (t - last) / 1000); last = t; g.clearRect(0, 0, c.width, c.height); a.forEach(function (p) { p.y += p.v * dt; p.r += dt * 4; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.restore(); }); if (t - t0 < 5000) requestAnimationFrame(f); else c.remove(); })(t0);
  }

  /* ---------- 휴대폰 ---------- */
  var P = null, NAMES = ['아빠', '엄마', '첫째', '둘째', '셋째', '할머니', '할아버지'];
  var pid = function () { var v = store.get(sessionStorage, 'quizshow-pid'); if (!v) { v = Math.random().toString(36).slice(2) + Date.now().toString(36); store.set(sessionStorage, 'quizshow-pid', v); } return v; };
  function joinView(code) {
    P = { code: code, id: pid(), st: null };
    draw('phone', '<div class="ph"><header><span>방 번호 ' + esc(code) + '</span><button class="quiet" data-a="outPhone">나가기</button></header><section><h1>어떤 이름으로 할까요?</h1><form data-f="enter" style="display:grid;gap:14px"><input type="text" id="nick" maxlength="8" autocomplete="off" aria-label="내 별명" placeholder="별명" value="' + esc(store.get(sessionStorage, 'quizshow-name') || '') + '"><div class="names">' + NAMES.map(function (n) { return '<button type="button" data-a="nick">' + n + '</button>'; }).join('') + '</div><button class="btn main">들어가기</button></form></section></div>');
  }
  function connect() {
    var me = P; if (!me || me.over) return; clearTimeout(me.again); me.tries = (me.tries || 0) + 1;
    if (typeof Peer === 'undefined') return lostView('연결 도구를 불러오지 못했어요. 인터넷을 확인하고 새로 고쳐 주세요.');
    if (me.peer) { var o = me.peer; me.peer = null; me.conn = null; o.destroy(); }
    var peer = me.peer = new Peer(peerOpts()), dead = false;
    var retry = function (gone) {
      if (dead || P !== me || me.peer !== peer || me.over) return; dead = true;
      if (gone && !me.st) { me.over = true; return lostView('방 번호 ' + me.code + '을 찾지 못했어요. TV에 보이는 번호와 같은지 봐 주세요.'); }
      if (me.tries > (me.st ? 40 : 4)) { me.over = true; return lostView('사회자 화면과 이어지지 않아요. 휴대폰과 TV 화면을 같은 와이파이에 연결하고 다시 들어와 주세요.'); }
      banner(true); me.again = setTimeout(connect, 2000);
    };
    var wait = setTimeout(function () { retry(); }, 12000);
    peer.on('error', function (e) { clearTimeout(wait); retry(e.type === 'peer-unavailable'); });
    peer.on('open', function () {
      if (P !== me || me.peer !== peer) return; var c = me.conn = peer.connect(PREFIX + me.code, { reliable: true });
      c.on('open', function () { clearTimeout(wait); me.seen = Date.now(); c.send({ t: 'join', pid: me.id, name: me.name }); });
      c.on('data', function (d) {
        if (P !== me || me.conn !== c || !d) return; me.seen = Date.now(); banner(false);
        if (d.t === 'state') { me.tries = 0; phone(d); }
        if (d.t === 'full') { me.over = true; lostView('방이 꽉 찼어요. 한 방에 ' + MAX + '명까지 할 수 있어요.'); }
        if (d.t === 'bye') { me.over = true; lostView('퀴즈쇼가 끝났어요. 재밌었나요?'); }
      });
      c.on('close', function () { retry(); }); c.on('error', function () { retry(); });
    });
    me.retry = retry;
  }
  setInterval(function () { if (!P || P.over || !P.conn || !P.conn.open) return; try { P.conn.send({ t: 'ping' }); } catch (e) {} if (Date.now() - P.seen > 12000 && P.retry) P.retry(); }, 4000);
  document.addEventListener('visibilitychange', function () { if (document.hidden) return; if (H || (P && P.name)) awake(); if (P && P.name && !P.over && P.conn && (!P.conn.open || Date.now() - P.seen > 9000)) connect(); });
  var banner = function (on) { var b = $('.lost'); if (b) b.hidden = !on; };
  var ph = function (st, body) { draw('phone', '<div class="ph"><header><span>' + esc(st ? st.name : P.name) + '</span><span>' + (st ? st.score + '점' : '') + '</span></header><section><p class="lost" role="status" hidden>연결이 끊겨서 다시 잇고 있어요.</p>' + body + '</section></div>'); };
  function lostView(m) { try { if (P && P.peer) P.peer.destroy(); } catch (e) {} ph(P && P.st, '<h1>' + esc(m) + '</h1><button class="btn main" data-a="rejoin">다시 들어가기</button><button class="quiet" data-a="outPhone">처음으로</button>'); }
  function phone(s) {
    var key = [s.phase, s.i, s.r, s.done, s.shown, s.ok, s.gain, s.nth, s.miss, s.score].join('|'); if (P.key === key && P.st) return; P.key = key; P.st = s; var b = '';
    if (s.phase === 'lobby') b = '<h1>들어왔어요!</h1><p class="qq">TV를 보면서 시작을 기다려 주세요.</p>';
    else if (s.phase === 'q' && s.type === 'buzz') b = s.done ? '<h1>' + s.place + '번째로 눌렀어요</h1><p class="qq">차례가 되면 크게 말해요.</p>' : '<p class="qq">' + esc(s.q) + '</p><button class="big" data-a="ans" data-v="1">누르기!</button>';
    else if (s.phase === 'q' && s.done) b = '<h1>답을 보냈어요</h1><p class="qq">TV에서 정답을 기다려요.</p>';
    else if (s.phase === 'q') {
      b = '<p class="qq">' + esc(s.q) + '</p>';
      if (s.type === 'choice') b += '<div class="pick">' + s.o.map(function (o, k) { return '<button class="op ' + COLORS[k] + '" data-a="ans" data-v="' + k + '"><i>' + NUM[k] + '</i>' + esc(o) + '</button>'; }).join('') + '</div>';
      if (s.type === 'ox') b += '<div class="pick ox"><button class="op sky" data-a="ans" data-v="O" aria-label="O">O</button><button class="op peach" data-a="ans" data-v="X" aria-label="X">X</button></div>';
      if (s.type === 'text') b += '<form data-f="write" class="pick"><input type="text" id="w" maxlength="30" autocomplete="off" aria-label="내 답" placeholder="답을 써요"><button class="btn main">보내기</button></form>';
      if (s.type === 'letters') b += s.slots ? '<h1>' + s.len + '글자 중 ' + s.slots.map(function (x) { return ['첫', '두', '세', '네', '다섯', '여섯', '일곱', '여덟'][x]; }).join(', ') + ' 번째</h1><form data-f="write" class="pick"><input type="text" id="w" autocomplete="off" aria-label="내가 맡은 글자" placeholder="' + (s.slots.length > 1 ? s.slots.length + '글자를 순서대로' : '한 글자') + '"><button class="btn main">보내기</button></form>' : '<h1>이번 문제는 응원해 주세요</h1><p class="qq">다음 문제부터 같이 해요.</p>';
    } else if (s.phase === 'reveal' && s.type === 'buzz') b = '<h1>' + (s.ok ? '+' + s.gain + '점!' : '다음 문제로 가요') + '</h1>';
    else if (s.phase === 'reveal') b = s.miss ? '<h1>아쉬워요, 정답이 아니에요</h1><p class="qq">TV를 보면서 글자를 맞춰 봐요.</p>' : '<h1>' + (s.ok ? '맞았어요! +' + s.gain + '점' : s.done ? '아쉬워요' : '답을 못 보냈어요') + '</h1>' + (s.ok && s.nth && s.nth < 4 ? '<p class="qq">' + ['첫', '두', '세'][s.nth - 1] + ' 번째로 맞혔어요.</p>' : '') + '<p class="qq">정답은 ' + esc(s.a) + '</p>';
    else if (s.phase === 'end') b = s.shown ? '<h1>' + s.rank + '등, ' + s.score + '점</h1><p class="qq">' + (s.rank === 1 ? '오늘의 퀴즈왕이에요!' : '끝까지 함께해 줘서 고마워요.') + '</p>' : '<h1>TV를 봐 주세요</h1><p class="qq">이제 순위를 발표해요.</p>';
    ph(s, b); if (s.phase === 'reveal' && s.ok && navigator.vibrate) navigator.vibrate(120);
  }
  function answer(v) { var s = P.st; if (!P.conn || !P.conn.open) { toast('다시 잇는 중이에요. 잠깐 뒤에 눌러 주세요.'); return false; } P.conn.send({ t: 'ans', i: s.i, r: s.r, v: v }); return true; }

  /* ---------- 누르기 ---------- */
  var armed = null, armedAt = 0, arm = function (el, msg) { if (armed === el && Date.now() - armedAt < 5000) { armed = null; return true; } armed = el; armedAt = Date.now(); var old = el.textContent; el.textContent = msg; setTimeout(function () { if (armed === el) { armed = null; el.textContent = old; } }, 5000); return false; };
  var A = {
    home: function () { if (ed) { ed.qs = ed.qs.filter(function (q) { return q.q || okQ(q); }); if (!ed.name && !ed.qs.length) mine.splice(mine.indexOf(ed), 1); saveMine(); ed = null; } home(); scrollTo(0, 0); },
    setup: function (d) { setup.pack = d.id; setup.mix = !!window.PACKS.filter(function (p) { return p.id === d.id; })[0]; setupView(); scrollTo(0, 0); },
    opt: function (d) { var v = d.v; setup[d.k] = v === 'true' ? true : v === 'false' ? false : isNaN(v) ? v : +v; var y = scrollY; setupView(); scrollTo(0, y); var b = $('[data-k="' + d.k + '"][data-v="' + d.v + '"]'); if (b) b.focus({ preventScroll: true }); },
    ex: function (d, el) { $('#req').value = el.textContent; $('#req').focus(); },
    copyAsk: function () { copy(askText(gen.req)).then(function (ok) { if (ok) toast('부탁하는 말을 복사했어요. AI 대화 칸에 붙여 넣어 주세요.'); else { $('details').open = true; toast('복사가 안 됐어요. 아래 글을 직접 복사해 주세요.'); } }); },
    newPack: function () { ed = { id: 'm' + Date.now().toString(36), name: '', qs: [blank('choice')] }; mine.push(ed); saveMine(); edit(); scrollTo(0, 0); },
    copyPack: function () { var p = findPack(setup.pack); ed = JSON.parse(JSON.stringify({ id: 'm' + Date.now().toString(36), name: p.name + ' (우리 집)', qs: p.qs })); mine.push(ed); saveMine(); edit(); scrollTo(0, 0); },
    edit: function (d) { ed = findPack(d.id); edit(); scrollTo(0, 0); },
    addQ: function () { ed.qs.push(blank(ed.qs.length ? ed.qs[ed.qs.length - 1].t : 'choice')); saveMine(); edit(); var l = app.querySelectorAll('.q [data-p="q"]'); l[l.length - 1].focus(); },
    delQ: function (d, el) { if (okQ(ed.qs[+d.i]) && !arm(el, '정말 뺄까요?')) return; ed.qs.splice(+d.i, 1); saveMine(); edit(); },
    upQ: function (d) { var i = +d.i, q = ed.qs[i]; ed.qs[i] = ed.qs[i - 1]; ed.qs[i - 1] = q; saveMine(); edit(); },
    delPack: function (d, el) { if (!arm(el, '정말 지울까요? 한 번 더 눌러요')) return; mine.splice(mine.indexOf(ed), 1); saveMine(); ed = null; home(); },
    start: function () { H = null; start(); },
    begin: function () { if (here().length) next(); }, next: next, reveal: reveal, again: ask,
    tell: function () { H.miss = false; stage(true); sendAll(); },
    give: function (d) { toggle(d.id); },
    place: function () { H.step++; stage(); beep(H.step >= H.steps ? SND.win : SND.place); if (H.step >= H.steps) { confetti(); sendAll(); } },
    replay: function () { if (H.mode === 'tv') H = null; start(); },
    quit: function (d, el) { if (H.phase === 'lobby' || H.phase === 'end' || arm(el, '한 번 더 누르면 끝나요')) leave(); }, quit2: leave,
    retry: function () { if (H.peer) H.peer.destroy(); H.err = false; openRoom(0); lobby(); },
    toTv: function () { if (H.peer) H.peer.destroy(); H = null; setup.mode = 'tv'; setupView(); },
    mute: function (d, el) { mute = !mute; store.set(localStorage, 'quizshow-mute', mute ? '1' : '0'); el.textContent = mute ? '소리 켜기' : '소리 끄기'; },
    full: function () { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch (e) { toast('이 브라우저에서는 화면을 키울 수 없어요.'); } },
    nick: function (d, el) { $('#nick').value = el.textContent; },
    ans: function (d, el) { var t = P.st.type; if (answer(t === 'choice' ? +d.v : t === 'buzz' ? 1 : d.v)) [].forEach.call(app.querySelectorAll('[data-a="ans"]'), function (b) { b.disabled = true; }); },
    rejoin: function () { joinView(P.code); }, outPhone: function () { var o = P; P = null; if (o && o.peer) o.peer.destroy(); history.replaceState(null, '', location.pathname + location.search); home(); }
  };
  var F = {
    goGen: function () { var r = $('#req').value.replace(/\s+/g, ' ').trim(); if (!r) { $('#req').focus(); return toast('주제와 개수를 적어 주세요.'); } gen.req = r; store.set(sessionStorage, 'quizshow-req', r); genView(); scrollTo(0, 0); },
    take: function () {
      var g = readAI($('#got').value), e = $('#gerr');
      if (!g.qs.length) { e.hidden = false; e.textContent = $('#got').value.trim() ? '문제를 찾지 못했어요. AI의 답을 처음부터 끝까지 복사했는지 봐 주세요. 그래도 안 되면 AI에게 "부탁한 모양 그대로 다시 써 줘"라고 해 주세요.' : 'AI의 답을 먼저 붙여 넣어 주세요.'; $('#got').focus(); return; }
      ed = { id: 'm' + Date.now().toString(36), name: g.name || topic(gen.req) || 'AI로 만든 문제', qs: g.qs }; mine.push(ed); saveMine(); edit(); scrollTo(0, 0);
      var bad = g.qs.filter(function (q) { return !okQ(q); }).length, n = count(gen.req);
      toast(g.qs.length + '문제를 만들었어요.' + (bad ? ' ' + bad + '문제는 고쳐야 나와요.' : g.qs.length < n ? ' 부탁한 ' + n + '문제보다 적어요.' : ' 정답을 한 번 훑어봐 주세요.'));
    },
    goJoin: function () { var c = $('#code').value.replace(/\D/g, ''); if (c.length !== 4) return toast('TV에 보이는 번호 네 자리를 넣어 주세요.'); joinView(c); },
    enter: function () { var n = $('#nick').value.trim(); if (!n) { $('#nick').focus(); return toast('별명을 적거나 골라 주세요.'); } P.name = n; P.tries = 0; P.over = false; store.set(sessionStorage, 'quizshow-name', n); awake(); ph(null, '<h1>들어가는 중이에요</h1>'); connect(); },
    write: function () { var v = $('#w').value.trim(), s = P.st; if (!v) return toast('답을 써 주세요.'); if (s.type === 'letters' && chars(v).length !== s.slots.length) return toast(s.slots.length + '글자를 써 주세요.'); answer(v); }
  };
  app.addEventListener('click', function (e) { var el = e.target.closest('[data-a]'); if (el && !el.disabled) A[el.dataset.a](el.dataset, el); });
  app.addEventListener('submit', function (e) { e.preventDefault(); var f = e.target.dataset.f; if (F[f]) F[f](); });
  app.addEventListener('input', function (e) { if (e.target.dataset.team != null) setup.teams[+e.target.dataset.team] = e.target.value; else if (ed) editInput(e.target); });
  addEventListener('keydown', function (e) {
    if (!H || e.repeat || (e.key !== ' ' && e.key !== 'ArrowRight' && e.key !== 'PageDown')) return;
    if (e.key === ' ' && document.activeElement && /BUTTON|INPUT|A/.test(document.activeElement.tagName)) return; // 단추 위에서는 단추가 눌려요
    var m = $('[data-main]'); if (m && !m.disabled) { e.preventDefault(); m.click(); }
  });
  addEventListener('beforeunload', function (e) { if (H && H.phase !== 'lobby' && H.phase !== 'end') { e.preventDefault(); e.returnValue = ''; } });
  var fromHash = function () { var m = /^#join=(\d{4})$/.exec(location.hash); if (m && !H) joinView(m[1]); return !!m; };
  addEventListener('hashchange', fromHash);
  if (!fromHash()) home();
})();
