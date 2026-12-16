(function(){
  // Menu mobile
  var tg=document.querySelector('.navtoggle'),nav=document.querySelector('.mainnav');
  if(tg&&nav){tg.addEventListener('click',function(){var o=document.body.classList.toggle('nav-open');tg.setAttribute('aria-expanded',o?'true':'false');});
    nav.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){document.body.classList.remove('nav-open');tg.setAttribute('aria-expanded','false');});});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&document.body.classList.contains('nav-open')){document.body.classList.remove('nav-open');tg.setAttribute('aria-expanded','false');tg.focus();}});}

  // Modulo
  var form=document.getElementById('leadform');
  if(!form)return;
  var steps=form.querySelectorAll('.formstep');
  var dots=form.querySelectorAll('.lf-steps li');
  var prev=document.getElementById('prev'),next=document.getElementById('next');
  var count=document.getElementById('stepcount');
  var cur=1;
  function syncCosa(){
    var c=form.querySelector('input[name=cosa]:checked');
    var v=c?c.value:'entrambe';
    document.getElementById('up-luce').hidden=(v==='gas');
    document.getElementById('up-gas').hidden=(v==='luce');
  }
  function bad(el,isBad){
    var box=el.closest('.field,fieldset,.drop,.check')||el;
    box.classList.toggle('invalid',isBad);
    if(el.setAttribute)el.setAttribute('aria-invalid',isBad?'true':'false');
    return !isBad;
  }
  form.addEventListener('change',function(e){
    if(e.target.name==='cosa'){syncCosa();}
    if(e.target.type==='file'){
      var f=e.target.files,out=e.target.parentNode.querySelector('.drop-f'),n=[];
      for(var i=0;i<f.length;i++)n.push(f[i].name);
      out.textContent=n.length?n.join(', '):'';
      e.target.closest('.drop').classList.toggle('ok',n.length>0);
    }
    var bx=e.target.closest('.invalid');if(bx)bx.classList.remove('invalid');
  });
  form.addEventListener('input',function(e){var bx=e.target.closest('.invalid');if(bx)bx.classList.remove('invalid');});
  function show(n){
    cur=n;
    steps.forEach(function(s){s.classList.toggle('active',+s.dataset.step===n);});
    dots.forEach(function(d,i){d.classList.toggle('on',i===n-1);d.classList.toggle('done',i<n-1);});
    count.textContent='Passo '+n+' di 4';
    prev.hidden=(n===1);
    next.textContent=(n===4)?'Invia la richiesta':'Avanti';
  }
  function radio(name){var r=form.querySelector('input[name='+name+']');return bad(r,!form.querySelector('input[name='+name+']:checked'));}
  function filled(id){var el=document.getElementById(id);return bad(el,el.value.trim()==='');}
  function valid(n){
    var ok=true;
    if(n===1){ok=filled('tipo')&ok;ok=radio('sedi')&ok;ok=radio('cosa')&ok;}
    if(n===2){ok=filled('fornitore')&ok;ok=filled('spesa')&ok;}
    if(n===3){
      var big=false;
      ['luce','gas'].forEach(function(k){
        var box=document.getElementById('up-'+k);
        if(box.hidden)return;
        var inp=document.getElementById('file-'+k),f=inp.files,b=false;
        for(var i=0;i<f.length;i++){if(f[i].size>10*1024*1024){b=true;big=true;}}
        ok=bad(inp,!f.length||b)&ok;
      });
      document.getElementById('err-file').textContent=big?'Un file è troppo grande: massimo 10 MB.':'Mi serve la bolletta per poterla analizzare: caricala qui.';
    }
    if(n===4){
      ['azienda','comune','nome'].forEach(function(id){ok=filled(id)&ok;});
      var tel=form.tel.value.replace(/\D/g,'');ok=bad(form.tel,tel.length<9)&ok;
      ok=bad(form.email,!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.value.trim()))&ok;
      var pr=document.getElementById('privacy');ok=bad(pr,!pr.checked)&ok;
    }
    return !!ok;
  }
  next.addEventListener('click',function(){
    var err=steps[cur-1].querySelector('.err');
    if(!valid(cur)){err.classList.add('show');var f=steps[cur-1].querySelector('.invalid input,.invalid select');if(f)f.focus();return;}
    err.classList.remove('show');
    if(cur<4){show(cur+1);form.scrollIntoView({behavior:'smooth',block:'start'});return;}
    var nome=form.nome.value.trim().split(' ')[0];
    document.getElementById('thanks-title').textContent='Grazie '+nome+', la tua bolletta è arrivata.';
    form.hidden=true;document.getElementById('thanks').classList.add('show');
  });
  prev.addEventListener('click',function(){if(cur>1)show(cur-1);});
  var ref=new URLSearchParams(location.search).get('ref');
  if(ref){document.getElementById('segnalatore').value=ref;}
  syncCosa();
  show(1);
})();
document.querySelectorAll('.faq details').forEach(function(d){d.addEventListener('toggle',function(){if(d.open)document.querySelectorAll('.faq details[open]').forEach(function(o){if(o!==d)o.open=false;});});});
// Strato grafico
(function(){
  var I={
    wa:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5"/>',
    tel:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    pin:'<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    ora:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
  };
  function ic(n){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+I[n]+'</svg>';}
  // Logo
  document.querySelectorAll('.logo').forEach(function(l){l.innerHTML='<img src="img/watto-logo-'+(l.closest('footer')?'w':'t')+'.webp" width="640" height="282" alt="Watto, consulenza energetica">';l.setAttribute('aria-label','Watto, torna all\'inizio');});
  // Icone WhatsApp
  
  // Icone animate: ritardo casuale e movimento dedicato
  document.querySelectorAll('svg.i').forEach(function(sv){var u=sv.querySelector('use');if(!u)return;var n=(u.getAttribute('href')||'').replace('#i-','');sv.setAttribute('data-ico',n);var d='-'+(Math.random()*6).toFixed(2)+'s';sv.style.setProperty('--d',d);var c=sv.closest('.icon,.seg-ico');if(c)c.style.setProperty('--d',d);});
  // Nota di Enrico sulla foto dell'hero
  var hp=document.querySelector('.hero .ph');
  if(hp)hp.insertAdjacentHTML('beforeend','<div class="nota">Mandami la bolletta: te la spiego io, riga per riga.<small>Enrico</small></div>');
  // Bolletta realistica (esempio)
  var b=document.querySelector('.billgrid .bill');
  if(b){
    b.className='bill bolla';
    b.setAttribute('role','img');
    b.setAttribute('aria-label','Esempio di bolletta luce con evidenziati i cinque punti che controllo');
    b.innerHTML=
     '<div class="bolla-top"><div class="bolla-forn"><span class="bolla-marchio"></span><span><b>Fornitore Energia S.p.A.</b><br>Bolletta per la fornitura di energia elettrica</span></div><div class="bolla-n">N. 2026/0418273<br>Emessa il 04/11/2026</div></div>'+
     '<div class="bolla-cli"><div><span>Intestatario</span><b>Attività di esempio S.r.l.</b></div><div><span>Codice POD</span><b>IT001E••••••••</b></div><div><span>Periodo</span><b>01/10 – 31/10/2026</b></div></div>'+
     '<div class="bolla-tot"><div><span>Totale da pagare</span><b>1.185,84 €</b></div><div><span>Scadenza</span><b>24/11/2026</b></div></div>'+
     '<table class="bolla-tab"><tbody>'+
     '<tr data-n="1"><td><i class="pin">1</i>Spesa per la materia energia</td><td><mark class="hl-l">0,168 €/kWh</mark></td></tr>'+
     '<tr data-n="2"><td><i class="pin">2</i>Quota fissa di vendita</td><td><mark class="hl">45,00 €/mese</mark></td></tr>'+
     '<tr data-n="3"><td><i class="pin">3</i>Consumo fatturato (stimato)</td><td>3.420 kWh</td></tr>'+
     '<tr><td>Spesa per il trasporto e oneri</td><td>312,40 €</td></tr>'+
     '<tr data-n="4"><td><i class="pin">4</i>Altre partite: attivazione</td><td><mark class="hl-l">40,00 €</mark></td></tr>'+
     '<tr data-n="5"><td><i class="pin">5</i>Condizioni economiche valide fino al</td><td>31/01/2027</td></tr>'+
     '</tbody></table>'+
     '<div class="bolla-codice" aria-hidden="true"></div>'+
     '<div class="bolla-nota">Prezzo basso, quota fissa alta: qui ti riprendono tutto.<small>Enrico</small></div>';
    var cl=document.querySelectorAll('.checklist li');
    cl.forEach(function(li,k){
      li.setAttribute('data-n',k+1);
      function on(v){var r=b.querySelector('tr[data-n="'+(k+1)+'"]');if(r)r.classList.toggle('attiva',v);li.classList.toggle('attiva',v);}
      li.addEventListener('mouseenter',function(){on(true)});li.addEventListener('mouseleave',function(){on(false)});
    });
    // Bolletta di esempio: da sostituire con una bolletta vera di Enrico, anonimizzata.
  }
  // Grafico: parte quando entra nello schermo, si disegna una volta e i tooltip restano
  var g=document.querySelector('.grafico');
  if(g){
    var cv=document.getElementById('curva'),pn=document.getElementById('punto'),al=document.getElementById('alone'),ar=document.getElementById('c-area-r');
    var zr=g.querySelectorAll('.zr'),zl=g.querySelectorAll('.zl'),tips=g.querySelectorAll('.tip');
    var L=cv.getTotalLength(),zx=[[40,210],[210,400],[400,570],[570,760]];
    var N=600,pts=[];for(var k=0;k<=N;k++){var q=cv.getPointAtLength(L*k/N);pts.push([q.x,q.y,k/N]);}
    function trova(x0,x1,tipo){var best=null;pts.forEach(function(q){if(q[0]<x0||q[0]>x1)return;if(tipo=='mid'){var d=Math.abs(q[1]-167);if(!best||d<best.d)best={q:q,d:d};}else{if(!best||q[1]>best.q[1])best={q:q,d:0};}});return best.q;}
    var anc=[trova(40,210,'mid'),trova(210,400,'low'),trova(400,570,'mid'),trova(570,760,'low')],plen=[],W=176;
    anc.forEach(function(q,i){
      var z=zx[i],c=Math.min(Math.max(q[0],z[0]+W/2),z[1]-W/2),sotto=(i%2==1);
      plen[i]=q[2];
      tips[i].style.left=(c/8)+'%';tips[i].style.top=((q[1]-20)/3.5)+'%';
      tips[i].style.setProperty('--ax',Math.min(86,Math.max(14,50+(q[0]-c)/W*100))+'%');
      tips[i].classList.toggle('sotto',sotto);
    });
    function disegna(p){
      var pt=cv.getPointAtLength(L*p);
      cv.style.strokeDasharray=L;cv.style.strokeDashoffset=L*(1-p);
      pn.setAttribute('cx',pt.x);pn.setAttribute('cy',pt.y);al.setAttribute('cx',pt.x);al.setAttribute('cy',pt.y);
      ar.setAttribute('width',Math.max(0,pt.x));
      zx.forEach(function(z,i){
        var on=p>0&&pt.x>=z[0]&&(pt.x<z[1]||p>=1);
        if(pt.x>=z[0]&&p>0){zr[i].classList.add('vis');zl[i].classList.add('vis');}
        if(p>=plen[i])tips[i].classList.add('show');
        zr[i].classList.toggle('on',on&&p<1);
      });
    }
    var avviata=false;
    function avvia(){
      if(avviata)return;avviata=true;
      if(matchMedia('(prefers-reduced-motion: reduce)').matches){disegna(1);return;}
      var t0=null,DUR=14000;
      (function frame(now){
        if(t0===null)t0=now;
        var x=Math.min(1,(now-t0)/DUR);
        disegna(x);
        if(x<1)requestAnimationFrame(frame);
      })(performance.now());
    }
    if('IntersectionObserver' in window){var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){io.disconnect();avvia();}},{threshold:.5});io.observe(g);}else{avvia();}
  }
  // Grafico mobile: un ciclo, due fasce, due tooltip sotto le fasce
  var gm=document.querySelector('.gm');
  if(gm){
    var c2=gm.querySelector('.gm-curva'),p2=gm.querySelector('.gm-punto'),a2=gm.querySelector('.gm-alone'),r2=document.getElementById('c-area-mr');
    var zr2=gm.querySelectorAll('.zr'),zl2=gm.querySelectorAll('.zl'),tp2=gm.querySelectorAll('.gm-tip'),L2=c2.getTotalLength(),zz=[[40,210],[210,400]],soglia=[110,250];
    function dis2(p){
      var pt=c2.getPointAtLength(L2*p);
      c2.style.strokeDasharray=L2;c2.style.strokeDashoffset=L2*(1-p);
      p2.setAttribute('cx',pt.x);p2.setAttribute('cy',pt.y);a2.setAttribute('cx',pt.x);a2.setAttribute('cy',pt.y);
      r2.setAttribute('width',Math.max(0,pt.x));
      zz.forEach(function(z,i){
        if(p>0&&pt.x>=z[0]){zr2[i].classList.add('vis');zl2[i].classList.add('vis');}
        if(pt.x>=soglia[i])tp2[i].classList.add('show');
        zr2[i].classList.toggle('on',p>0&&p<1&&pt.x>=z[0]&&pt.x<z[1]);
      });
    }
    var av2=false;
    function avv2(){
      if(av2)return;av2=true;
      if(matchMedia('(prefers-reduced-motion: reduce)').matches){dis2(1);return;}
      var t0=null,D=7500;
      (function fr(now){if(t0===null)t0=now;var x=Math.min(1,(now-t0)/D);dis2(x);if(x<1)requestAnimationFrame(fr);})(performance.now());
    }
    if('IntersectionObserver' in window){var io2=new IntersectionObserver(function(e){if(e[0].isIntersecting){io2.disconnect();avv2();}},{threshold:.5});io2.observe(gm);}else{avv2();}
  }
  // Chat: finestra di messaggi con risposte che arrivano una alla volta
  var ch=document.querySelector('.chat');
  if(ch){
    var win=document.createElement('div');win.className='chatwin';
    ch.parentNode.insertBefore(win,ch);
    win.insertAdjacentHTML('beforeend','<div class="chat-head"><span class="av av-lg" aria-hidden="true">E</span><div><b>Enrico Lizzani</b><small><i></i>Watto, consulenza energetica</small></div></div>');
    win.appendChild(ch);
    ch.querySelectorAll('.qa .a').forEach(function(a){a.insertAdjacentHTML('afterbegin','<span class="av" aria-hidden="true">E</span>');});
  }
  // Icone contatti
  var ci=['tel','mail','pin','ora'];
  document.querySelectorAll('#contatti .clist .ic').forEach(function(s,i){if(ci[i])s.innerHTML=ic(ci[i]);});
})();
(function(){var tg=document.querySelector('.navtoggle'),nav=document.querySelector('.mainnav');if(!tg||!nav)return;
document.addEventListener('click',function(e){if(document.body.classList.contains('nav-open')&&!nav.contains(e.target)&&!tg.contains(e.target)){document.body.classList.remove('nav-open');tg.setAttribute('aria-expanded','false');}});})();
(function(){var h=document.querySelector('.hero2');if(!h)return;var lis=h.querySelectorAll('.hfacts li');if(!lis.length)return;var R=document.documentElement;
function fit(){lis.forEach(function(l){l.style.height='auto'});var m=0;lis.forEach(function(l){m=Math.max(m,Math.ceil(l.getBoundingClientRect().height))});lis.forEach(function(l){l.style.height=''});R.style.setProperty('--fh',m+'px');}
fit();window.addEventListener('resize',fit);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);})();
