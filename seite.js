const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const EN=document.documentElement.lang=='en',T=(d,e)=>EN?e:d;
const breit=matchMedia('(min-width:900px)'),fein=matchMedia('(hover:hover) and (min-width:900px)');

// Fotos, die erst beim Scrollen kommen, blenden weich ein statt aufzuspringen
const sanft=!matchMedia('(prefers-reduced-motion:reduce)').matches;
$$('img[loading=lazy]').forEach(b=>{if(b.complete&&b.naturalWidth)return;b.classList.add('lade');
const da=()=>{b.classList.remove('lade');if(sanft&&b.animate)b.animate([{opacity:0},{opacity:1}],{duration:450,easing:'ease-out'})};
b.addEventListener('load',da,{once:true});b.addEventListener('error',()=>b.classList.remove('lade'),{once:true})});
// Die Fotos im Menue laden still, sobald die Seite fertig ist, damit das Menue nie leer aufgeht
const still=window.requestIdleCallback||(f=>setTimeout(f,1200)),vorab=()=>still(()=>$$('.klapp img[loading=lazy]').forEach(b=>b.loading='eager'));
document.readyState==='complete'?vorab():addEventListener('load',vorab,{once:true});

// Kopf: durchsichtig auf dem ersten Bild, verschwindet beim Lesen, kommt beim Hochscrollen wieder
const kopf=$('.kopf'),held=$('.held,.bh');let alt=scrollY;
const lauf=()=>{const y=scrollY;kopf.classList.toggle('fest',y>(held?held.offsetHeight-90:30));if(Math.abs(y-alt)>6){kopf.classList.toggle('weg',y>alt&&y>160);alt=y}};
addEventListener('scroll',lauf,{passive:true});lauf();

// Menue
const klapp=$$('nav>div>button'),menue=$('.menue');
const zu=()=>{klapp.forEach(b=>b.setAttribute('aria-expanded',false));menue.setAttribute('aria-expanded',false);menue.firstChild.textContent=T('Menü','Menu');kopf.classList.remove('offen');document.body.style.overflow=''};
const auf=b=>{klapp.forEach(x=>x.setAttribute('aria-expanded',x===b));kopf.classList.add('offen')};
klapp.forEach(b=>{let t;b.onclick=()=>{const o=b.getAttribute('aria-expanded')==='true';if(breit.matches)o&&!fein.matches?zu():auf(b);else b.setAttribute('aria-expanded',!o)};b.parentNode.onmouseenter=()=>{if(fein.matches)t=setTimeout(auf,90,b)};b.parentNode.onmouseleave=()=>clearTimeout(t)});
kopf.onmouseleave=()=>{if(fein.matches)zu()};$$('nav>a').forEach(a=>a.onmouseenter=()=>{if(fein.matches)zu()});
menue.onclick=()=>{const o=kopf.classList.toggle('offen');menue.setAttribute('aria-expanded',o);menue.firstChild.textContent=o?T('Schließen','Close'):T('Menü','Menu');document.body.style.overflow=o?'hidden':''};
addEventListener('keydown',e=>{if(e.key==='Escape'){const b=klapp.find(x=>x.getAttribute('aria-expanded')==='true');zu();b&&b.focus()}});
kopf.addEventListener('focusout',e=>{if(breit.matches&&e.relatedTarget&&!kopf.contains(e.relatedTarget))zu()});

// Leistungen: drei Eintraege, eine Buehne
const dienste=$$('.d'),waehle=d=>{if(d.classList.contains('an'))return;dienste.forEach(x=>{x.classList.toggle('vor',x.classList.contains('an'));x.classList.toggle('an',x===d);$('h3 button',x).setAttribute('aria-expanded',x===d)})};
dienste.forEach(d=>$('h3 button',d).onclick=()=>waehle(d));

// Branchen
const pan=$('.pan'),felder=$$('.p'),oeffne=p=>felder.forEach(x=>{x.classList.toggle('an',x===p);$('.auf',x).setAttribute('aria-expanded',x===p)});
felder.forEach(p=>$('.auf',p).onclick=()=>{oeffne(p);$('.feld a',p).focus({preventScroll:true})});

