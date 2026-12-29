/* 따라 만들어보기: 한 장씩 넘겨 보기, 붙여 넣을 말 복사 */
(function(){
  var $ = function(i){ return document.getElementById(i); }, deck = $('deck'), S = [].slice.call(deck.querySelectorAll('.mk-slide')), cur = 0, flat = false;
  // 주소 뒤에 ?draft=1 을 붙이면 아직 캡처가 없는 자리와 찍을 화면이 보여요
  if (/[?&]draft=1/.test(location.search)) document.querySelectorAll('.mk-cap').forEach(function(c){ c.hidden = false; c.innerHTML = '<b>캡처 넣을 자리</b><span></span>'; c.lastChild.textContent = c.getAttribute('data-cap'); });
  var show = function(n, move){
    cur = Math.max(0, Math.min(S.length - 1, n));
    S.forEach(function(s, i){ s.classList.toggle('on', i === cur); });
    $('prev').disabled = !cur; $('next').disabled = cur === S.length - 1;
    $('next').textContent = cur ? '다음' : '시작하기';
    $('fill').style.width = cur / (S.length - 1) * 100 + '%';
    $('where').textContent = S[cur].getAttribute('aria-label');
    if (move) { try { history.replaceState(null, '', cur ? '#' + cur : location.pathname + location.search); } catch (e) {} var y = deck.getBoundingClientRect().top; if (y < 60) window.scrollBy({ top: y - 84, behavior: 'instant' }); }
  };
  document.body.classList.add('mk-on'); $('bar').hidden = $('all').hidden = false;
  show(parseInt(location.hash.slice(1), 10) || 0);
  $('prev').addEventListener('click', function(){ show(cur - 1, 1); });
  $('next').addEventListener('click', function(){ show(cur + 1, 1); });
  window.addEventListener('hashchange', function(){ show(parseInt(location.hash.slice(1), 10) || 0); });
  document.addEventListener('keydown', function(e){ if (flat || e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'ArrowRight') show(cur + 1, 1); if (e.key === 'ArrowLeft') show(cur - 1, 1); });
  var x0 = null, y0 = 0;
  deck.addEventListener('touchstart', function(e){ x0 = e.target.closest('pre') ? null : e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  deck.addEventListener('touchend', function(e){ if (x0 === null || flat) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 2) show(cur + (dx < 0 ? 1 : -1), 1); });
  $('all').addEventListener('click', function(){ flat = !flat; document.body.classList.toggle('mk-on', !flat); $('bar').hidden = flat; $('all').textContent = flat ? '한 장씩 보기' : '한 번에 펼쳐 보기'; if (flat) deck.scrollIntoView(); });
  deck.addEventListener('click', function(e){
    var b = e.target.closest('.mk-copy'); if (!b) return;
    var pre = b.closest('.mk-say').querySelector('pre');
    var ok = function(){ b.textContent = '복사했어요'; setTimeout(function(){ b.textContent = '복사하기'; }, 1800); };
    var hand = function(){ var r = document.createRange(); r.selectNodeContents(pre); var s = getSelection(); s.removeAllRanges(); s.addRange(r); var done = false; try { done = document.execCommand('copy'); } catch (x) {} if (done) ok(); else b.textContent = '글을 길게 눌러 복사해요'; };
    if (navigator.clipboard) navigator.clipboard.writeText(pre.textContent).then(ok, hand); else hand();
  });
})();
