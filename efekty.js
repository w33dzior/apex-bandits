/* ============ [APEX] efekty: animacje + easter eggi ============
   Ukryte easter eggi (nie mów nikomu ;) ):
   1. Kod Konami: ↑ ↑ ↓ ↓ ← → ← → B A      → ALARM
   2. Wpisz na klawiaturze "apex"           → deszcz kasy
   3. Kliknij 5x plakat WANTED              → plakat spada
   4. Kliknij 3x logo [APEX] BANDITS        → noktowizor
   5. Kliknij taśmę policyjną               → taśma się zrywa
   6. Kłódka w stopce, kod: rok w stopce    → sejf
   7. Otwórz konsolę przeglądarki (F12)     → wiadomość dla ciekawskich
   8-10: zobacz efekty2.js
*/
(function(){
  var spokojnie = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WSZYSTKIE = 10, KLUCZ = 'apex_jajka';

  // ---------- licznik znalezionych easter eggów ----------
  function znalezione(){ try { return JSON.parse(localStorage.getItem(KLUCZ) || '[]'); } catch(e){ return []; } }
  var dymekTimer;
  function jajko(id, opis){
    var lista = znalezione();
    var nowe = lista.indexOf(id) < 0;
    if(nowe){ lista.push(id); try { localStorage.setItem(KLUCZ, JSON.stringify(lista)); } catch(e){} }
    var d = document.querySelector('.dymek') || document.body.appendChild(document.createElement('div'));
    d.className = 'dymek';
    d.innerHTML = '<b>' + (nowe ? '🥚 EASTER EGG ' : '🥚 ') + lista.length + '/' + WSZYSTKIE + '</b> ' + opis
      + (lista.length === WSZYSTKIE && nowe ? '<br>Znalazłeś wszystkie! Napisz na dc: <b>„APEX ZNA WSZYSTKIE SEKRETY”</b>' : '');
    d.style.animation = 'none'; void d.offsetWidth; d.style.animation = '';
    clearTimeout(dymekTimer); dymekTimer = setTimeout(function(){ d.remove(); }, lista.length === WSZYSTKIE && nowe ? 9000 : 4000);
  }

  // ---------- pasek postępu przewijania ----------
  var pasek = document.body.appendChild(document.createElement('div'));
  pasek.className = 'postep';
  function postep(){ var h = document.documentElement.scrollHeight - innerHeight; pasek.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%'; }
  addEventListener('scroll', postep, { passive: true }); postep();

  // ---------- licznik nagrody $ 0 -> 1 000 000 ----------
  var nagroda = document.querySelector('.wanted .reward');
  if(nagroda && !spokojnie){
    var cel = 1000000, start = null;
    nagroda.textContent = '$ 0';
    setTimeout(function(){
      requestAnimationFrame(function krok(t){
        if(!start) start = t;
        var p = Math.min((t - start) / 1800, 1), v = Math.round(cel * (1 - Math.pow(1 - p, 3)));
        nagroda.textContent = '$ ' + v.toLocaleString('pl-PL');
        if(p < 1) requestAnimationFrame(krok);
      });
    }, 600);
  }

  // ---------- plakat WANTED: 3D za myszką + 5 kliknięć = spada ----------
  var plakat = document.querySelector('.wanted');
  if(plakat){
    setTimeout(function(){ plakat.style.transitionDelay = '0s'; }, 1500);
    if(!spokojnie && matchMedia('(hover: hover)').matches){
      plakat.addEventListener('mousemove', function(e){
        var r = plakat.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        plakat.style.setProperty('--ry', (x * 18) + 'deg'); plakat.style.setProperty('--rx', (-y * 18) + 'deg');
      });
      plakat.addEventListener('mouseleave', function(){ plakat.style.setProperty('--ry', '0deg'); plakat.style.setProperty('--rx', '0deg'); });
    }
    var klik = 0, klikT;
    plakat.addEventListener('click', function(){
      klik++; clearTimeout(klikT); klikT = setTimeout(function(){ klik = 0; }, 1500);
      plakat.animate([{ rotate: '0deg' }, { rotate: '3deg' }, { rotate: '-3deg' }, { rotate: '0deg' }], { duration: 250 });
      if(klik >= 5){
        klik = 0;
        plakat.classList.add('spada');
        jajko('plakat', 'Plakat spadł. <i>Zbiegli</i> naprawdę!');
        setTimeout(function(){ plakat.classList.remove('spada'); plakat.classList.add('wraca'); }, 3000);
        setTimeout(function(){ plakat.classList.remove('wraca'); }, 4000);
      }
    });
  }

  // ---------- lasery w sekcji "Dołącz" ----------
  var dolacz = document.querySelector('.join');
  if(dolacz){
    var l = document.createElement('div'); l.className = 'lasery'; l.setAttribute('aria-hidden', 'true');
    l.innerHTML = '<div class="laser l1"></div><div class="laser l2"></div><div class="laser l3"></div>';
    dolacz.insertBefore(l, dolacz.firstChild);
    var karta = dolacz.querySelector('.card');
    if(karta){ var o = document.createElement('span'); o.className = 'ochrona'; o.textContent = '● system ochrony aktywny · najedź, żeby wyłączyć'; karta.appendChild(o);
      dolacz.addEventListener('mouseenter', function(){ o.textContent = '● system ochrony wyłączony · droga wolna'; });
      dolacz.addEventListener('mouseleave', function(){ o.textContent = '● system ochrony aktywny · najedź, żeby wyłączyć'; });
    }
  }

  // ---------- deszcz kasy ----------
  function deszczKasy(ile){
    if(spokojnie) ile = Math.min(ile, 6);
    for(var i = 0; i < ile; i++){
      (function(i){
        setTimeout(function(){
          var b = document.createElement('div');
          b.className = 'kasa';
          b.textContent = ['$100', '$500', '$1000', 'APEX'][Math.floor(Math.random() * 4)];
          b.style.left = (Math.random() * 100) + 'vw';
          b.style.animationDuration = (2.2 + Math.random() * 2.5) + 's';
          b.style.setProperty('--obr', (Math.random() * 720 - 360) + 'deg');
          document.body.appendChild(b);
          b.addEventListener('animationend', function(){ b.remove(); });
        }, i * 60);
      })(i);
    }
  }

  // ---------- taśma się zrywa ----------
  document.addEventListener('click', function(e){
    var t = e.target.closest && e.target.closest('.tape');
    if(!t || t.classList.contains('zerwana')) return;
    t.classList.add('zerwana');
    jajko('tasma', 'Zerwałeś taśmę policyjną. Teraz to już jesteś współwinny.');
    setTimeout(function(){ t.classList.remove('zerwana'); }, 3300);
  });

  // ---------- noktowizor: 3 kliknięcia w logo ----------
  var logo = document.querySelector('nav .logo');
  if(logo){
    logo.style.cursor = 'pointer';
    var lk = 0, lkT, rec;
    logo.addEventListener('click', function(){
      lk++; clearTimeout(lkT); lkT = setTimeout(function(){ lk = 0; }, 900);
      if(lk < 3) return;
      lk = 0;
      var wl = document.body.classList.toggle('noktowizor');
      if(wl){ rec = document.body.appendChild(document.createElement('div')); rec.className = 'rec'; rec.innerHTML = '<b>●</b> REC · KAMERA 03'; jajko('noktowizor', 'Noktowizor włączony. Kliknij 3x logo, żeby wyłączyć.'); }
      else if(rec){ rec.remove(); }
    });
  }

  // ---------- klawiatura: Konami + "apex" ----------
  var KONAMI = ['arrowup','arrowup','arrowdown','arrowdown','arrowleft','arrowright','arrowleft','arrowright','b','a'];
  var sekw = [], tekst = '';
  document.addEventListener('keydown', function(e){
    if(e.target.closest && e.target.closest('input, textarea, .sejf')) return;
    var k = (e.key || '').toLowerCase();
    sekw.push(k); sekw = sekw.slice(-KONAMI.length);
    if(sekw.join(',') === KONAMI.join(',')){ sekw = []; alarm(); }
    if(k.length === 1){ tekst = (tekst + k).slice(-10); if(/apex$/.test(tekst)){ tekst = ''; deszczKasy(45); jajko('apex', 'Wpisałeś APEX. Leci kasa z sejfu!'); } }
  });
  function alarm(){
    if(document.body.classList.contains('alarm')) return;
    document.body.classList.add('alarm');
    var b = document.body.appendChild(document.createElement('div'));
    b.className = 'alarm-baner'; b.innerHTML = '🚨 ALARM! 🚨<small>włamanie wykryte · APEX w budynku · uciekać!</small>';
    deszczKasy(30);
    jajko('konami', 'Kod Konami! Uruchomiłeś alarm w banku.');
    setTimeout(function(){ document.body.classList.remove('alarm'); b.remove(); }, 4500);
  }

  // ---------- sejf w stopce ----------
  var stopka = document.querySelector('footer');
  var KOD = (String((stopka && stopka.textContent.match(/20\d\d/)) || '2026'));
  if(stopka){
    var sb = document.createElement('button');
    sb.className = 'sejf-btn'; sb.type = 'button'; sb.title = 'hmm... sejf?'; sb.setAttribute('aria-label', 'Sejf');
    sb.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#ffc400" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="12" cy="12" r="4"/><path d="M12 8v1M12 15v1M8 12h1M15 12h1M3 8h-1M3 16h-1"/></svg>';
    stopka.appendChild(sb);
    sb.addEventListener('click', otworzSejf);
  }
  function otworzSejf(){
    if(document.querySelector('.okno-tlo')) return;
    var cyfry = [0, 0, 0, 0], poz = 0, otwarty = false;
    var tlo = document.body.appendChild(document.createElement('div'));
    tlo.className = 'okno-tlo';
    tlo.innerHTML = '<div class="sejf" role="dialog" aria-label="Sejf"><h3>SEJF APEX</h3><p>4 cyfry. Podpowiedź: spójrz w sam dół strony.<br><small>wpisz z klawiatury albo klikaj ▲ ▼</small></p><div class="bebny"></div>'
      + '<div class="akcje"><button class="otworz" type="button">OTWÓRZ</button><button class="zamknij" type="button">ZAMKNIJ</button></div><div class="wynik"></div></div>';
    var sejf = tlo.querySelector('.sejf'), bebny = tlo.querySelector('.bebny'), wynik = tlo.querySelector('.wynik'), spany = [];
    function zaznacz(i){ poz = (i + 4) % 4; spany.forEach(function(s, k){ s.classList.toggle('akt', k === poz); }); }
    function ustawNa(i, v){ cyfry[i] = (v + 10) % 10; var sp = spany[i]; sp.textContent = cyfry[i]; sp.classList.remove('kreci'); void sp.offsetWidth; sp.classList.add('kreci'); wynik.textContent = ''; }
    cyfry.forEach(function(_, i){
      var b = document.createElement('div'); b.className = 'beben';
      b.innerHTML = '<button type="button" aria-label="w górę">▲</button><span tabindex="0">0</span><button type="button" aria-label="w dół">▼</button>';
      var sp = b.querySelector('span'), bt = b.querySelectorAll('button'); spany.push(sp);
      bt[0].onclick = function(){ zaznacz(i); ustawNa(i, cyfry[i] + 1); };
      bt[1].onclick = function(){ zaznacz(i); ustawNa(i, cyfry[i] - 1); };
      sp.onclick = function(){ zaznacz(i); ustawNa(i, cyfry[i] + 1); };
      sp.addEventListener('wheel', function(e){ e.preventDefault(); zaznacz(i); ustawNa(i, cyfry[i] + (e.deltaY < 0 ? 1 : -1)); }, { passive: false });
      bebny.appendChild(b);
    });
    zaznacz(0);
    function zamknij(){ tlo.remove(); document.removeEventListener('keydown', klawisze, true); }
    function sprawdz(){
      if(otwarty) return;
      if(cyfry.join('') === KOD){
        otwarty = true;
        sejf.classList.add('otwarty');
        wynik.style.color = '#ffc400';
        wynik.innerHTML = 'KLIK! Sejf otwarty 💰<br>Napisz na dc hasło: <b>„SEJF OTWARTY”</b>';
        deszczKasy(50);
        jajko('sejf', 'Rozpracowałeś sejf. Prawdziwy bandyta!');
      } else {
        sejf.classList.remove('zle'); void sejf.offsetWidth; sejf.classList.add('zle');
        wynik.style.color = '#ff6b78'; wynik.textContent = 'BZZT! Zły kod.';
      }
    }
    function klawisze(e){
      var k = e.key;
      if(/^[0-9]$/.test(k)){ ustawNa(poz, +k); if(poz === 3) sprawdz(); else zaznacz(poz + 1); }
      else if(k === 'Backspace' || k === 'ArrowLeft'){ zaznacz(poz - 1); }
      else if(k === 'ArrowRight'){ zaznacz(poz + 1); }
      else if(k === 'ArrowUp'){ ustawNa(poz, cyfry[poz] + 1); }
      else if(k === 'ArrowDown'){ ustawNa(poz, cyfry[poz] - 1); }
      else if(k === 'Enter'){ sprawdz(); }
      else if(k === 'Escape'){ zamknij(); }
      else return;
      e.preventDefault(); e.stopPropagation();
    }
    document.addEventListener('keydown', klawisze, true);
    tlo.addEventListener('click', function(e){ if(e.target === tlo) zamknij(); });
    tlo.querySelector('.zamknij').onclick = zamknij;
    tlo.querySelector('.otworz').onclick = sprawdz;
  }

  window.APEX = { jajko: jajko, deszczKasy: deszczKasy };

  // ---------- konsola dla ciekawskich ----------
  try {
    console.log('%c[APEX] BANDITS', 'font:32px Impact,sans-serif;color:#ffc400;background:#111;padding:6px 14px;text-shadow:3px 3px 0 #e0202f');
    console.log('%cEj, co tu grzebiesz w kodzie? 🕵️ Skoro już jesteś: wpisz w konsoli apex() i naciśnij Enter.', 'font:14px monospace;color:#dfe6f2');
    window.apex = function(){ deszczKasy(40); jajko('konsola', 'Haker w ekipie! Znalazłeś sekret w konsoli.'); return '💰 wypłata zrealizowana'; };
  } catch(e){}
})();
