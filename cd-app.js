/* Cyber Decoded site script v2. No build step, no dependencies. */
(function(){
"use strict";
var CFG = window.CD_CONFIG || {};
var $ = function(s, r){ return (r||document).querySelector(s); };
var $$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
var DATA = [];
try { DATA = JSON.parse(($('#cd-data')||{}).textContent || '[]'); } catch(e) {}
var store = {
  get: function(k){ try { return localStorage.getItem(k); } catch(e){ return null; } },
  set: function(k,v){ try { localStorage.setItem(k,v); } catch(e){} },
  sget: function(k){ try { return sessionStorage.getItem(k); } catch(e){ return null; } },
  sset: function(k,v){ try { sessionStorage.setItem(k,v); } catch(e){} }
};
function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function fmt(n){ if (n == null || isNaN(n)) return ''; if (n >= 10000) return Math.round(n/1000) + 'k'; if (n >= 1000) return (n/1000).toFixed(1).replace('.0','') + 'k'; return String(n); }

/* ---------- toast ---------- */
var toastEl;
function toast(msg){
  if (!toastEl){ toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role','status'); document.body.appendChild(toastEl); }
  toastEl.innerHTML = '<span style="color:var(--gold)">&#10022;</span> ' + esc(msg);
  toastEl.classList.add('show'); clearTimeout(toastEl._t);
  toastEl._t = setTimeout(function(){ toastEl.classList.remove('show'); }, 2400);
}

/* ---------- theme ---------- */
function setTheme(t){ document.documentElement.setAttribute('data-theme', t); store.set('cd-theme', t); var m = $('meta[name="theme-color"]'); if (m) m.content = t === 'light' ? '#F7F4EE' : '#060A14'; }
$$('[data-theme-toggle]').forEach(function(b){ b.addEventListener('click', function(){ setTheme(document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light'); }); });

/* ---------- header, progress, to-top ---------- */
var top = $('.top'), prog = $('.progress'), totop = $('.totop');
function onScroll(){
  var y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
  if (top) top.classList.toggle('scrolled', y > 10);
  var p = h > 0 ? Math.min(1, y / h) : 0;
  if (prog) prog.style.transform = 'scaleX(' + p + ')';
  if (totop){ totop.classList.toggle('show', y > 800); totop.style.setProperty('--o', 138 - 138 * p); }
}
addEventListener('scroll', onScroll, {passive:true}); onScroll();
if (totop) totop.addEventListener('click', function(){ scrollTo({top:0, behavior: RM ? 'auto' : 'smooth'}); });

/* active nav link */
var navLinks = $$('.nav a[href^="#"], .nav a[href^="./#"]');
if (navLinks.length && 'IntersectionObserver' in window){
  var secObs = new IntersectionObserver(function(es){
    es.forEach(function(e){ if (e.isIntersecting){ navLinks.forEach(function(a){ a.classList.toggle('on', a.getAttribute('href').replace('./','') === '#' + e.target.id); }); } });
  }, {rootMargin:'-45% 0px -50% 0px'});
  navLinks.forEach(function(a){ var s = document.getElementById(a.getAttribute('href').replace('./#','').replace('#','')); if (s) secObs.observe(s); });
}

/* mobile sheet */
var sheet = $('.sheet');
$$('[data-menu]').forEach(function(b){ b.addEventListener('click', function(){ if (sheet) sheet.classList.toggle('open'); }); });
if (sheet) $$('a', sheet).forEach(function(a){ a.addEventListener('click', function(){ sheet.classList.remove('open'); }); });

/* ---------- reveal + split text ---------- */
$$('.split').forEach(function(el){
  var i = 0;
  (function walk(node){
    Array.prototype.slice.call(node.childNodes).forEach(function(n){
      if (n.nodeType === 3){
        var frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function(w){
          if (!w) return;
          if (/^\s+$/.test(w)){ frag.appendChild(document.createTextNode(' ')); return; }
          var o = document.createElement('span'); o.className = 'w';
          var s = document.createElement('span'); s.textContent = w; s.style.setProperty('--i', i++);
          o.appendChild(s); frag.appendChild(o);
        });
        n.parentNode.replaceChild(frag, n);
      } else if (n.nodeType === 1 && !n.classList.contains('rotator')){
        if (n.classList.contains('serif') || n.classList.contains('gold')){
          var o = document.createElement('span'); o.className = 'w';
          var s = document.createElement('span'); s.style.setProperty('--i', i++);
          n.parentNode.insertBefore(o, n); s.appendChild(n); o.appendChild(s);
        } else walk(n);
      }
    });
  })(el);
});
if ('IntersectionObserver' in window && !RM){
  var rvObs = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); rvObs.unobserve(e.target); } }); }, {rootMargin:'0px 0px -8% 0px'});
  $$('.rv, .split, .step').forEach(function(el){ rvObs.observe(el); });
} else { $$('.rv, .split, .step').forEach(function(el){ el.classList.add('in'); }); }

/* ---------- hero: rotating words ---------- */
$$('.rotator').forEach(function(r){
  var items = $$('span', r); if (items.length < 2 || RM) { if (items[0]) items[0].classList.add('on'); return; }
  var i = 0; items[0].classList.add('on');
  setInterval(function(){ var a = items[i]; a.classList.remove('on'); a.classList.add('out'); setTimeout(function(){ a.classList.remove('out'); }, 700); i = (i + 1) % items.length; items[i].classList.add('on'); }, 2200);
});

/* ---------- count-up stats ---------- */
$$('[data-count]').forEach(function(el){
  var end = parseFloat(el.getAttribute('data-count')), suf = el.getAttribute('data-suffix') || '';
  if (RM){ el.textContent = end + suf; return; }
  var o = new IntersectionObserver(function(es){ if (!es[0].isIntersecting) return; o.disconnect();
    var t0 = performance.now(); (function f(t){ var p = Math.min(1, (t - t0) / 1600), e = 1 - Math.pow(1 - p, 4); el.textContent = Math.round(end * e) + suf; if (p < 1) requestAnimationFrame(f); })(t0); });
  o.observe(el);
});

/* ---------- hero: network canvas ---------- */
(function(){
  var cv = $('#net'); if (!cv) return;
  var ctx = cv.getContext('2d'), W, H, dpr, nodes = [], packets = [], mouse = {x:-1e4, y:-1e4}, running = true, last = 0;
  function colors(){ var light = document.documentElement.getAttribute('data-theme') === 'light';
    return light ? {dot:'rgba(20,30,60,.35)', line:'20,30,60', gold:'168,116,31', red:'224,39,58', blue:'31,111,214'} : {dot:'rgba(200,215,255,.55)', line:'150,170,220', gold:'247,212,138', red:'255,77,94', blue:'77,163,255'}; }
  function size(){ dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
    var n = Math.max(28, Math.min(90, Math.round(W * H / 17000))); nodes = [];
    for (var i = 0; i < n; i++) nodes.push({x: Math.random()*W, y: Math.random()*H, vx:(Math.random()-.5)*.25, vy:(Math.random()-.5)*.25, r: Math.random()*1.6+0.8, hot:0, kind: Math.random() < .12 ? 'gold' : (Math.random() < .1 ? 'red' : 'n')}); }
  function near(a, max){ var out = []; nodes.forEach(function(b){ if (a !== b){ var d = Math.hypot(a.x-b.x, a.y-b.y); if (d < max) out.push(b); } }); return out; }
  function spawn(){ var a = nodes[Math.floor(Math.random()*nodes.length)]; var nb = near(a, 170); if (!nb.length) return; var b = nb[Math.floor(Math.random()*nb.length)]; packets.push({a:a, b:b, t:0, c: Math.random() < .55 ? 'red' : 'gold'}); }
  function draw(ts){
    if (!running) return; var dt = Math.min(50, ts - last || 16); last = ts; var C = colors();
    ctx.clearRect(0,0,W,H);
    var MAX = 150;
    for (var i = 0; i < nodes.length; i++){
      var a = nodes[i];
      if (!RM){ a.x += a.vx * dt/16; a.y += a.vy * dt/16; if (a.x < 0 || a.x > W) a.vx *= -1; if (a.y < 0 || a.y > H) a.vy *= -1; }
      var md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (md < 160 && !RM){ a.x += (a.x - mouse.x) / md * .35; a.y += (a.y - mouse.y) / md * .35; }
      for (var j = i + 1; j < nodes.length; j++){
        var b = nodes[j], d = Math.hypot(a.x-b.x, a.y-b.y);
        if (d < MAX){ var al = (1 - d/MAX) * .22 + (md < 180 ? .12 : 0); ctx.strokeStyle = 'rgba(' + C.line + ',' + al + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke(); }
      }
    }
    nodes.forEach(function(a){
      a.hot = Math.max(0, a.hot - dt/900);
      var col = a.kind === 'gold' ? 'rgba(' + C.gold + ',.9)' : a.kind === 'red' ? 'rgba(' + C.red + ',.85)' : C.dot;
      if (a.hot > 0){ ctx.fillStyle = 'rgba(' + (a.hotc || C.gold) + ',' + a.hot*.35 + ')'; ctx.beginPath(); ctx.arc(a.x,a.y, 4 + 18*(1-a.hot), 0, 7); ctx.fill(); }
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(a.x, a.y, a.r + (a.kind !== 'n' ? .8 : 0), 0, 7); ctx.fill();
    });
    packets = packets.filter(function(p){
      p.t += dt / 1300; var x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t, c = C[p.c];
      var g = ctx.createRadialGradient(x,y,0,x,y,10); g.addColorStop(0,'rgba(' + c + ',1)'); g.addColorStop(1,'rgba(' + c + ',0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x,y,10,0,7); ctx.fill();
      ctx.strokeStyle = 'rgba(' + c + ',.55)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(p.a.x,p.a.y); ctx.lineTo(x,y); ctx.stroke();
      if (p.t >= 1){ p.b.hot = 1; p.b.hotc = c; return false; } return true;
    });
    if (!RM && Math.random() < dt/520) spawn();
    if (!RM) requestAnimationFrame(draw);
  }
  size(); requestAnimationFrame(draw);
  addEventListener('resize', function(){ size(); if (RM) requestAnimationFrame(draw); });
  cv.parentElement.addEventListener('pointermove', function(e){ var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  cv.parentElement.addEventListener('pointerleave', function(){ mouse.x = mouse.y = -1e4; });
  new IntersectionObserver(function(es){ var v = es[0].isIntersecting; if (v && !running && !RM){ running = true; requestAnimationFrame(draw); } running = v || RM; }).observe(cv);
})();

/* ---------- hero: 3D cover stack ---------- */
(function(){
  var st = $('.stack'); if (!st) return;
  var cards = $$('.card3d', st), dots = $$('.dots button', st), tag = $('.tag', st), i = 0, timer, rx = 0, ry = 0;
  function lay(){
    cards.forEach(function(c, k){
      var p = (k - i + cards.length) % cards.length;
      var tf = 'rotateY(' + (-10 + ry) + 'deg) rotateX(' + (4 + rx) + 'deg) translate3d(' + (p*28) + 'px,' + (-p*24) + 'px,' + (-p*90) + 'px) scale(' + (1 - p*.035) + ')';
      c.style.transform = tf; c.style.zIndex = 10 - p; c.style.opacity = p > 2 ? 0 : 1 - p*.22; c.style.filter = p ? 'brightness(' + (1 - p*.22) + ')' : 'none';
      c.setAttribute('tabindex', p ? '-1' : '0'); c.setAttribute('aria-hidden', p ? 'true' : 'false');
    });
    dots.forEach(function(d, k){ d.classList.toggle('on', k === i); });
    var c = cards[i]; if (tag && c){ tag.href = c.getAttribute('href'); $('b', tag).textContent = c.getAttribute('data-title'); $('small', tag).textContent = c.getAttribute('data-label'); }
  }
  function go(n){ i = (n + cards.length) % cards.length; lay(); }
  function auto(){ clearInterval(timer); if (!RM) timer = setInterval(function(){ go(i + 1); }, 4800); }
  dots.forEach(function(d, k){ d.addEventListener('click', function(){ go(k); auto(); }); });
  var hero = st.closest('.hero') || st;
  hero.addEventListener('pointermove', function(e){ if (RM || e.pointerType !== 'mouse') return; var r = hero.getBoundingClientRect(); ry = ((e.clientX - r.left) / r.width - .5) * 14; rx = -((e.clientY - r.top) / r.height - .5) * 10; lay(); });
  hero.addEventListener('pointerleave', function(){ rx = ry = 0; lay(); });
  lay(); auto();
})();

/* ---------- card glow + tilt ---------- */
function bindCard(card){
  card.addEventListener('pointermove', function(e){
    if (e.pointerType !== 'mouse') return;
    var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    card.style.setProperty('--mx', x*100 + '%'); card.style.setProperty('--my', y*100 + '%');
    if (!RM) card.style.transform = 'perspective(900px) rotateX(' + ((.5 - y) * 5) + 'deg) rotateY(' + ((x - .5) * 6) + 'deg) translateY(-4px)';
  });
  card.addEventListener('pointerleave', function(){ card.style.transform = ''; });
}
$$('.card').forEach(bindCard);

/* ---------- "new since your last visit" ---------- */
(function(){
  var lastSeen = store.get('cd-last-visit'), now = new Date().toISOString().slice(0,10);
  if (lastSeen){ $$('[data-date-iso]').forEach(function(el){ if (el.getAttribute('data-date-iso') > lastSeen){ var img = $('.img', el); if (img && !$('.pill.new', img)){ var p = document.createElement('span'); p.className = 'pill new'; p.textContent = 'New'; img.appendChild(p); } } }); }
  store.set('cd-last-visit', now);
})();

/* ---------- archive slider ---------- */
$$('.slider').forEach(function(sl){
  var rail = $('.rail', sl), bar = $('.slider-ctl .bar i', sl.parentElement) || $('.slider-ctl .bar i');
  function upd(){ var max = rail.scrollWidth - rail.clientWidth; var vis = rail.clientWidth / rail.scrollWidth; if (bar){ bar.style.width = (vis*100) + '%'; bar.style.transform = 'translateX(' + (max > 0 ? (rail.scrollLeft / max) * ((1 - vis) / vis) * 100 : 0) + '%)'; } }
  rail.addEventListener('scroll', upd, {passive:true}); addEventListener('resize', upd); upd();
  $$('[data-slide]', sl.parentElement).forEach(function(b){ b.addEventListener('click', function(){ var card = $('.slide', rail); var w = card ? card.getBoundingClientRect().width + 22 : 320; rail.scrollBy({left: (b.getAttribute('data-slide') === 'next' ? 1 : -1) * w * (innerWidth > 900 ? 2 : 1), behavior:'smooth'}); }); });
  var down = false, sx = 0, sl0 = 0, moved = false;
  rail.addEventListener('pointerdown', function(e){ if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl0 = rail.scrollLeft; });
  addEventListener('pointermove', function(e){ if (!down) return; var dx = e.clientX - sx; if (Math.abs(dx) > 5){ moved = true; rail.classList.add('drag'); } rail.scrollLeft = sl0 - dx; });
  addEventListener('pointerup', function(){ if (!down) return; down = false; rail.classList.remove('drag'); });
  rail.addEventListener('click', function(e){ if (moved){ e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  rail.addEventListener('dragstart', function(e){ e.preventDefault(); });
});

/* ---------- library: search, filter, topic, sort ---------- */
(function(){
  var lib = $('#library'); if (!lib) return;
  var grid = $('.grid', lib), cards = $$('.card', grid), q = $('#q'), sort = $('#sort'), empty = $('.empty', lib), count = $('#libcount');
  var state = {series:'all', topic:'', q:''};
  function apply(){
    var n = 0, terms = state.q.toLowerCase().split(/\s+/).filter(Boolean);
    cards.forEach(function(c){
      var hay = c.getAttribute('data-search');
      var ok = (state.series === 'all' || c.getAttribute('data-series') === state.series) && (!state.topic || (c.getAttribute('data-topics') || '').split('|').indexOf(state.topic) > -1) && terms.every(function(t){ return hay.indexOf(t) > -1; });
      c.classList.toggle('hide', !ok); if (ok) n++;
    });
    if (empty) empty.style.display = n ? 'none' : 'block';
    if (count) count.textContent = n + (n === 1 ? ' guide' : ' guides');
  }
  function doSort(){
    var v = sort ? sort.value : 'new';
    cards.sort(function(a, b){
      if (v === 'liked') return (+b.getAttribute('data-likes') || 0) - (+a.getAttribute('data-likes') || 0);
      if (v === 'read') return (+b.getAttribute('data-views') || 0) - (+a.getAttribute('data-views') || 0);
      var A = a.getAttribute('data-date-iso'), B = b.getAttribute('data-date-iso');
      return v === 'old' ? (A < B ? -1 : 1) : (A > B ? -1 : 1);
    }).forEach(function(c){ grid.appendChild(c); });
  }
  if (q) q.addEventListener('input', function(){ state.q = q.value; apply(); });
  if (sort) sort.addEventListener('change', doSort);
  $$('.seg button', lib).forEach(function(b){ b.addEventListener('click', function(){ $$('.seg button', lib).forEach(function(x){ x.classList.remove('on'); x.setAttribute('aria-pressed','false'); }); b.classList.add('on'); b.setAttribute('aria-pressed','true'); state.series = b.getAttribute('data-series'); apply(); }); });
  function setTopic(t){ state.topic = state.topic === t ? '' : t; $$('.topic', lib).forEach(function(x){ x.classList.toggle('on', x.getAttribute('data-topic') === state.topic); }); apply(); }
  $$('.topic', lib).forEach(function(b){ b.addEventListener('click', function(){ setTopic(b.getAttribute('data-topic')); }); });
  $$('[data-goto-topic]').forEach(function(b){ b.addEventListener('click', function(){ state.topic = ''; setTopic(b.getAttribute('data-goto-topic')); lib.scrollIntoView({behavior: RM ? 'auto' : 'smooth'}); }); });
  window.CD_resort = doSort;
  apply();
})();

/* ---------- counters (likes, reads, reactions) ---------- */
var CNT = CFG.counter || {}, CNT_ON = CNT.provider === 'abacus' && CNT.base && CNT.namespace;
function cUrl(op, key){ return CNT.base.replace(/\/$/,'') + '/' + op + '/' + encodeURIComponent(CNT.namespace) + '/' + encodeURIComponent(key); }
function cGet(key){
  if (!CNT_ON) return Promise.resolve(null);
  var ck = 'cdc-' + key, cached = store.sget(ck);
  if (cached){ var o = JSON.parse(cached); if (Date.now() - o.t < 90000) return Promise.resolve(o.v); }
  return fetch(cUrl('get', key)).then(function(r){ if (r.status === 404) return {value:0}; if (!r.ok) throw 0; return r.json(); })
    .then(function(j){ var v = +j.value || 0; store.sset(ck, JSON.stringify({v:v, t:Date.now()})); return v; }).catch(function(){ return null; });
}
function cHit(key){
  if (!CNT_ON) return Promise.resolve(null);
  return fetch(cUrl('hit', key)).then(function(r){ if (!r.ok) throw 0; return r.json(); })
    .then(function(j){ var v = +j.value || 0; store.sset('cdc-' + key, JSON.stringify({v:v, t:Date.now()})); return v; }).catch(function(){ return null; });
}
function paint(sel, v){ $$(sel).forEach(function(el){ if (v == null){ el.closest('[data-hide-when-off]') ? el.closest('[data-hide-when-off]').style.display = 'none' : 0; return; } el.textContent = fmt(v); }); }

/* card counts */
var slugsOnPage = [];
$$('[data-count-slug]').forEach(function(el){ var s = el.getAttribute('data-count-slug'); if (slugsOnPage.indexOf(s) < 0) slugsOnPage.push(s); });
if (!CNT_ON) $$('[data-hide-when-off]').forEach(function(el){ el.style.display = 'none'; });
else slugsOnPage.forEach(function(s){
  cGet('like-' + s).then(function(v){ paint('[data-likes-of="' + s + '"]', v); $$('.card[data-slug="' + s + '"]').forEach(function(c){ c.setAttribute('data-likes', v || 0); }); });
  cGet('view-' + s).then(function(v){ paint('[data-views-of="' + s + '"]', v); $$('.card[data-slug="' + s + '"]').forEach(function(c){ c.setAttribute('data-views', v || 0); }); });
});

/* like buttons */
function burst(btn){
  if (RM) return; var b = document.createElement('span'); b.className = 'burst';
  var cols = ['#FF4D5E','#F7D48A','#4DA3FF','#3DDC97','#B58CFF'];
  for (var k = 0; k < 12; k++){ var i = document.createElement('i'), a = k / 12 * Math.PI * 2, d = 26 + Math.random()*18; i.style.setProperty('--x', Math.cos(a)*d + 'px'); i.style.setProperty('--y', Math.sin(a)*d + 'px'); i.style.setProperty('--c', cols[k % 5]); b.appendChild(i); }
  btn.appendChild(b); setTimeout(function(){ b.remove(); }, 800);
}
$$('[data-like]').forEach(function(btn){
  var s = btn.getAttribute('data-like'), key = 'cd-liked-' + s;
  function mark(){ $$('[data-like="' + s + '"]').forEach(function(b){ b.classList.add('on'); b.setAttribute('aria-pressed','true'); var l = $('.lbl', b); if (l) l.textContent = 'Liked'; }); }
  if (store.get(key)) mark();
  btn.addEventListener('click', function(e){
    e.preventDefault(); e.stopPropagation();
    if (store.get(key)){ toast('You already liked this guide. Thank you!'); return; }
    store.set(key, '1'); mark(); burst(btn); toast('Thanks for the like!');
    var cur = $('[data-likes-of="' + s + '"]'); var n = cur ? parseInt((cur.textContent || '0').replace(/\D/g,''), 10) || 0 : 0;
    paint('[data-likes-of="' + s + '"]', n + 1);
    cHit('like-' + s).then(function(v){ if (v != null) paint('[data-likes-of="' + s + '"]', v); });
  });
});

/* reads (edition page) */
var PAGE = document.body.getAttribute('data-slug');
if (PAGE && CNT_ON){
  var vk = 'cd-viewed-' + PAGE;
  (store.sget(vk) ? cGet('view-' + PAGE) : cHit('view-' + PAGE).then(function(v){ store.sset(vk, '1'); return v; })).then(function(v){ paint('[data-views-of="' + PAGE + '"]', v); });
}

/* quick reactions */
$$('.rx').forEach(function(b){
  var s = b.getAttribute('data-rx-slug'), k = b.getAttribute('data-rx'), key = 'cd-rx-' + s + '-' + k, out = $('.c', b);
  if (store.get(key)) b.classList.add('on');
  if (CNT_ON) cGet('rx-' + s + '-' + k).then(function(v){ if (out) out.textContent = v == null ? '' : fmt(v); });
  b.addEventListener('click', function(){
    if (store.get(key)){ toast('Already counted. Thank you!'); return; }
    store.set(key, '1'); b.classList.add('on'); burst(b); toast('Thanks for your feedback!');
    if (out) out.textContent = fmt((parseInt(out.textContent.replace(/\D/g,''),10) || 0) + 1);
    cHit('rx-' + s + '-' + k).then(function(v){ if (v != null && out) out.textContent = fmt(v); });
  });
});

/* ---------- share ---------- */
$$('.share').forEach(function(wrap){
  var btn = $('[data-share-toggle]', wrap), menu = $('.share-menu', wrap); if (!btn || !menu) return;
  var url = wrap.getAttribute('data-url') || location.href, title = wrap.getAttribute('data-title') || document.title;
  var u = encodeURIComponent(url), t = encodeURIComponent(title);
  var links = { linkedin: 'https://www.linkedin.com/sharing/share-offsite/?url=' + u, x: 'https://twitter.com/intent/tweet?url=' + u + '&text=' + t, whatsapp: 'https://wa.me/?text=' + t + '%20' + u, email: 'mailto:?subject=' + t + '&body=' + t + '%0A%0A' + u };
  $$('[data-net]', menu).forEach(function(a){ a.href = links[a.getAttribute('data-net')]; });
  btn.addEventListener('click', function(e){
    e.stopPropagation();
    if (navigator.share && matchMedia('(pointer:coarse)').matches){ navigator.share({title:title, url:url}).catch(function(){}); return; }
    menu.classList.toggle('open');
  });
  var cp = $('[data-copy]', menu); if (cp) cp.addEventListener('click', function(){ (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function(){ toast('Link copied'); }, function(){ prompt('Copy this link', url); }); menu.classList.remove('open'); });
  document.addEventListener('click', function(e){ if (!wrap.contains(e.target)) menu.classList.remove('open'); });
});

/* ---------- slide viewer ---------- */
var ICON = {
  prev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
  next:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
  fs:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
};
var pdfjsP;
function loadPdfJs(){
  if (pdfjsP) return pdfjsP;
  pdfjsP = new Promise(function(res, rej){ var s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'; s.onload = function(){ window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'; res(window.pdfjsLib); }; s.onerror = rej; document.head.appendChild(s); });
  return pdfjsP;
}
$$('.viewer').forEach(function(v){
  var N = +v.getAttribute('data-slides') || 1, sprite = v.getAttribute('data-sprite'), pdf = v.getAttribute('data-pdf'), poster = v.getAttribute('data-poster'), title = v.getAttribute('data-title') || 'Slides';
  var i = 0, loaded = false, pdfDoc = null;
  v.innerHTML = '<div class="stage" tabindex="0" role="region" aria-roledescription="carousel" aria-label="' + esc(title) + ' slides">' +
    (sprite ? '<div class="strip"></div>' : '<canvas></canvas>') +
    '<img class="poster" src="' + esc(poster) + '" alt="Slide 1: ' + esc(title) + '"><span class="loader">Loading slides</span>' +
    '<button class="nav-a prev" aria-label="Previous slide">' + ICON.prev + '</button><button class="nav-a next" aria-label="Next slide">' + ICON.next + '</button></div>' +
    '<div class="bar"><span class="count" aria-live="polite"><b>1</b> / ' + N + '</span><span class="track-p"><i></i></span>' +
    '<button class="iconbtn" data-fs aria-label="Full screen">' + ICON.fs + '</button></div>' +
    '<div class="thumbs" role="tablist" aria-label="Choose a slide"></div>';
  var stage = $('.stage', v), strip = $('.strip', v), canvas = $('canvas', v), posterEl = $('.poster', v), loader = $('.loader', v), cnt = $('.count b', v), bar = $('.track-p i', v), thumbs = $('.thumbs', v);
  for (var k = 0; k < N; k++){ var tb = document.createElement('button'); tb.setAttribute('role','tab'); tb.setAttribute('aria-label','Slide ' + (k+1)); tb.setAttribute('data-k', k);
    if (!sprite){ tb.textContent = k + 1; tb.style.cssText = 'font-family:var(--f-mono);font-size:12px;color:#CDD4E5'; }
    thumbs.appendChild(tb); }
  var tbs = $$('button', thumbs);
  tbs.forEach(function(b){ b.addEventListener('click', function(){ go(+b.getAttribute('data-k')); }); });
  loader.style.display = 'none';
  function load(){
    if (loaded) return; loaded = true; loader.style.display = 'flex';
    if (sprite){
      var img = new Image(); img.decoding = 'async'; img.alt = ''; img.src = sprite;
      img.onload = function(){ strip.appendChild(img); posterEl.style.opacity = 0; loader.style.display = 'none'; setTimeout(function(){ posterEl.style.display = 'none'; }, 600);
        tbs.forEach(function(b, k){ b.style.backgroundImage = 'url("' + sprite + '")'; b.style.backgroundSize = '100% ' + (N*100) + '%'; b.style.backgroundPosition = '0 ' + (N > 1 ? k/(N-1)*100 : 0) + '%'; }); go(i, true); };
      img.onerror = function(){ loader.textContent = 'Slides unavailable, use the PDF'; };
    } else if (pdf){
      loadPdfJs().then(function(lib){ return lib.getDocument(pdf).promise; }).then(function(d){ pdfDoc = d; render(i); }).catch(function(){ loader.textContent = 'Open the PDF to read all slides'; });
    }
  }
  function render(k){
    if (!pdfDoc) return; loader.style.display = 'flex';
    pdfDoc.getPage(k + 1).then(function(pg){ var vp0 = pg.getViewport({scale:1}), w = stage.clientWidth * Math.min(2, devicePixelRatio || 1), vp = pg.getViewport({scale: w / vp0.width}); canvas.width = vp.width; canvas.height = vp.height; return pg.render({canvasContext: canvas.getContext('2d'), viewport: vp}).promise; })
      .then(function(){ if (k === i){ posterEl.style.display = 'none'; loader.style.display = 'none'; } });
  }
  function go(k, instant){
    i = Math.max(0, Math.min(N - 1, k));
    if (strip){ if (instant) strip.style.transition = 'none'; strip.style.transform = 'translateY(' + (-i * 100 / N) + '%)'; if (instant){ strip.offsetHeight; strip.style.transition = ''; } }
    if (canvas) render(i);
    if (!loaded && i > 0) load();
    cnt.textContent = i + 1; bar.style.width = ((i + 1) / N * 100) + '%';
    tbs.forEach(function(b, x){ b.classList.toggle('on', x === i); b.setAttribute('aria-selected', x === i); });
    var t = tbs[i]; if (t && thumbs.scrollWidth > thumbs.clientWidth) thumbs.scrollTo({left: t.offsetLeft - thumbs.clientWidth/2 + t.clientWidth/2, behavior: instant ? 'auto' : 'smooth'});
  }
  $('.prev', v).addEventListener('click', function(e){ e.stopPropagation(); go(i - 1); });
  $('.next', v).addEventListener('click', function(e){ e.stopPropagation(); go(i + 1); });
  stage.addEventListener('keydown', function(e){ if (e.key === 'ArrowRight'){ go(i + 1); e.preventDefault(); } if (e.key === 'ArrowLeft'){ go(i - 1); e.preventDefault(); } });
  var sx = null, sy = 0;
  stage.addEventListener('pointerdown', function(e){ sx = e.clientX; sy = e.clientY; load(); });
  stage.addEventListener('pointerup', function(e){ if (sx == null) return; var dx = e.clientX - sx, dy = e.clientY - sy; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(i + (dx < 0 ? 1 : -1)); sx = null; });
  function fs(on){ v.classList.toggle('fs', on); document.body.style.overflow = on ? 'hidden' : ''; $('[data-fs]', v).innerHTML = on ? ICON.x : ICON.fs; if (on){ load(); stage.focus(); } if (canvas) setTimeout(function(){ render(i); }, 50); }
  $('[data-fs]', v).addEventListener('click', function(){ fs(!v.classList.contains('fs')); });
  document.addEventListener('keydown', function(e){ if (v.classList.contains('fs')){ if (e.key === 'Escape') fs(false); if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); } });
  $$('[data-open-viewer="' + v.id + '"]').forEach(function(b){ b.addEventListener('click', function(e){ e.preventDefault(); fs(true); }); });
  if ('IntersectionObserver' in window){ var lo = new IntersectionObserver(function(es){ if (es[0].isIntersecting){ load(); lo.disconnect(); } }, {rootMargin:'400px'}); lo.observe(v); } else load();
  go(0, true);
});

/* ---------- method timeline line ---------- */
(function(){
  var steps = $('.steps'); if (!steps) return; var line = $('.line', steps);
  function f(){ var r = steps.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight * .75 - r.top) / (r.height + innerHeight * .2))); steps.style.setProperty('--p', p); }
  addEventListener('scroll', f, {passive:true}); f();
})();

/* ---------- command palette ---------- */
(function(){
  if (!DATA.length) return;
  var pal = document.createElement('div'); pal.className = 'palette'; pal.setAttribute('role','dialog'); pal.setAttribute('aria-label','Search guides');
  pal.innerHTML = '<div class="box"><input type="search" placeholder="Search guides, companies, topics..." aria-label="Search"><ul role="listbox"></ul><div class="hint"><span>&uarr;&darr; to move</span><span>Enter to open</span><span>Esc to close</span></div></div>';
  document.body.appendChild(pal);
  var inp = $('input', pal), ul = $('ul', pal), sel = 0, items = [];
  var base = document.body.getAttribute('data-root') || './';
  var actions = [
    {t:'Toggle light / dark theme', s:'Action', run:function(){ setTheme(document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light'); }},
    {t:'Get new editions', s:'Subscribe', href: base + '#subscribe'},
    {t:'About Sakthibalan K', s:'About', href: base + '#about'},
    {t:'Follow on LinkedIn', s:'External', href: CFG.linkedin || '#', ext:true}
  ];
  function hl(s, terms){ var o = esc(s); terms.forEach(function(t){ if (t.length > 1) o = o.replace(new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&') + ')','ig'), '<mark>$1</mark>'); }); return o; }
  function draw(){
    var terms = inp.value.toLowerCase().split(/\s+/).filter(Boolean);
    items = DATA.filter(function(d){ var h = (d.title + ' ' + d.summary + ' ' + (d.tags||[]).join(' ') + ' ' + (d.topics||[]).join(' ') + ' ' + d.series + ' ' + d.date).toLowerCase(); return terms.every(function(t){ return h.indexOf(t) > -1; }); })
      .map(function(d){ return {t:d.title, s:d.series + ' · ' + d.date, href: base + d.slug, img: base + d.cover}; });
    if (!terms.length) items = items.concat(actions); else items = items.concat(actions.filter(function(a){ return a.t.toLowerCase().indexOf(terms[0]) > -1; }));
    sel = Math.min(sel, Math.max(0, items.length - 1));
    ul.innerHTML = items.length ? items.map(function(it, k){ return '<li class="' + (k === sel ? 'sel' : '') + '" role="option"><a href="' + esc(it.href || '#') + '"' + (it.ext ? ' target="_blank" rel="noopener"' : '') + ' data-k="' + k + '">' + (it.img ? '<img src="' + esc(it.img) + '" alt="">' : '<span class="iconbtn" style="width:40px;height:40px">&#10022;</span>') + '<span><b>' + hl(it.t, terms) + '</b><small>' + esc(it.s) + '</small></span></a></li>'; }).join('') : '<li style="padding:24px;color:var(--mute);text-align:center">No guides match. Try a company name, like SAP or Binance.</li>';
    $$('a', ul).forEach(function(a){ a.addEventListener('click', function(e){ var it = items[+a.getAttribute('data-k')]; if (it.run){ e.preventDefault(); it.run(); close(); } else close(); }); });
  }
  function open(){ pal.classList.add('open'); inp.value = ''; sel = 0; draw(); setTimeout(function(){ inp.focus(); }, 10); }
  function close(){ pal.classList.remove('open'); }
  inp.addEventListener('input', function(){ sel = 0; draw(); });
  inp.addEventListener('keydown', function(e){
    if (e.key === 'ArrowDown'){ sel = Math.min(items.length - 1, sel + 1); draw(); e.preventDefault(); }
    else if (e.key === 'ArrowUp'){ sel = Math.max(0, sel - 1); draw(); e.preventDefault(); }
    else if (e.key === 'Enter'){ var a = $('li.sel a', ul); if (a) a.click(); }
  });
  pal.addEventListener('click', function(e){ if (e.target === pal) close(); });
  document.addEventListener('keydown', function(e){
    var typing = /INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName || '');
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)){ e.preventDefault(); pal.classList.contains('open') ? close() : open(); }
    else if (e.key === 'Escape') close();
  });
  $$('[data-search-open]').forEach(function(b){ b.addEventListener('click', open); });
  var mac = /Mac|iPhone|iPad/.test(navigator.platform || ''); $$('.searchbtn kbd').forEach(function(k){ k.textContent = mac ? '⌘K' : 'Ctrl K'; });
})();

/* ---------- comments ---------- */
(function(){
  var box = $('#comments'); if (!box) return; var C = CFG.comments || {}, theme = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  if (C.provider === 'cusdis' && C.cusdis && C.cusdis.appId){
    box.innerHTML = '<div id="cusdis_thread" data-host="' + esc(C.cusdis.host || 'https://cusdis.com') + '" data-app-id="' + esc(C.cusdis.appId) + '" data-page-id="' + esc(PAGE) + '" data-page-url="' + esc(location.href) + '" data-page-title="' + esc(document.title) + '" data-theme="' + theme + '"></div>';
    var s = document.createElement('script'); s.async = true; s.defer = true; s.src = (C.cusdis.host || 'https://cusdis.com') + '/js/cusdis.es.js'; document.body.appendChild(s); box.hidden = false;
  } else if (C.provider === 'giscus' && C.giscus && C.giscus.repoId){
    var g = document.createElement('script'), a = {src:'https://giscus.app/client.js','data-repo':C.giscus.repo,'data-repo-id':C.giscus.repoId,'data-category':C.giscus.category,'data-category-id':C.giscus.categoryId,'data-mapping':'pathname','data-strict':'0','data-reactions-enabled':'1','data-emit-metadata':'0','data-input-position':'top','data-theme': theme === 'light' ? 'light' : 'dark_dimmed','data-lang':'en','data-loading':'lazy',crossorigin:'anonymous'};
    Object.keys(a).forEach(function(k){ g.setAttribute(k, a[k]); }); g.async = true; box.appendChild(g); box.hidden = false;
  }
})();

/* ---------- newsletter ---------- */
$$('[data-newsletter]').forEach(function(el){
  var N = CFG.newsletter || {};
  if (N.action){
    el.innerHTML = '<form class="subform" action="' + esc(N.action) + '" method="post" target="_blank"><label class="sr" for="nl-email">Email address</label><input id="nl-email" type="email" name="' + esc(N.field || 'email') + '" placeholder="you@company.com" required autocomplete="email"><button class="btn" type="submit">Subscribe free</button></form><p class="subnote">One email when a new guide is out. Unsubscribe any time.</p>';
  }
});

/* ---------- photo + links from config ---------- */
if (CFG.photo){ $$('[data-photo]').forEach(function(p){ var img = new Image(); img.className = 'photo'; img.alt = 'Sakthibalan K'; img.onload = function(){ p.innerHTML = ''; p.appendChild(img); }; img.src = CFG.photo; }); }
if (CFG.linkedin) $$('[data-linkedin]').forEach(function(a){ if (!a.getAttribute('data-keep')) a.href = CFG.linkedin; });

/* ---------- analytics ---------- */
if (CFG.goatcounter && !/^(localhost|127\.)/.test(location.hostname)){
  var gc = document.createElement('script'); gc.async = true; gc.src = 'https://gc.zgo.at/count.js'; gc.setAttribute('data-goatcounter', 'https://' + CFG.goatcounter + '.goatcounter.com/count'); document.body.appendChild(gc);
  document.addEventListener('click', function(e){ var a = e.target.closest && e.target.closest('a[href$=".pdf"]'); if (a && window.goatcounter && goatcounter.count) goatcounter.count({path: 'download-' + a.getAttribute('href'), title: 'PDF download', event: true}); });
}
})();
