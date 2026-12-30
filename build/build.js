/* 작품 상세(works/<id>/), 따라 만들어보기(works/<id>/make/), 작품 목록(works.html), 배우기 목록(learn.html), 사이트맵을 만들어요.
   쓰는 법: node build/build.js   (내용은 works.js 와 build/content.js 를 고쳐요) */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), at = (...p) => path.join(ROOT, ...p);
const window = {}; new Function('window', fs.readFileSync(at('works.js'), 'utf8'))(window); new Function('window', fs.readFileSync(at('posts.js'), 'utf8'))(window);
const C = require('./content.js'), SITE = 'https://dadaiclass.com/', TODAY = process.env.LASTMOD || new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const siteJs = fs.readFileSync(at('assets/site.js'), 'utf8');
const doodle = k => { const m = siteJs.match(new RegExp("\\n\\s+" + k + ":'([^']+)'")); if (!m) throw Error('그림 없음: ' + k); return `<svg class="doodle" viewBox="0 0 88 88" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${m[1]}</svg>`; };
const out = u => /^https?:/.test(u);
const W = window.WORKS.map(w => { if (!C[w.id]) throw Error('content.js 에 없음: ' + w.id); return { ...w, ...C[w.id] }; });
// 그림의 가로세로를 읽어 자리 밀림을 막아요 (webp)
const size = f => { const b = fs.readFileSync(at(f)), t = b.toString('latin1', 12, 16); return t === 'VP8 ' ? [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff] : t === 'VP8L' ? (n => [(n & 0x3fff) + 1, (n >> 14 & 0x3fff) + 1])(b.readUInt32LE(21)) : [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)]; };
const img = (r, f, alt, eager) => { const [w, h] = size(f); return `<img src="${r}${f}" width="${w}" height="${h}" alt="${E(alt)}"${eager ? '' : ' loading="lazy"'}>`; };
const icon = (w, r, xl) => `<span class="ap-ic c-${w.color}${xl ? ' xl' : ''}" aria-hidden="true">${w.images ? `<img src="${r}${w.images[0]}" alt="">` : doodle(w.icon)}</span>`;
const page = ({ r, title, desc, url, body, ogimg, cls, scripts, ld }) => `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${E(title)} · 네 아이 아빠의 AI 교실</title>
<meta name="description" content="${E(desc)}">
<meta property="og:title" content="${E(title)} · 네 아이 아빠의 AI 교실">
<meta property="og:description" content="${E(desc)}">
<meta property="og:image" content="${SITE}${ogimg}">
<meta property="og:url" content="${SITE}${url}">
<link rel="canonical" href="${SITE}${url}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hahmlet:wght@500;700;800&family=IBM+Plex+Sans+KR:wght@400;500;700&family=Nanum+Pen+Script&display=swap">
<link rel="stylesheet" href="${r}assets/site.css">
<link rel="stylesheet" href="${r}assets/works.css">
</head>
<!-- build/build.js 가 만든 화면이에요. 내용은 build/content.js 에서 고쳐요. -->
<body data-root="${r}" data-page="works"${cls ? ` class="${cls}"` : ''}>
<a class="skip" href="#main">본문으로 건너뛰기</a>
<header class="top" id="site-top"></header>
<main id="main" class="page">
${body}
</main>
<footer id="site-foot"></footer>
<nav class="dock" id="site-dock" aria-label="바로가기"></nav>
<script src="${r}works.js"></script>
<script src="${r}assets/site.js"></script>
${scripts || ''}</body>
</html>
`;
const write = (f, s) => { fs.mkdirSync(path.dirname(at(f)), { recursive: true }); fs.writeFileSync(at(f), s); };
const between = (f, key, html) => { const a = `<!-- ${key} -->`, b = `<!-- /${key} -->`, t = fs.readFileSync(at(f), 'utf8'), i = t.indexOf(a), j = t.indexOf(b); if (i < 0 || j < 0) throw Error(f + ' 에 ' + key + ' 자리가 없어요'); fs.writeFileSync(at(f), t.slice(0, i + a.length) + '\n' + html + '\n' + t.slice(j)); };
const tryBtn = (w, r, c) => w.url ? `<a class="btn ${c}" href="${out(w.url) ? w.url : r + w.url}"${out(w.url) ? ' target="_blank" rel="noopener"' : ''}>바로 써 보기</a>` : '';
const ogOf = w => w.shots ? 'assets/works/' + w.shots[0][0] : 'assets/hero.webp';

