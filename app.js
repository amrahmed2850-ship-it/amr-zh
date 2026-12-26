const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,worlds=['model','gamer','sales','ai','coach','learn'];
const lines={model:'زهقت؟ غيّر',gamer:'لسه بدري، غيّر',sales:'اقفل وغيّر',ai:'أنا كمان زهقت',coach:'تعبت؟ غيّر',learn:'نعيد من الأول؟'};
let cur='model',busy=false,ac,sound=true;

// أصوات قصيرة متولّدة، من غير ملفات. بتبدأ مع أول ضغطة بس
function beep(notes,type='sine',step=.07){
  if(!sound)return;ac||=new AudioContext();ac.resume();
  notes.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*step;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.07,t);g.gain.exponentialRampToValueAtTime(.0001,t+.18);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.2)});
}
const tune={model:()=>beep([900,1500],'triangle',.05),gamer:()=>beep([330,440,660,880],'square'),ai:()=>beep([520,780,1040],'sine',.1),sales:()=>beep([440,480,440,480],'sine',.08),coach:()=>beep([2100,2100,2300],'square',.06),learn:()=>beep([400,300,500,350],'triangle')};
$('#snd').onclick=e=>{sound=!sound;e.target.textContent=sound?'الصوت شغال':'الصوت مقفول';e.target.setAttribute('aria-pressed',sound)};

function go(to){
  if(to===cur||busy||!worlds.includes(to))return;
  const a=$('#'+cur),b=$('#'+to);busy=true;cur=to;a.inert=true;b.inert=false;b.classList.add('in');
  document.body.dataset.w=to;history.replaceState(null,'','#'+to);tune[to]();
  $('#bored span').textContent=lines[to];
  setTimeout(()=>{a.classList.remove('on');b.classList.add('on');b.classList.remove('in');busy=false},still?0:760);
  run();
}
$('#bored').onclick=()=>go(worlds[(worlds.indexOf(cur)+1)%worlds.length]);

// الجيمر
const champ=$('.cut video'),cut=$('.cut'),fx=$('.fx'),roster=$$('.roster button'),keys=$$('.keys button');
const play=v=>{if(!still)v.play().catch(()=>{})};
function choose(b){roster.forEach(x=>x.setAttribute('aria-pressed',x===b));champ.poster=`m/p-${b.dataset.c}.webp`;champ.src=`m/${b.dataset.c}.mp4`;play(champ);$('#cname').textContent=$('span',b).textContent}
roster.forEach(b=>b.onclick=()=>{choose(b);beep([440,660],'square',.05)});
const again=(el,c)=>{el.classList.remove(c);void el.offsetWidth;el.classList.add(c)};
keys.forEach(k=>k.onclick=()=>{
  const f=k.dataset.fx;$('#desc').textContent=k.dataset.t;
  if(f==='swap')choose(roster[(roster.findIndex(x=>x.getAttribute('aria-pressed')==='true')+1)%4]);
  else if(f==='ai')again(cut,'ai');
  else{fx.textContent=f;again(fx,'go')}
  beep({KeyQ:[300,300],KeyW:[500,350],KeyE:[400,600,800,1000],KeyR:[262,330,392,523]}[k.dataset.k],'square');
});
addEventListener('keydown',e=>{
  if(cur!=='gamer'||busy||e.repeat||e.ctrlKey||e.metaKey||e.altKey||$('#player').open)return;
  const k=keys.find(k=>k.dataset.k===e.code);if(k){k.click();k.classList.add('hit');setTimeout(()=>k.classList.remove('hit'),160)}
});

// الـ AI: الفكرة بتتكتب، بعدها اللقطات، بعدها الإعلان
const ads={burger:{t:[2,4,8,19],idea:'برجر بيتركّب لوحده طبقة طبقة، وبعدين يتفكّك في الهوا عشان تشوف جواه إيه.'},flow:{t:[1,7,14,26],idea:'اتنين صحيوا في نفس الدقيقة. واحد قهوته بتتعمل في مج واحد، والتاني لسه بيدوّر على أدواته.'}};
const view=$('.view video'),shots=$('.shots');let ad='burger',job=0;
const wait=ms=>new Promise(r=>setTimeout(r,still?0:ms));
async function build(){
  const me=++job,x=ads[ad],alive=()=>me===job;
  view.pause();view.classList.remove('go');view.src=`m/${ad}.mp4`;view.poster=`m/${ad}-${x.t[3]}.webp`;$('#idea').textContent='';
  shots.innerHTML=x.t.map(t=>`<img src="m/${ad}-${t}.webp" alt="">`).join('');
  await wait(500);
  if(still)$('#idea').textContent=x.idea;
  else for(const w of x.idea.split(' ')){if(!alive())return;$('#idea').textContent+=w+' ';await wait(75)}
  for(const im of $$('img',shots)){if(!alive())return;im.classList.add('go');beep([700],'sine');await wait(380)}
  await wait(250);if(!alive())return;view.classList.add('go');play(view);
}
$$('[data-ad]').forEach(b=>b.onclick=()=>{ad=b.dataset.ad;$$('[data-ad]').forEach(x=>x.setAttribute('aria-pressed',x===b));build()});
$('#full').onclick=()=>open(`m/${ad}.mp4`);