// Links auf einen Abschnitt oeffnen genau das, was sie nennen
const ziel=h=>{const d=dienste.find(x=>'#'+x.id===h),p=felder.find(x=>'#'+x.id===h);if(d){waehle(d);(breit.matches?$('#leistungen'):d).scrollIntoView();return true}if(p){oeffne(p);$('#branchen').scrollIntoView();if(innerWidth<1100)pan.scrollTo({left:p.offsetLeft-20});return true}return false};
addEventListener('click',e=>{const a=e.target.closest('a[href*="#"]');if(!a||a.pathname!==location.pathname)return;zu();if(ziel(a.hash)){e.preventDefault();history.replaceState(0,'',a.hash)}});if(location.hash)ziel(location.hash);

// Einmal einblenden, wenn ein Teil ins Bild kommt
const sicht=(s,o)=>{const i=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('los');i.unobserve(x.target)}}),o);$$(s).forEach(e=>i.observe(e))};
sicht('.rein',{rootMargin:'0px 0px -7% 0px'});sicht('.wa,.pan,.dl',{threshold:.14});sicht('.nacht',{threshold:.6});sicht('.zu,.sic',{threshold:.4});sicht('.hf',{threshold:.55});sicht('.saeu',{threshold:.3});

// Kontakt: aus drei Feldern wird eine E-Mail, auf der Seite bleibt nichts liegen
const brief=$('#brief');if(brief){const feld=$('textarea',brief),waechst=()=>{feld.style.height='auto';feld.style.height=feld.scrollHeight+'px'};feld.oninput=waechst;addEventListener('resize',waechst);document.fonts.ready.then(waechst);
const wert=n=>new FormData(brief).get(n).trim();
const text=()=>`${T('Guten Tag','Hello')},\n\n${wert('frei')?wert('frei')+'\n\n':''}${T('Ich würde gern mehr über den Arthik Check erfahren.','I would like to learn more about the Arthik Check.')}\n\n${T('Viele Grüße','Best regards')}\n${[wert('name'),wert('buero')].filter(Boolean).join('\n')}`;
const post=T('hallo','hello')+'@arthik.de',stand=$('#stand'),sag=x=>stand.textContent=x;
brief.onsubmit=e=>{e.preventDefault();location.href='mailto:'+post+'?subject='+encodeURIComponent(T('Anfrage','Enquiry')+(wert('buero')?T(' von ',' from ')+wert('buero'):T(' zum Arthik Check',' about the Arthik Check')))+'&body='+encodeURIComponent(text());
sag(T('Nichts passiert? Dann kopieren Sie den Text und schicken ihn an ','Nothing happened? Copy the text and send it to ')+post+'.')};
$('#kopie').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(text());b.textContent=T('Kopiert','Copied');sag(T('Der Text ist kopiert. Fügen Sie ihn in eine E-Mail an ','The text is copied. Paste it into an email to ')+post+T(' ein.','.'))}catch{sag(T('Kopieren geht hier leider nicht. Schreiben Sie uns direkt an ','Copying does not work here. Please write to us at ')+post+'.')}setTimeout(()=>b.textContent=T('Text kopieren','Copy text'),2200)}}

// Welcher Plan gilt?
const bog=$('.bog');if(bog){const a=$('.plan2 .faz');$$('button',bog).forEach(b=>b.onclick=()=>{$$('.gew',bog).forEach(x=>x.classList.remove('gew'));b.classList.add('gew');bog.classList.add('fertig');a.textContent='ja' in b.dataset?a.dataset.ja:a.dataset.nein})}