/* 상세: 서비스 소개 → 설명 → 따라 만들어보기 */
for (const w of W) {
  const r = '../../', m = w.make;
  const shots = w.shots ? `<div class="ap-shots c-${w.color}${w.shots[0][2] ? ' phone' : ''}" tabindex="0" role="group" aria-label="${E(w.title)} 화면">${w.shots.map((s, i) => `<figure>${img(r, 'assets/works/' + s[0], s[1], !i)}</figure>`).join('')}</div>`
    : `<div class="ap-shots icons c-${w.color}">${w.icons ? w.icons.map(i => `<img src="${r}assets/works/icon-${i}.webp" width="256" height="256" alt="${E(W.find(x => x.id === i).title)}">`).join('') : doodle(w.icon)}</div>`;
  const reads = w.reads.map(s => { const p = window.POSTS.find(x => x.slug === s); if (!p) throw Error('글 없음: ' + s); return `<li><a href="${r}blog/${s}/"><span>${E(p.cat)}</span><b>${E(p.title)}</b></a></li>`; }).join('');
  const files = (w.files || []).filter(f => fs.existsSync(at('files', w.id, f[0])));
  const down = files.length ? `<section class="ap-sec" id="files"><h2>도안 내려받기</h2><p>PDF예요. 인쇄할 때 배율은 100%, "용지에 맞춤"은 꺼 주세요.</p><div class="ap-files">${files.map(f => `<a href="${r}files/${w.id}/${f[0]}" download="${E('태그스타_' + f[1])}.pdf">${E(f[1])}<span>PDF 받기</span></a>`).join('')}</div></section>` : '';
  const near = W.filter(x => x.id !== w.id && x.cat === w.cat).slice(0, 3);
  write(`works/${w.id}/index.html`, page({
    r, title: w.title, desc: w.desc + (/[.?!요]$/.test(w.desc) ? ' ' : '. ') + w.intro[0], url: `works/${w.id}/`, ogimg: ogOf(w),
    body: `<div class="wrap">
  <nav class="crumb"><a href="${r}works.html">작품</a></nav>
  <div class="ap-top">${icon(w, r, 1)}<div><h1>${E(w.title)}</h1><p>${E(w.desc)}</p><div class="ap-tags"><span>${w.cat}</span><span>${w.who}</span>${w.soon ? `<span class="ap-soon">${w.soon}</span>` : ''}</div></div></div>
  <div class="ap-det">
    <div>
      ${shots}
      ${down}
      <section class="ap-sec" id="intro"><h2>서비스 소개</h2>${w.intro.map(p => `<p>${E(p)}</p>`).join('')}</section>
      <section class="ap-sec" id="how"><h2>이렇게 써요</h2><dl class="ap-how">${w.how.map(h => `<div><dt>${E(h[0])}</dt><dd>${E(h[1])}</dd></div>`).join('')}</dl></section>
      <section class="ap-sec" id="story"><h2>이렇게 만들었어요</h2>${w.story.map(p => `<p>${E(p)}</p>`).join('')}</section>
      <section class="ap-make" id="make"><h2>따라 만들어보기</h2><p class="t">${E(m.title)}</p><p>${E(m.lead)}</p><ol>${m.steps.map(s => `<li>${E(s.t)}</li>`).join('')}</ol><a class="btn btn-hl" href="make/">따라 만들어보기</a></section>
      <section class="ap-sec"><h2>함께 읽을 글</h2><ul class="ap-reads">${reads}</ul></section>
      ${near.length ? `<section class="ap-sec"><h2>비슷한 작품</h2><div class="ap-near">${near.map(x => `<a href="../${x.id}/">${icon(x, r)}<b>${E(x.title)}</b></a>`).join('')}</div></section>` : ''}
    </div>
    <aside class="ap-side">
      ${(files.length ? '<a class="btn btn-ink" href="#files">도안 내려받기</a>' : tryBtn(w, r, 'btn-ink')) || `<p class="ap-wait">${w.soon}이에요. 만드는 방법은 먼저 볼 수 있어요.</p>`}
      <a class="btn btn-hl" href="make/">따라 만들어보기</a>
      <dl><dt>만든 사람</dt><dd>${E(w.by)}</dd><dt>누가 쓰나</dt><dd>${E(w.who)}</dd><dt>기기</dt><dd>${E(w.device)}</dd>${w.cost ? `<dt>비용</dt><dd>${E(w.cost)}</dd>` : ''}</dl>
    </aside>
  </div>
</div>`
  }));

  /* 따라 만들어보기: 표지 → 준비물 → 단계 → 마무리 */
  const R = '../../../', total = m.steps.length;
  const cover = w.shots ? img(R, 'assets/works/' + w.shots[0][0], w.shots[0][1], 1) : doodle(w.icon || 'game');
  const say = s => s ? `<div class="mk-say"><div><b>붙여 넣을 말</b><button type="button" class="mk-copy">복사하기</button></div><pre>${E(s)}</pre></div>` : '';
  const step = (s, i) => {
    const own = `assets/make/${w.id}/${i + 1}.webp`, f = fs.existsSync(at(own)) ? own : s.img ? 'assets/works/' + s.img : '';
    return `<section class="mk-slide" aria-label="${i + 1}단계"><div class="mk-l"><span class="mk-no">${i + 1}<small>/${total}</small></span><h2>${E(s.t)}</h2><p>${E(s.p)}</p>
      <div class="mk-ok"><b>이렇게 되면 다음으로</b><ul>${s.ok.map(o => `<li>${E(o)}</li>`).join('')}</ul></div>${s.stuck ? `<div class="mk-stuck"><b>막히면</b><p>${E(s.stuck)}</p></div>` : ''}</div>
      <div class="mk-r">${f ? `<figure>${img(R, f, s.t + ' 화면')}</figure>` : s.cap ? `<div class="mk-cap" hidden data-cap="${E(s.cap)}"></div>` : ''}${say(s.say)}</div></section>`.replace(/<div class="mk-r"><\/div>/, '');
  };
  write(`works/${w.id}/make/index.html`, page({
    r: R, title: `${m.title} 따라 만들어보기`, desc: m.lead, url: `works/${w.id}/make/`, ogimg: ogOf(w), cls: 'mk', scripts: `<script src="${R}assets/make.js"></script>\n`,
    body: `<div class="wrap">
  <nav class="crumb"><a href="../">${E(w.title)}</a> / 따라 만들어보기</nav>
  <div class="mk-deck" id="deck">
    <section class="mk-slide mk-cover" aria-label="표지"><div class="mk-l"><span class="mk-kind">따라 만들어보기</span><h1>${E(m.title)}</h1><p>${E(m.lead)}</p></div><div class="mk-r"><figure class="c-${w.color}${w.shots && w.shots[0][2] ? ' phone' : ''}">${cover}<figcaption>우리 집 작품, ${E(w.title)}</figcaption></figure></div></section>
    <section class="mk-slide" aria-label="준비물"><div class="mk-l"><h2>준비물</h2><ul class="mk-need">${m.need.map(n => `<li>${E(n)}</li>`).join('')}</ul></div><div class="mk-r"><div class="mk-flow"><b>오늘 할 순서</b><ol>${m.steps.map(s => `<li>${E(s.t)}</li>`).join('')}</ol></div></div></section>
    ${m.steps.map(step).join('\n    ')}
    <section class="mk-slide mk-end" aria-label="마무리"><div class="mk-l"><h2>다 만들었다면</h2><div class="mk-ask"><b>아이에게 물어보세요</b><ul>${m.ask.map(a => `<li>${E(a)}</li>`).join('')}</ul></div></div><div class="mk-r"><div class="mk-flow"><b>더 해 보고 싶다면</b><ul>${m.more.map(a => `<li>${E(a)}</li>`).join('')}</ul></div><div class="mk-go"><a class="btn btn-ink" href="../">${E(w.title)} 보기</a><a class="btn btn-line" href="${R}learn.html#make">다른 것 만들어보기</a></div></div></section>
  </div>
  <div class="mk-bar" id="bar" hidden><button type="button" class="btn btn-line" id="prev">이전</button><div><i><b id="fill"></b></i><span id="where" role="status"></span></div><button type="button" class="btn btn-ink" id="next">다음</button></div>
  <button type="button" class="mk-all" id="all" hidden>한 번에 펼쳐 보기</button>
</div>`
  }));
}

