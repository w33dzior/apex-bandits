/* ============ [APEX] efekty, część 2 ============
   Nowe easter eggi:
   8.  Wpisz na klawiaturze "policja"           → przejeżdża radiowóz, wszystko się trzęsie
   9.  Nie ruszaj się przez 30 sekund           → gliny przejeżdżają obok kryjówki
   10. Kliknij 2x pieczątkę ZBIEGLI na plakacie → ZŁAPANI?
*/
(function(){
  var spokojnie = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mysz = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  var API = window.APEX || { jajko: function(){}, deszczKasy: function(){} };

  // ---------- kurz w snopach reflektorów (canvas) ----------
  var swiatla = document.querySelector('.hero .lights');
  if(swiatla && !spokojnie){
    var cv = document.createElement('canvas'); cv.className = 'kurz'; swiatla.appendChild(cv);
    var cx = cv.getContext('2d'), czastki = [], W = 0, H = 0, widac = true;
    function rozmiar(){ W = cv.width = swiatla.clientWidth; H = cv.height = swiatla.clientHeight; }
    rozmiar(); addEventListener('resize', rozmiar);
    for(var i = 0; i < 70; i++) czastki.push({ x: Math.random(), y: Math.random(), r: Math.random() * 1.8 + .4, v: Math.random() * .25 + .05, d: Math.random() * Math.PI * 2, a: Math.random() * .5 + .15 });
    if('IntersectionObserver' in window) new IntersectionObserver(function(w){ widac = w[0].isIntersecting; }).observe(swiatla);
    (function rysuj(){
      if(widac && !document.hidden){
        cx.clearRect(0, 0, W, H);
        czastki.forEach(function(c){
          c.y -= c.v / H * 2; c.d += .01; c.x += Math.sin(c.d) * .0004;
          if(c.y < 0){ c.y = 1; c.x = Math.random(); }
          cx.beginPath(); cx.arc(c.x * W, c.y * H, c.r, 0, 7);
          cx.fillStyle = 'rgba(255,236,170,' + (c.a * (.6 + .4 * Math.sin(c.d * 3))) + ')'; cx.fill();
        });
      }
      requestAnimationFrame(rysuj);
    })();
  }

  // ---------- celownik + latarka za myszką ----------
  if(mysz && !spokojnie){
    var cel = document.body.appendChild(document.createElement('div')); cel.className = 'celownik';
    var lat = document.body.appendChild(document.createElement('div')); lat.className = 'latarka';
    var mx = -200, my = -200, kx = mx, ky = my;
    addEventListener('mousemove', function(e){ mx = e.clientX; my = e.clientY; lat.style.transform = 'translate(' + mx + 'px,' + my + 'px)'; }, { passive: true });
    (function idz(){ kx += (mx - kx) * .22; ky += (my - ky) * .22; cel.style.transform = 'translate(' + kx + 'px,' + ky + 'px)'; requestAnimationFrame(idz); })();
    document.addEventListener('mouseover', function(e){ cel.classList.toggle('nad', !!(e.target.closest && e.target.closest('a, button, .wanted, .tape, .file, nav .logo, .sejf-btn'))); });
    document.addEventListener('mouseleave', function(){ mx = my = -200; });
  }

  // ---------- kliknięcia: odciski palców na papierze, iskry wszędzie indziej ----------
  var ODCISK = '<svg viewBox="0 0 44 54" fill="none" stroke="#3b2f22" stroke-width="1.3" stroke-linecap="round">'
    + '<path d="M22 50c-8-3-13-11-13-21 0-8 6-15 13-15s13 7 13 15c0 6-2 11-5 15"/><path d="M22 45c-5-3-8-9-8-16 0-5 4-10 8-10s8 5 8 10c0 4-1 7-3 10"/>'
    + '<path d="M22 40c-2-3-4-7-4-11 0-2 2-5 4-5s4 3 4 5c0 3 0 5-1 7"/><path d="M5 26C6 13 13 5 22 5s16 8 17 21"/><path d="M9 12c3-5 8-8 13-8"/><path d="M22 29v6"/></svg>';
  document.addEventListener('click', function(e){
    if(spokojnie) return;
    var papier = e.target.closest && e.target.closest('.note, .brief, .file, .wanted');
    if(papier && !e.target.closest('button, a')){
      var r = papier.getBoundingClientRect(), o = document.createElement('div');
      o.className = 'odcisk'; o.innerHTML = ODCISK;
      o.style.left = (e.clientX - r.left - 22) + 'px'; o.style.top = (e.clientY - r.top - 27) + 'px';
      o.style.rotate = (Math.random() * 50 - 25) + 'deg';
      papier.appendChild(o); setTimeout(function(){ o.remove(); }, 3600);
      return;
    }
    if(e.target.closest && e.target.closest('input, textarea, select, .okno-tlo')) return;
    var f = document.createElement('div'); f.className = 'fala'; f.style.left = e.clientX + 'px'; f.style.top = e.clientY + 'px';
    document.body.appendChild(f); setTimeout(function(){ f.remove(); }, 550);
    for(var i = 0; i < 8; i++){
      var s = document.createElement('div'), kat = i / 8 * Math.PI * 2 + Math.random() * .4, dl = 30 + Math.random() * 30;
      s.className = 'iskra'; s.style.left = (e.clientX - 3) + 'px'; s.style.top = (e.clientY - 3) + 'px';
      s.style.setProperty('--dx', Math.cos(kat) * dl + 'px'); s.style.setProperty('--dy', Math.sin(kat) * dl + 'px');
      if(i % 2) s.style.background = '#ff3b4b';
      document.body.appendChild(s); (function(s){ setTimeout(function(){ s.remove(); }, 650); })(s);
    }
  });

  // ---------- nagłówki się "odszyfrowują" ----------
  var ZNAKI = '#$%&@!?*/\\<>01APEX';
  function dekoduj(el){
    if(el.dataset.dekod) return; el.dataset.dekod = '1';
    var cel = el.textContent, klatka = 0, dlugosc = cel.length;
    el.classList.add('dekod');
    var t = setInterval(function(){
      klatka++;
      var gotowe = Math.floor(klatka / 2);
      el.textContent = cel.split('').map(function(z, i){ return (i < gotowe || z === ' ') ? z : ZNAKI[Math.floor(Math.random() * ZNAKI.length)]; }).join('');
      if(gotowe >= dlugosc){ clearInterval(t); el.textContent = cel; el.classList.remove('dekod'); }
    }, 40);
  }
  if(!spokojnie && 'IntersectionObserver' in window){
    var obsH = new IntersectionObserver(function(w){ w.forEach(function(x){ if(x.isIntersecting){ obsH.unobserve(x.target); setTimeout(function(){ dekoduj(x.target); }, 150); } }); }, { threshold: .6 });
    document.querySelectorAll('.head h2').forEach(function(h){ obsH.observe(h); });
  }

  // ---------- magnetyczne przyciski ----------
  if(mysz && !spokojnie){
    document.querySelectorAll('.btn').forEach(function(b){
      b.addEventListener('mousemove', function(e){ var r = b.getBoundingClientRect(); b.style.translate = ((e.clientX - r.left - r.width / 2) * .25) + 'px ' + ((e.clientY - r.top - r.height / 2) * .35) + 'px'; });
      b.addEventListener('mouseleave', function(){ b.style.translate = ''; });
    });
  }

  // ---------- teczki: 3D + skaner (teczki ładują się później, więc pilnujemy listy) ----------
  function teczki(){
    document.querySelectorAll('#crew .file').forEach(function(f){
      if(f.dataset.fx) return; f.dataset.fx = '1';
      var s = document.createElement('span'); s.className = 'skan'; f.appendChild(s);
      if(!mysz || spokojnie) return;
      f.addEventListener('mousemove', function(e){ var r = f.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        f.style.transform = 'perspective(800px) rotateY(' + (x * 12) + 'deg) rotateX(' + (-y * 12) + 'deg) translateY(-4px)'; });
      f.addEventListener('mouseleave', function(){ f.style.transform = ''; });
    });
  }
  var crew = document.getElementById('crew');
  if(crew){ teczki(); new MutationObserver(teczki).observe(crew, { childList: true }); }

  // ---------- paralaksa w nagłówku ----------
  var hero = document.querySelector('.hero'), h1 = hero && hero.querySelector('h1');
  if(hero && h1 && mysz && !spokojnie){
    hero.addEventListener('mousemove', function(e){ var r = hero.getBoundingClientRect(); h1.style.translate = (((e.clientX - r.left) / r.width - .5) * -16) + 'px ' + (((e.clientY - r.top) / r.height - .5) * -10) + 'px'; });
    hero.addEventListener('mouseleave', function(){ h1.style.translate = ''; });
  }

  // ---------- tytuł karty, gdy ktoś wyjdzie ----------
  var tytul = document.title;
  document.addEventListener('visibilitychange', function(){ document.title = document.hidden ? '🚨 Wracaj! Gliny jadą...' : tytul; });

  // ---------- radiowóz ----------
  var jedzie = false;
  function radiowoz(){
    if(jedzie) return; jedzie = true;
    var w = document.createElement('div'); w.className = 'radiowoz'; w.innerHTML = '<span>🚓</span>';
    document.body.appendChild(w); document.body.classList.add('poscig');
    setTimeout(function(){ w.remove(); document.body.classList.remove('poscig'); jedzie = false; }, 3700);
  }

  // ---------- egg 8: wpisz "policja" ----------
  var bufor = '';
  document.addEventListener('keydown', function(e){
    if(e.target.closest && e.target.closest('input, textarea, .sejf')) return;
    if((e.key || '').length !== 1) return;
    bufor = (bufor + e.key.toLowerCase()).slice(-12);
    if(/policja$/.test(bufor)){ bufor = ''; radiowoz(); API.jajko('policja', 'Wezwałeś policję?! Radiowóz w drodze, rozbiegać się!'); }
  });

  // ---------- egg 9: 30 sekund bez ruchu ----------
  var bezRuchu, dymekCiszy;
  function ruch(){
    clearTimeout(bezRuchu);
    if(dymekCiszy){ dymekCiszy.remove(); dymekCiszy = null; }
    bezRuchu = setTimeout(function(){
      dymekCiszy = document.body.appendChild(document.createElement('div'));
      dymekCiszy.className = 'cisza'; dymekCiszy.textContent = '🤫 Cicho... gliny przejeżdżają obok kryjówki...';
      radiowoz();
      setTimeout(function(){ if(dymekCiszy){ dymekCiszy.remove(); dymekCiszy = null; } API.jajko('cisza', 'Siedziałeś cicho 30 sekund. Gliny cię nie zauważyły.'); }, 3800);
    }, 30000);
  }
  ['mousemove', 'keydown', 'scroll', 'touchstart', 'click'].forEach(function(ev){ addEventListener(ev, ruch, { passive: true }); });
  ruch();

  // ---------- egg 10: 2x klik w pieczątkę ZBIEGLI ----------
  var piecz = document.querySelector('.wanted .stamp');
  if(piecz){
    piecz.style.pointerEvents = 'auto'; piecz.style.cursor = 'pointer';
    piecz.addEventListener('dblclick', function(e){
      e.stopPropagation();
      piecz.textContent = 'ZŁAPANI?'; piecz.classList.remove('zlapani'); void piecz.offsetWidth; piecz.classList.add('zlapani');
      API.jajko('pieczatka', 'ZŁAPANI? Nigdy w życiu. Zaraz wracamy do „ZBIEGLI”.');
      setTimeout(function(){ piecz.textContent = 'ZBIEGLI'; piecz.classList.remove('zlapani'); void piecz.offsetWidth; piecz.classList.add('zlapani'); }, 2500);
    });
  }
})();