// Andere Bueros: ankreuzen, ehrliche Antwort
const ti=$$('.ti button');if(ti.length){const a=$('.ant p'),leer=a.textContent;ti.forEach(b=>b.onclick=()=>{b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');const n=ti.filter(x=>x.getAttribute('aria-pressed')==='true').length;a.textContent=n?a.dataset[n>3?'c':n>1?'b':'a']:leer})}

const ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches;

// Film: erst das Foto, der Film laedt nach, wenn die Seite fertig und das Bild zu sehen ist. Mehrere Szenen loesen einander ab.
$$('.film').forEach(f=>{const n=navigator.connection||{};if(ruhig||n.saveData||/2g|3g/.test(n.effectiveType||''))return;
const S=JSON.parse(f.dataset.film),V=[],h=$('.halt',f),box=document.createElement('div'),scharf=innerWidth*devicePixelRatio>1300;box.className='vid';h.before(box);let i=0,will=true,z=0,sicht=false;
const hole=k=>{if(V[k])return V[k];const [gross,klein,ab,lang,op,om]=S[k],v=V[k]=document.createElement('video');v.muted=v.defaultMuted=v.playsInline=true;v.preload='auto';v.setAttribute('aria-hidden','true');v.style.setProperty('--op',op);v.style.setProperty('--om',om);v.src=scharf?gross:klein;v.currentTime=ab;v.ontimeupdate=()=>{if(k===i&&v.currentTime>(lang?ab+lang:v.duration-.8))naechste(k)};v.onended=()=>naechste(k);box.append(v);return v};
const zeig=k=>{const a=V[i],v=hole(k);i=k;v.play().then(()=>{v.style.zIndex=++z;v.classList.add('da');h.hidden=false;if(S.length>1){hole((k+1)%S.length);if(a&&a!==v)setTimeout(()=>{a.classList.remove('da');a.pause();a.currentTime=S[V.indexOf(a)][2]},700)}}).catch(()=>{})};
const naechste=k=>{if(k!==i||!will)return;if(S.length>1)return zeig((k+1)%S.length);i=-1;V[0].classList.remove('da');setTimeout(()=>{i=0;V[0].currentTime=S[0][2];zeig(0)},650)};
const fertig=x=>document.readyState==='complete'?x():addEventListener('load',x,{once:true});
new IntersectionObserver(e=>(sicht=e[0].isIntersecting)?fertig(()=>will&&zeig(Math.max(i,0))):V.forEach(v=>v.pause()),{threshold:.15}).observe(f);
// Im Hintergrund-Tab ruht der Film, beim Zurueckkommen laeuft er weiter
const weiter=()=>{if(document.hidden)V.forEach(v=>v&&v.pause());else if(sicht&&will)zeig(Math.max(i,0))};document.addEventListener('visibilitychange',weiter);addEventListener('pageshow',e=>e.persisted&&weiter());
h.onclick=()=>{will=!will;will?zeig(Math.max(i,0)):V.forEach(v=>v.pause());h.classList.toggle('aus_',!will);h.setAttribute('aria-label',will?T('Film anhalten','Pause film'):T('Film abspielen','Play film'))}});

// Flow: dieselbe Anfrage heute und nach dem Umbau, die Uhr laeuft mit
// Check: die gelben Felder fuellen sich der Reihe nach in einer knappen Sekunde, die Zahl laeuft mit bis 2:35
const mos=$('.zbs');if(mos&&!ruhig){const u=$('.zbn',mos),L=[...mos.querySelectorAll('.zbt')],zeig=t=>{let v=0;for(const l of L){const m=+l.dataset.m;l.style.setProperty('--f1',Math.max(0,Math.min(1,(t-v)/m)));v+=m}u.textContent=Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')};zeig(0);const o=new IntersectionObserver(e=>{if(!e[0].isIntersecting)return;o.disconnect();let a;const f=n=>{a??=n;const t=Math.min(155,(n-a)/950*155);zeig(t);if(t<155)requestAnimationFrame(f)};requestAnimationFrame(f)},{threshold:.35});o.observe($('.zbr',mos))}
const rennen=$('.rennen');if(rennen){const u=$('.uhr b',rennen),zeig=t=>{rennen.style.setProperty('--zeit',t);u.textContent=Math.floor(t);rennen.classList.toggle('da',t>=10)};let id;
const los=()=>{cancelAnimationFrame(id);let a;const f=n=>{a??=n;const t=Math.min(31,(n-a)/1900*31);zeig(t);if(t<31)id=requestAnimationFrame(f)};id=requestAnimationFrame(f)};
$('.noch',rennen).onclick=los;if(ruhig)rennen.classList.add('da');else{zeig(0);const o=new IntersectionObserver(e=>{if(e[0].isIntersecting){o.disconnect();los()}},{threshold:.3});o.observe($('.spuren',rennen))}}

$$('.ex').forEach(x=>{const t=$('.tip',x),S=$$('.sp i',x);S.forEach((s,k)=>{s.onmouseenter=()=>{t.textContent=s.dataset.t;t.style.left=Math.min(Math.max((k+.5)/S.length*100,16),84)+'%';x.classList.add('zeigt')};s.onmouseleave=()=>x.classList.remove('zeigt')})});