/* 작품 목록 */
const count = (k, v) => W.filter(w => !v || w[k] === v).length, uniq = k => [...new Set(W.map(w => w[k]))];
between('works.html', '필터', [['cat', '어떤 작품'], ['who', '누가 쓰나']].map(([k, t]) => `<div role="group" aria-label="${t}"><h2>${t}</h2><div class="ap-opt">${['', ...uniq(k)].map(v => `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${!v}">${v || '전체'}<span>${count(k, v)}</span></button>`).join('')}</div></div>`).join('\n'));
between('works.html', '작품', W.map(w => `<article class="ap-card" data-cat="${w.cat}" data-who="${w.who}">${icon(w, '')}<div class="tt"><h3><a href="works/${w.id}/">${E(w.title)}</a></h3><p>${E(w.by)}</p></div><p class="one">${E(w.desc)}</p><div class="ap-tags"><span>${w.cat}</span><span>${w.who}</span></div><div class="foot"><a href="works/${w.id}/make/">따라 만들어보기</a>${w.url ? `<a class="go" href="${w.url}"${out(w.url) ? ' target="_blank" rel="noopener"' : ''} aria-label="${E(w.title)} ${w.files ? '도안 받기' : '써 보기'}">${w.files ? '도안 받기' : '써 보기'}</a>` : `<span>${w.soon}</span>`}</div></article>`).join('\n'));
/* 배우기의 따라 만들어보기: 처음 할 것을 맨 앞에 */
const M = [...W].sort((a, b) => (b.make.first || 0) - (a.make.first || 0));
between('learn.html', '따라 만들어보기', M.map(w => `<a class="mk-item" href="works/${w.id}/make/">${icon(w, '')}<div><h3>${E(w.make.title)}</h3><p>${w.make.first ? '처음이라면 여기부터' : `${E(w.title)}에서 출발해요`}</p></div><span>${w.make.steps.length}단계</span></a>`).join('\n'));
/* 사이트맵: 작품 주소만 다시 써요 */
let sm = fs.readFileSync(at('sitemap.xml'), 'utf8').split('\n').filter(l => !/\/work\.html<|\/works\/[^<]/.test(l));
const k = sm.findIndex(l => l.includes('/works.html<')); sm[k] = `  <url><loc>${SITE}works.html</loc><lastmod>${TODAY}</lastmod></url>`;
sm.splice(k + 1, 0, ...W.flatMap(w => [`works/${w.id}/`, `works/${w.id}/make/`]).map(u => `  <url><loc>${SITE}${u}</loc><lastmod>${TODAY}</lastmod></url>`));
fs.writeFileSync(at('sitemap.xml'), sm.join('\n'));
console.log(`작품 ${W.length}개, 화면 ${W.length * 2}개`);