// السيلز
const caller=$('.call video'),reply=$('#reply'),nos=$$('.nos button'),answers=[
  'تمام، غالي مقارنة بإيه؟ لو الإعلان جاب لك عميل زيادة كل يوم، يفرق معاك كام في الشهر؟',
  'خد وقتك. بس قول لي إيه اللي مش مقنعك، نحلّه دلوقتي بدل ما يفضل في دماغك.',
  'كويس إنك جرّبت. ابعت لي الإعلان القديم، نشوف كان بيكلّم مين وبيطلب منه إيه.',
  'يبقى العملاء بييجوا لك لوحدهم، جميل. ولو وقفوا شهر، عندك خطة تانية؟'];
let sjob=0,t0=0;
nos.forEach((b,i)=>b.onclick=async()=>{
  const me=++sjob;b.classList.add('said');const all=nos.every(x=>x.classList.contains('said'));
  $('.meter b').style.transform=`scaleX(${nos.filter(x=>x.classList.contains('said')).length/4})`;beep([500,650]);
  const txt=answers[i]+(all?' شايف؟ خلصت الاعتراضات. دوس «عايز إعلان».':'');
  if(still)return reply.textContent=txt;
  reply.textContent='';for(const w of txt.split(' ')){if(me!==sjob)return;reply.textContent+=w+' ';await wait(45)} // بيتكلم بسرعة
});
setInterval(()=>{if(cur!=='sales')return;const s=Math.floor((Date.now()-t0)/1000);$('#clock').textContent=[s/60|0,s%60].map(x=>String(x).padStart(2,'0')).join(':')},500);

// المدرب
const time=$('#time'),tap=$('#tap'),say=$('#say');let start=0,best=Infinity;
function tick(){if(!start)return;const s=(performance.now()-start)/1000;time.textContent=s.toFixed(2);time.classList.toggle('hide',s>3);if(s>30)return halt('سرحت مني. نبدأ من الأول؟');requestAnimationFrame(tick)}
function halt(msg){start=0;time.classList.remove('hide');tap.textContent='تاني';say.textContent=msg}
tap.onclick=()=>{
  if(!start){start=performance.now();tap.textContent='وقّف';say.textContent='عِد في دماغك...';beep([2200],'square');return tick()}
  const s=(performance.now()-start)/1000,d=Math.abs(s-10);time.textContent=s.toFixed(2);best=Math.min(best,d);
  halt((d<.05?'مش معقول! بالظبط.':d<.3?'قريب جدًا. مرة كمان وتجيبها.':d<1?'حلو، ركّز أكتر.':s<10?'استعجلت. خد نفسك وعيد.':'اتأخرت. أسرع شوية.')+` أحسن فرق ليك: ${best.toFixed(2)} ثانية`);
  beep(d<.3?[523,659,784,1046]:[300,220],'square');
};

// لسه بتعلّمه
const pile=$('.pile');pile.innerHTML=[['مبيعات',4,4,-5,'#fff'],['موديلينج',48,0,4,'#ffe45c'],['جيمنج',22,23,3,'#a5ecd4'],['سباحة',64,25,-6,'#a9d4ff'],['تدريس',2,45,6,'#ffe45c'],['إدارة فريق',36,47,-3,'#fff'],['مواقع',8,68,-6,'#a9d4ff'],['AI',46,70,7,'#ffb199'],['صيانة',66,64,4,'#a5ecd4'],['؟',30,84,-8,'#ffe45c']].map(([t,x,y,r,c])=>`<span style="--x:${x};--y:${y};--r:${r};--c:${c}">${t}</span>`).join('');
$$('span',pile).forEach(s=>s.onpointerdown=e=>{
  s.setPointerCapture(e.pointerId);s.classList.add('drag');const p=pile.getBoundingClientRect(),x=e.clientX-s.offsetLeft,y=e.clientY-s.offsetTop,lim=(v,m)=>Math.max(0,Math.min(v,m));
  s.onpointermove=m=>{s.style.setProperty('--x',lim(m.clientX-x,p.width-s.offsetWidth)/p.width*100);s.style.setProperty('--y',lim(m.clientY-y,p.height-s.offsetHeight)/p.height*100)};
  s.onpointerup=s.onpointercancel=()=>{s.onpointermove=null;s.classList.remove('drag')};
});
$('#dare').onsubmit=e=>{e.preventDefault();window.open('https://wa.me/201004878080?text='+encodeURIComponent('يا عمرو، بتحداك تتعلم: '+$('#what').value.trim()),'_blank','noopener')};

function run(){job++;champ.pause();view.pause();caller.pause();if(start)halt('جاهز؟');if(cur==='sales'){t0=Date.now();play(caller)}if(cur==='gamer')play(champ);if(cur==='ai')build()}
const dlg=$('#player'),pv=$('video',dlg);
function open(src){view.pause();pv.src=src;dlg.showModal();pv.play().catch(()=>{})}
$$('[data-v]').forEach(b=>b.onclick=()=>open(b.dataset.v));
dlg.onclose=()=>{pv.pause();pv.removeAttribute('src');pv.load();if(cur==='ai')play(view)};
const h=location.hash.slice(1);if(worlds.includes(h)&&h!==cur){$('#'+cur).classList.remove('on');$('#'+cur).inert=true;cur=h;$('#'+h).classList.add('on');$('#'+h).inert=false;document.body.dataset.w=h;$('#bored span').textContent=lines[h];run()}
