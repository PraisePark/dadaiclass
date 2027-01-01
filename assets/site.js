/* 네 아이 아빠의 AI 교실 · 모든 페이지가 함께 쓰는 코드 */
(function(){
  var S = window.SITE || {}, W = window.WORKS || [];
  // 하위 폴더 페이지는 <body data-root="../"> 처럼 맨 위까지 거리를 적어 둬요
  var ROOT = document.body.getAttribute('data-root') || '';
  var HOME = ROOT || './'; // 홈은 index.html 을 붙이지 않고 대표 주소(/)로만 걸어요 (구글이 두 주소로 보지 않게)
  var rel = function(u){ return (!u || /^(https?:|#|mailto:)/.test(u)) ? u : ROOT + u; };
  var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
  var safeUrl = function(u){ u = String(u || '').trim(); return /^(https?:\/\/|#|[a-z0-9][a-z0-9\-\/]*(\.html)?(#[\w-]*)?$|(assets|files)\/[\w\-\/.]+$)/.test(u) ? u : ''; };
  var isOut = function(u){ return /^https?:/.test(u); };
  // 준비 중(주소가 빈) 작품·자료는 SITE.showSoon 이 true 일 때만 보여요
  var L = window.LEARN || [];
  if (S.showSoon !== true) {
    W = W.filter(function(w){ return w.id || safeUrl(w.url); });
    L = L.filter(function(x){ return safeUrl(x.url) || (x.type === 'guide' && safeUrl(S.guideFormUrl)); });
  }
  var guideForm = safeUrl(S.guideFormUrl);
  var tgt = function(u){ return isOut(u) ? ' target="_blank" rel="noopener"' : ''; };
  var ext = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>';

  // 볼펜 낙서 그림
  var D = {
    sheet:'<path d="M24 10h28l14 14v50H24z"/><path d="M52 10v14h14"/><path d="M32 36h24M32 46h24M32 56h14"/>',
    venn:'<circle cx="34" cy="44" r="20"/><circle cx="54" cy="44" r="20"/><path d="M28 40v2M38 40v2M50 40v2M60 40v2M29 50q4 4 8 0M51 50q4 4 8 0"/>',
    quiz:'<path d="M14 18h60v40H40l-14 12V58H14z"/><path d="M38 31q0-8 7-8t7 7q0 5-7 7v4"/><path d="M45 48v1"/>',
    check:'<rect x="16" y="14" width="16" height="16" rx="2"/><rect x="16" y="38" width="16" height="16" rx="2"/><rect x="16" y="62" width="16" height="16" rx="2"/><path d="M19 22l4 4 7-9M19 46l4 4 7-9"/><path d="M40 22h32M40 46h28M40 70h20"/>',
    grid:'<rect x="14" y="14" width="60" height="60"/><path d="M34 14v60M54 14v60M14 34h60M14 54h60"/><path d="M39 44l5-5 5 5-5 5z"/>',
    pencil:'<path d="M22 66l6-16 34-34 10 10-34 34z"/><path d="M28 50l10 10M56 22l10 10"/><path d="M16 78h56"/>',
    calendar:'<rect x="14" y="20" width="60" height="54" rx="4"/><path d="M14 34h60M30 12v14M58 12v14"/><path d="M34 54l6 6 12-14"/>',
    game:'<rect x="20" y="10" width="48" height="68" rx="8"/><rect x="27" y="18" width="34" height="26" rx="3"/><path d="M30 60h12M36 54v12"/><circle cx="54" cy="58" r="3"/><circle cx="60" cy="64" r="3"/>',
    people:'<circle cx="32" cy="30" r="10"/><circle cx="58" cy="34" r="8"/><path d="M14 72q0-22 18-22t18 22M46 72q2-18 12-18t16 18"/>',
    star:'<path d="M44 10l10 22 24 3-18 16 5 24-21-12-21 12 5-24-18-16 24-3z"/>',
    tag:'<rect x="26" y="8" width="36" height="72" rx="9"/><circle cx="44" cy="34" r="9"/><path d="M32 58c2-9 22-9 24 0M34 68h20M40 16h8"/>',
    search:'<circle cx="38" cy="38" r="20"/><path d="M53 53l18 18"/>'
  };
  var doodle = function(k){ return D[k] ? '<svg class="doodle" viewBox="0 0 88 88" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + D[k] + '</svg>' : ''; };

  // 머리 메뉴, 꼬리말, 휴대폰 아래 메뉴 (모든 페이지 공통, 여기 한 곳만 고치면 돼요)
  var top = document.getElementById('site-top');
  if (top) top.innerHTML = '<div class="wrap"><a class="brand" href="' + HOME + '"><img src="' + rel('assets/profile.webp') + '" alt="">네 아이 아빠의 AI 교실</a>' +
    '<nav class="menu" aria-label="주요 메뉴">' +
    '<a href="' + rel('family.html') + '" data-nav="family">우리 가족</a>' +
    '<a href="' + rel('blog/') + '" data-nav="blog">이야기</a>' +
    '<a href="' + rel('works.html') + '" data-nav="works">작품</a>' +
    '<a href="' + rel('learn.html') + '" data-nav="learn">배우기</a>' +
    (guideForm ? '<a class="btn btn-ink guide-link" href="' + rel('learn.html#guide') + '">무료 가이드</a>' : '<a class="btn btn-ink" href="' + rel('learn.html#make') + '">따라 만들어보기</a>') + '</nav></div>';
  var foot = document.getElementById('site-foot');
  if (foot) foot.innerHTML = '<div class="wrap"><div class="foot-brand"><b>네 아이 아빠의 AI 교실</b><span>이륙하는 일상이 만드는 AI 시대 아이 교육 이야기</span></div>' +
    '<nav class="foot-links" aria-label="사이트 정보"><a href="' + rel('about.html') + '">소개</a><a href="' + rel('share.html') + '">함께 나눠요</a><a href="' + rel('contact.html') + '">연락하기</a><a href="' + rel('privacy.html') + '">개인정보처리방침</a><a href="https://instagram.com/dad.ai.class" target="_blank" rel="noopener">인스타그램</a></nav>' +
    '<small>© 2026 네 아이 아빠의 AI 교실. 아이 실명과 얼굴은 올리지 않아요.</small></div>';
  var dock = document.getElementById('site-dock');
  if (dock) dock.innerHTML = '<a href="' + HOME + '" data-nav="home">홈</a><a href="' + rel('family.html') + '" data-nav="family">가족</a><a href="' + rel('blog/') + '" data-nav="blog">이야기</a><a href="' + rel('works.html') + '" data-nav="works">작품</a><a href="' + rel('learn.html') + '" data-nav="learn">배우기</a>';

  // 애드센스: 광고는 부모 유형 테스트(/play/parent-types/)에만 싣기로 했어요(2026-12). 테스트가 자기 코드를 갖고 있어요.
  //   이 사이트 자체 페이지에 싣고 싶어지면 SITE.adsenseClient 에 ca-pub-... 을 넣고 그 페이지 <body> 에 data-ads="on" 을 붙여요.
  if (S.adsenseClient && /^ca-pub-\d+$/.test(S.adsenseClient) && document.body.getAttribute('data-ads') === 'on') {
    var ad = document.createElement('script'); ad.async = true; ad.crossOrigin = 'anonymous';
    ad.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + S.adsenseClient;
    document.head.appendChild(ad);
  }

  // 폼 주소 연결
  var setLink = function(sel, url){ url = safeUrl(url); if (!url) return; document.querySelectorAll(sel).forEach(function(a){ a.href = url; a.target = '_blank'; a.rel = 'noopener'; }); };
  setLink('.guide-link', S.guideFormUrl);
  setLink('.submit-link', S.submitFormUrl);

  // 메뉴: 지금 페이지 표시
  var page = document.body.getAttribute('data-page');
  document.querySelectorAll('[data-nav]').forEach(function(a){ if (a.getAttribute('data-nav') === page) { a.classList.add('on'); a.setAttribute('aria-current', 'page'); } });

  // 만든 것 블록 하나
  var block = function(w, big){
    var url = w.id ? 'works/' + w.id + '/' : safeUrl(w.url), tag = url ? 'a' : 'div';
    var attrs = url ? ' href="' + esc(rel(url)) + '"' + tgt(url) : '';
    var cls = 'cell c-' + esc(w.color || 'paper') + (big && w.size === 'big' ? ' big' : '');
    var imgs = (w.images || []).map(safeUrl).filter(Boolean);
    var visual = imgs.length ? '<div class="shots">' + imgs.slice(0, 2).map(function(s){ return '<img src="' + esc(rel(s)) + '" alt="" loading="lazy">'; }).join('') + '</div>' : doodle(w.icon);
    var g = w.soon ? '<span class="tag off">' + esc(w.soon) + '</span>' : '<span class="tag on">' + esc(w.who || '') + '</span>';
    return '<' + tag + ' class="' + cls + '"' + attrs + '>' +
      '<span class="cat">' + esc(w.cat) + '</span>' +
      
      visual +
      '<div><h3>' + esc(w.title) + '</h3><p>' + esc(w.desc) + '</p><div class="tags">' + g + '</div></div>' +
      '</' + tag + '>';
  };
  var nextBlock = function(used){ var r = (4 - ((used + 1) % 4)) % 4; return '<div class="cell next" style="--span:' + (1 + r) + '"><span class="cat">다음 작품</span>' + doodle('pencil') + '<div><h3>다음 작품을 고민하는 중</h3><p>아이들에게 무엇이 필요할지 이야기하고 있어요</p></div></div>'; };

  // 아빠들 결과물: 공개용 시트(CSV)
  var parseCSV = function(t){
    var rows = [], row = [], f = '', q = false;
    for (var i = 0; i < t.length; i++) {
      var c = t[i];
      if (q) { if (c === '"') { if (t[i+1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(f); f = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && t[i+1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
      else f += c;
    }
    if (f || row.length) { row.push(f); rows.push(row); }
    return rows;
  };
  var loadDads = function(){
    var src = String(S.galleryCsvUrl || '').trim();
    var pinned = (window.DADS_PINNED || []).filter(function(x){ return x.title && isOut(safeUrl(x.url)); });
    if (!(isOut(src) || /^[\w-]+\.csv$/.test(src))) return Promise.resolve(pinned);
    return fetch(src).then(function(r){ return r.text(); }).then(function(t){
      var rows = parseCSV(t).filter(function(r){ return r.join('').trim(); });
      var head = (rows.shift() || []).map(function(h){ return h.trim(); });
      var col = function(r, name){ var i = head.indexOf(name); return i < 0 ? '' : (r[i] || '').trim(); };
      return rows.map(function(r){ return { title: col(r,'이름'), url: col(r,'링크'), desc: col(r,'소개'), cat: col(r,'분류') || '기타', by: col(r,'만든사람'), sns: col(r,'SNS'), img: col(r,'이미지') }; })
        .filter(function(x){ return x.title && isOut(safeUrl(x.url)); });
    }).then(function(list){ return pinned.concat(list); }).catch(function(){ return pinned; });
  };
  var tints = ['#CBDDF3', '#AEDDC8', '#F5C6B2', '#FBE7A4'];
  var catIcon = function(c){ return /게임/.test(c) ? 'game' : /도구|앱/.test(c) ? 'check' : /그림|글|책/.test(c) ? 'pencil' : 'sheet'; };
  var card = function(x, n){
    var img = safeUrl(x.img) && /^(https?:|assets\/)/.test(x.img) ? '<img src="' + esc(rel(x.img)) + '" alt="" loading="lazy">' : doodle(x.icon || catIcon(x.cat));
    var sns = isOut(safeUrl(x.sns)) ? ' · <a href="' + esc(x.sns) + '" target="_blank" rel="noopener">인스타·블로그</a>' : '';
    return '<article class="card"><div class="thumb" style="background:' + tints[(n || 0) % 4] + '">' + img + '</div>' +
      '<div class="body"><span class="cat">' + esc(x.cat) + '</span><h3><a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(x.title) + '</a></h3><p>' + esc(x.desc) + '</p>' +
      '<div class="foot"><span class="by">' + esc(x.by || '익명의 아빠') + sns + '</span><a class="open" href="' + esc(x.url) + '" target="_blank" rel="noopener">열기 ' + ext + '</a></div></div></article>';
  };
  var inviteCard = function(){
    var u = safeUrl(S.submitFormUrl) || rel('contact.html');
    return '<a class="card invite" href="' + esc(u) + '"' + tgt(u) + '><div class="thumb">' + doodle('sheet') + '</div><div class="body"><span class="cat">내 결과물</span><h3>다음 카드는 우리 집 차례예요</h3><p>아이와 함께 만든 게임이나 도구를 올려 주세요. 인스타그램, 블로그 링크와 함께 소개해 드려요.</p><div class="foot"><span class="by">누구나 올릴 수 있어요</span><span class="open">올리기 ' + ext + '</span></div></div></a>';
  };
  var emptyDads = function(){
    var u = safeUrl(S.submitFormUrl) || rel('contact.html');
    return '<div class="empty"><div class="blank" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div><div><h3>첫 번째 결과물을 기다리고 있어요</h3><p>아이와 함께 AI로 만든 게임, 도구, 앱이라면 무엇이든 좋아요. 아이 이름과 얼굴 사진은 받지 않아요.</p><a class="btn btn-ink" href="' + esc(u) + '"' + tgt(u) + '>내 결과물 올리기</a></div></div>';
  };

  // 칩 + 검색 필터 (만든 것, 아빠들 페이지)
  var filterList = function(opt){
    var items = opt.items, chipsEl = document.getElementById(opt.chips), countEl = document.getElementById(opt.count), q = document.getElementById(opt.search);
    var cats = []; items.forEach(function(x){ if (cats.indexOf(x.cat) < 0) cats.push(x.cat); });
    var cur = '전체';
    chipsEl.innerHTML = ['전체'].concat(cats).map(function(c){
      var n = c === '전체' ? items.length : items.filter(function(x){ return x.cat === c; }).length;
      return '<button type="button" class="chip" aria-pressed="' + (c === cur) + '" data-cat="' + esc(c) + '">' + esc(c) + ' <small>' + n + '</small></button>';
    }).join('');
    var draw = function(){
      var term = q ? q.value.trim().toLowerCase() : '';
      var list = items.filter(function(x){ return (cur === '전체' || x.cat === cur) && (!term || (x.title + ' ' + x.desc + ' ' + x.cat + ' ' + (x.by || '')).toLowerCase().indexOf(term) >= 0); });
      countEl.innerHTML = '<b>' + list.length + '개</b>' + (cur === '전체' ? '' : ' · ' + esc(cur));
      opt.draw(list, cur === '전체' && !term);
    };
    chipsEl.addEventListener('click', function(e){
      var b = e.target.closest('.chip'); if (!b) return;
      cur = b.getAttribute('data-cat');
      chipsEl.querySelectorAll('.chip').forEach(function(c){ c.setAttribute('aria-pressed', c === b); });
      draw();
    });
    if (q) q.addEventListener('input', draw);
    draw();
  };

  window.DAD = { S: S, W: W, L: L, rel: rel, esc: esc, safeUrl: safeUrl, doodle: doodle, block: block, nextBlock: nextBlock, loadDads: loadDads, card: card, inviteCard: inviteCard, emptyDads: emptyDads, filterList: filterList };
})();
