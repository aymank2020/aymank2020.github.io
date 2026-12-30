const $=id=>document.getElementById(id)
const canvas=$('world'),ctx=canvas.getContext('2d')
let mode='home',W,H
function size(){
  W=innerWidth;H=innerHeight
  const d=Math.min(devicePixelRatio,2)
  canvas.width=W*d;canvas.height=H*d
  ctx.setTransform(d,0,0,d,0,0)
  if(mode==='home'){
    ctx.save()
    const w=Math.max(W,H*1.22)
    ctx.translate((W-w)/2,0);ctx.scale(w/1600,H/900)
    street(ctx);ctx.restore()
  }else if(g)render(g)
}
window.addEventListener('resize',size)
size()

const F=CairoFusion
const lines=[
  {from:'الجيزة',to:'التحرير',phase:'الصبح',lanes:[1,-1,1,1,-1],need:3,price:10,stops:['مشعل','المريوطية','الجيزة','المنيل','دار الأوبرا'],style:0},
  {from:'التحرير',to:'رمسيس',phase:'المغربية',lanes:[-1,1,1,-1,1,-1],need:4,price:12,stops:['باب اللوق','طلعت حرب','الإسعاف','عبد المنعم رياض','الجلاء','الشهداء'],style:1},
  {from:'رمسيس',to:'مدينة نصر',phase:'بالليل',lanes:[1,-1,1,-1,-1,1,-1],need:5,price:15,stops:['غمرة','عبده باشا','العباسية','الوايلي','استاد القاهرة','أرض المعارض','عباس العقاد'],style:2,radars:[570]},
  {from:'الدائري',to:'المنيب',phase:'ملك الليل',lanes:[-1,1,1,-1,1,-1,1,-1],need:7,price:18,stops:['المعادي','البساتين','الأوتوستراد','زهراء المعادي','المعصرة','الطريق الزراعي','ترسا','الخصاص'],style:2,radars:[440,910],bumps:[330,760]},
  {from:'التجمع',to:'مطار القاهرة',phase:'الخماسين',lanes:[1,-1,1,1,-1,1,-1,1,-1],need:8,price:20,stops:['شارع التسعين','التسعين الشمالي','المشير','محور محمد نجيب','الرحاب','السويس','الشيراتون','المطار القديم','بوابة ٣'],style:0,radars:[420,860,1160],bumps:[280,780,1050]}
]
const num=n=>String(Math.round(n)).replace(/\d/g,i=>'٠١٢٣٤٥٦٧٨٩'[i])
const route=i=>lines[i].from+' ← '+lines[i].to
const money=n=>num(n)+' ج'
const memoryKey='cairoMinibus.fusion.1'
let profile=F.cleanSave(null)
try{const raw=localStorage.getItem(memoryKey);profile=F.cleanSave(JSON.parse(raw))}catch{}
let scores=profile.scores,muted=profile.muted
function save(){
  profile.muted=muted
  const complete=scores.findIndex(s=>!s);profile.unlockedLevel=complete<0?5:complete+1
  try{localStorage.setItem(memoryKey,JSON.stringify(profile))}catch{}
  $('best').textContent=money(Math.max(...scores))
  $('home').querySelector('.van img').style.filter='hue-rotate('+F.LIVERIES[profile.livery].hue+'deg)'
  $('sound').querySelector('use').setAttribute('href',muted?'#mute':'#audio')
  $('sound').setAttribute('aria-pressed',String(!muted))
}
save()
// Original effects synthesized in the browser. Audio starts on the first gesture.
let audio,master,engine,rpm
function unlock(){
  if(muted||!window.AudioContext)return
  if(!audio){
    audio=new AudioContext()
    master=audio.createGain();master.gain.value=.46;master.connect(audio.destination)
    engine=audio.createOscillator();engine.type='triangle'
    rpm=audio.createGain();rpm.gain.value=0
    engine.connect(rpm).connect(master);engine.start()
  }
  if(audio.state==='suspended')audio.resume().catch(()=>{})
}
function tone(hz,end,dur,vol=.2,delay=0,wave='sine'){
  if(!audio||muted)return
  const osc=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+delay
  osc.type=wave;osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(end,t+dur)
  v.gain.setValueAtTime(.001,t);v.gain.linearRampToValueAtTime(vol,t+.012);v.gain.exponentialRampToValueAtTime(.001,t+dur)
  osc.connect(v).connect(master);osc.start(t);osc.stop(t+dur)
}
function sfx(name){
  switch(name){
    case 'horn':
      for(let hz of [338,426])for(let delay of [0,.16])tone(hz,hz*.97,delay?.39:.15,.16,delay,'sawtooth')
      break
    case 'start':tone(50,195,.56,.18,0,'sawtooth');tone(155,75,.45,.16,.38,'triangle');break
    case 'cash':tone(1320,1420,.18);tone(2090,2100,.33,.18,.095);break
    case 'coin':tone(970,1810,.15,.17);break
    case 'hit':
      for(let j=0;j<10;j++)tone(115+j*56,30,.25+j*.02,.09,j*.009,'sawtooth')
      break
    case 'lost':tone(260,53,.86,.33,0,'triangle');tone(122,42,.6,.15,.28,'sawtooth');break
    case 'win':for(let i=0;i<7;i++)tone(680+i*154,1340+i*152,.25,.2,i*.074);break
    case 'miss':tone(235,112,.32,.24);break
    default:tone(520,310,.095)
  }
}
$('sound').onclick=()=>{
  muted=!muted;unlock()
  if(master)master.gain.value=muted?0:.46
  save();sfx()
}
if(!document.fullscreenEnabled)$('screen').hidden=true
$('screen').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('screen').hidden=true}
}
let g,frame,last
const pressed=new Set()
const panel=$('panel')
function clearKeys(){
  pressed.clear()
  document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'))
}
function showDialog(kind,title,body,actions){
  panel.dataset.kind=kind
  $('heading').textContent=title
  $('content').innerHTML=body
  $('actions').replaceChildren()
  for(const [text,cb,disabled] of actions){
    const button=document.createElement('button')
    button.innerHTML=text;button.onclick=cb;button.disabled=!!disabled
    $('actions').append(button)
  }
  $('closeBtn').hidden=mode==='result'||mode==='fare'
  if(!panel.open)panel.showModal()
  $('actions').querySelector('button:not(:disabled)')?.focus({preventScroll:true})
}
function closeDialog(){
  if(mode==='result')return
  if(mode==='fare'){answerFare(null);return}
  panel.close()
  if(mode==='paused')resume()
}
panel.oncancel=e=>{e.preventDefault();closeDialog()}
$('closeBtn').onclick=closeDialog
function help(){
  showDialog('help','هتسوق إزاي؟',`
    <p><b>← →</b> دوس يمين أو شمال نقلة لكل حارة. على الموبايل استخدم الزراير تحت.</p>
    <p><b>الموقف الأخضر</b> خليك في حارته عند السهم. الراكب هيركب ويدفع لوحده. كل عملة في السكة بجنيهين.</p>
    <p><b>↓ فرامل</b> هدّي لـ ٤٠ أو أقل عند الموقف تاخد ٥ جنيه حلاوة. <b>↑ بنزين</b> لو مستعجل.</p>
    <p><b>Space كلاكس</b> بيفضّي حارتك لحد ٦٠ متر، وبيشحن في ٣ ثواني. <b>P</b> للوقفة.</p>
    <p>ركّب وانزّل الركاب في وجهتهم الخضراء؛ اللي تفوّت محطته بيتعصب ومش بيتحسب واصل. أكرم الركاب بالتهدية وخلي بالك من الرادار والمطبات.</p>
    <p>فعّل تحدي الفكة من تعديل العربية لو عايز تجمع الأجرة بالحساب (١،٢،٣). افتراضيًا الأجرة آلية. اصرف أرباحك في الجراج وزوّد التحمل والكلاكس.</p>`,[['تمام يا ريس',closeDialog]])
}
function listRoutes(){
  showDialog('lines','خطوط القاهرة • ٥ خطوط','<p>وصّل الركاب وسيّب الفلوس تتكلم. اكسب الخط عشان تفتح اللي بعده.</p>',lines.map((line,i)=>{
    const locked=i>0&&!scores[i-1]
    return ['<span>'+route(i)+'<small>'+line.phase+' • '+num(line.need)+' ركاب</small></span><b>'+(locked?'مقفول':scores[i]?money(scores[i]):'اطلع')+'</b>',()=>start(i),locked]
  }))
}
let calls=0,callTimer
$('driver').onclick=()=>{
  unlock();sfx('horn')
  const quote=$('call')
  quote.textContent=['واحد وهنطير!','ورا يا أستاذ فيه مكان!','الملاكي بيسلّم عليك!','مش رايح؟ طب شجّعنا!'][calls++%4]
  quote.hidden=false
  clearTimeout(callTimer);callTimer=setTimeout(()=>quote.hidden=true,1800)
}
$('lines').onclick=listRoutes;$('how').onclick=help
function openGarage(fromResult=false){
  const actions=Object.entries(F.PARTS).map(([id,part])=>{
    const level=profile.upgrades[id],price=part.costs[level]
    return ['<span>'+part.name+' • '+num(level)+'/٣<small>'+part.detail+'</small></span><b>'+(price===undefined?'كامل':money(price))+'</b>',()=>{if(F.buy(profile,id)){save();unlock();sfx('cash');openGarage(fromResult)}},price===undefined||profile.bank<price]
  })
  actions.push(['رجوع',fromResult?showResult:closeDialog])
  showDialog('garage','ورشة الأسطى بليه','<p>الخزنة: <b>'+money(profile.bank)+'</b> • كل خط ناجح بيزوّدها.</p>',actions)
}
$('garage').onclick=()=>openGarage(false)
function settings(){
  const actions=[['تحدي الفكة: '+(profile.quiz?'شغّال ✓':'مقفول (الأجرة آلية)'),()=>{profile.quiz=!profile.quiz;save();settings()}]]
  for(const [id,liv] of Object.entries(F.LIVERIES))actions.push(['<span>'+liv.name+'</span><b style="color:'+liv.color+'">'+(profile.livery===id?'● مختار':'●')+'</b>',()=>{profile.livery=id;save();settings()}])
  actions.push(['تمام يا ريس',closeDialog])
  showDialog('settings','ظبّط الميكروباص','<p>اختار لون العربية وطريقة جمع الأجرة.</p>',actions)
}
$('settings').onclick=settings
function home(){
  panel.close();mode='home';g=null
  $('drive').hidden=$('pauseBtn').hidden=true;$('home').hidden=false
  size();save()
}
function makeGame(level){
  const line=lines[level],items=[],length=100+line.lanes.length*143
  const stops=line.lanes.map((lane,i)=>{
    const people=level>=3&&i%3===1?2:1
    const destinationIndex=i+2<line.stops.length?i+2:line.stops.length
    const passengers=Array.from({length:people},(_,j)=>{
      const t=F.TYPES[(i+level+j)%F.TYPES.length]
      return {...t,id:level*100+i*3+j,destination:destinationIndex,nameOfStop:line.stops[destinationIndex]||line.to,paid:false}
    })
    return {kind:'stop',index:i,name:line.stops[i],lane,look:passengers[0].look,d:100+143*i,passengers}
  })
  const rand=randomSequence(345+level)
  stops.forEach((stop,i)=>{
    items.push(stop)
    for(let j=0;j<3;j++)items.push({kind:'coin',lane:stop.lane,d:stop.d-47+j*12})
    const lane=i%2===1?0:-stop.lane
    for(let j=0;j<3;j++)items.push({kind:'coin',lane,d:stop.d+38+j*13})
  })
  for(const d of line.radars||[])items.push({kind:'radar',d,lane:0,limit:65})
  for(const d of line.bumps||[])items.push({kind:'bump',d,lane:0})
  for(let i=0,d=52;d<length;i++,d+=48-Math.min(level,2)*8+rand()*12){
    const lane=i===0?0:Math.floor(rand()*3)-1
    const speed=3.5+rand()*3
    items.push({kind:'car',lane,d,speed,type:i%4})
    if(level>0&&i%3===1)items.push({kind:'car',lane:lane===1?-1:lane+1,d:d+6,speed,type:(i+1)%4})
  }
  const maxHp=3+profile.upgrades.bumper
  return {level,line,items,stops,length,d:0,x:0,target:0,v:48,hp:maxHp,maxHp,riders:0,delivered:0,seats:[],mood:100,fare:0,baseFare:0,coins:0,tips:0,adjustments:0,fines:0,missed:0,
    pendingFare:null,finished:false,hit:0,horn:0,hornMax:3-.4*profile.upgrades.horn,time:0,fx:[],notice:0,brake:false,livery:F.LIVERIES[profile.livery]}
}
function say(text,seconds=2){
  $('bubble').textContent=text;g.notice=seconds
}
function start(level){
  unlock();panel.close();clearKeys()
  g=makeGame(level);mode='running'
  $('drive').hidden=$('pauseBtn').hidden=false;$('home').hidden=true
  prepareRoad(g.line.style,level);sfx('start')
  say(level===0?'دوس يمين عشان تركّب أول زبون':'يلا يا '+lines[level].to+'!',3)
  run()
}
$('start').onclick=()=>start(Math.max(0,scores.every(Boolean)?0:scores.findIndex(s=>!s)))
function halt(){
  cancelAnimationFrame(frame);clearKeys()
  if(rpm)rpm.gain.setTargetAtTime(0,audio.currentTime,.03)
}
function pause(){
  if(mode!=='running')return
  halt();mode='paused'
  showDialog('pause','ركنّا على جنب','<p>'+route(g.level)+' • '+money(g.fare)+'</p>',
    [['كمّل المشوار',resume],['عيد الخط',()=>start(g.level)],['الموقف الرئيسي',home]])
}
function resume(){panel.close();unlock();mode='running';run()}
$('pauseBtn').onclick=pause
window.addEventListener('blur',pause)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
function finalizeTrip(){
  if(g.finished)return
  g.finished=true;g.outcome=F.outcome(g);halt();mode='result'
  if(g.outcome==='win'){scores[g.level]=Math.max(scores[g.level],g.fare,1);profile.bank=Math.min(100000000,profile.bank+Math.max(0,g.fare)+35);save()}
  sfx(g.outcome==='win'?'win':'lost')
  showResult()
  if(g.outcome==='win')confetti()
}
function showResult(){
  const win=g.outcome==='win',champ=win&&g.level===lines.length-1
  const title=champ?'إنت ملك الأسفلت!':win?'وصلنا بالسلامة!':g.hp&&g.mood?'الكراسي فاضية!':'عَ السمكري يا ريس!'
  const copy=champ?'خلّصت الخمس خطوط. القاهرة بقت ملعبك!':win?'اللي نازل يلمّ حاجته. فتحنا خط '+lines[g.level+1].to+'!':g.hp&&g.mood?'كان لازم توصل '+num(g.line.need)+' على الأقل. تابع وجهة الركاب ومواقفهم.':'الصاج أو أعصاب الركاب خلصوا! هدّي وافتح سكتك بالكلاكس.'
  const rank=g.hp===g.maxHp&&g.missed===0?'باشا الخط':g.tips>=10?'ملك الرَوَقان':g.hp===1?'ناجي بأعجوبة':'أسطى معتمد'
  const row=(label,value)=>'<div>'+label+'<b>'+value+'</b></div>'
  const receipt='<div class="receipt">'+row('ركاب طلعوا / وصلوا',num(g.riders)+' / '+num(g.delivered))+row('الأجرة الفعلية',money(g.baseFare))+row('فرق الفكة',money(g.adjustments))+row('حلاوة التهدية',money(g.tips))+row('عملات الطريق',money(g.coins))+row('المخالفات',money(-g.fines))+row('الحصيلة',money(g.fare))+'</div>'
  showDialog('result',title,'<p>'+copy+'</p>'+(win?'<div class="rank">★ '+rank+' ★</div>':'')+receipt,
    [...(win&&!champ?[['الخط اللي بعده',()=>start(g.level+1)]]:[]),['🔧 الجراج',()=>openGarage(true)], [champ?'من أول الجيزة':'عيد الخط',()=>start(champ?0:g.level)],['الموقف الرئيسي',home]])
}
function confetti(){
  const layer=document.createElement('div')
  layer.className='celebrate'
  for(let i=0;i<48;i++){
    const bit=document.createElement('i')
    bit.style.cssText='left:'+Math.random()*100+'%;background:'+['#e64423','#fdbf20','#1eb5c1'][i%3]+';animation-delay:'+Math.random()*.7+'s'
    layer.append(bit)
  }
  $('content').append(layer)
  setTimeout(()=>layer.remove(),3000)
}
function burst(lane,col){
  for(let i=0;i<16;i++)g.fx.push({lane,col,life:1,dx:Math.random()*155-77,dy:Math.random()*185-75})
}
function steer(key){
  if(mode!=='running')return
  if(key==='ArrowLeft'||key==='ArrowRight'){
    g.target=Math.max(-1,Math.min(1,g.target+(key==='ArrowLeft'?-1:1)))
  }
  if(key==='Space'&&g.horn<=0){
    g.horn=g.hornMax;sfx('horn')
    for(const a of g.items){
      if(a.kind!=='car'||a.done||a.honked||a.d<g.d-2||a.d>g.d+60||Math.abs(a.lane-g.target)>.4)continue
      a.honked=true;a.away=a.lane===0?(g.d%2<1?1:-1):Math.sign(a.lane)
    }
    say(['وسّع يا هندسة!','الكلاكس لغة الحوار','عدّيني وأدّيك دعوة'][Math.floor(g.time)%3],1.1)
  }
}
function keyName(e){return ({KeyA:'ArrowLeft',KeyD:'ArrowRight',KeyS:'ArrowDown',KeyW:'ArrowUp'})[e.code]||e.code}
window.addEventListener('keydown',e=>{
  if(mode==='fare'&&/^Digit[123]$/.test(e.code)){e.preventDefault();if(!e.repeat){const n=Number(e.code.slice(-1))-1;const choice=g.pendingFare?.options[n];if(choice!==undefined)answerFare(choice)}return}
  if(e.repeat&&['Space','Enter','KeyP','Escape'].includes(e.code)){e.preventDefault();return}
  if(e.code==='KeyP'&&mode==='paused'){resume();return}
  if(mode==='home'&&!panel.open&&e.code==='Enter'&&document.activeElement===document.body){$('start').click();return}
  if(mode!=='running')return
  const k=keyName(e)
  if(k==='Escape'||k==='KeyP'){e.preventDefault();pause();return}
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(k))return
  e.preventDefault()
  if(!e.repeat){pressed.add(k);steer(k)}
})
window.addEventListener('keyup',e=>pressed.delete(keyName(e)))
document.querySelectorAll('[data-key]').forEach(b=>{
  const k=b.dataset.key
  b.onpointerdown=e=>{
    e.preventDefault();b.setPointerCapture(e.pointerId);pressed.add(k);steer(k);b.classList.add('held')
  }
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>{pressed.delete(k);b.classList.remove('held')}
  b.oncontextmenu=e=>e.preventDefault()
})

function mood(delta){g.mood=Math.min(100,Math.max(0,g.mood+delta))}
function alight(stop,clean){
  const passengers=g.seats.filter(p=>p.destination===stop)
  if(!passengers.length)return
  g.seats=g.seats.filter(p=>p.destination!==stop)
  if(clean){g.delivered+=passengers.length;mood(4);say(num(passengers.length)+' نزلوا بالسلامة!')}
  else {g.missed+=passengers.length;mood(-12*passengers.length);say('يا عم عدّيت '+passengers[0].nameOfStop+'!');sfx('miss')}
}
function collectFare(passengers){
  if(!passengers.length)return
  const problem=F.fareProblem(passengers,g.line.price)
  if(profile.quiz)g.pendingFare={...problem,passengers}
  else {g.baseFare+=problem.total;g.fare+=problem.total;passengers.forEach(p=>p.paid=true)}
}
function board(stop){
  alight(stop.index,true)
  const available=14-g.seats.length
  const seats=stop.passengers.slice(0,available).map(p=>({...p}))
  if(seats.length){
    g.seats.push(...seats);g.riders+=seats.length
    const tip=g.v<=40?(5+profile.upgrades.ac)*seats.length:0
    g.tips+=tip;g.fare+=tip;mood(tip?5:0);collectFare(seats)
    sfx('cash');burst(stop.lane,'#58ffb8')
    say(tip?'سواقتك عسل! '+money(tip)+' حلاوة':seats[0].emoji+' '+seats[0].quote,2.4)
  }
}
function showFare(){
  const pr=g.pendingFare;if(!pr)return
  halt();mode='fare'
  const who=pr.passengers.map(p=>p.emoji+' '+p.name).join('، ')
  const actions=pr.options.map((change,i)=>['<span>('+num(i+1)+') رجّع '+money(change)+'</span>',()=>answerFare(change)])
  actions.push(['خلّي الحساب تلقائي',()=>answerFare(null)])
  showDialog('fare','هات الفكة يا أسطى!', '<p>'+who+'</p><p>دفعوا <b>'+money(pr.paid)+'</b> • الأجرة بالزيادات <b>'+money(pr.total)+'</b></p><p>رجّع باقي كام؟</p>',actions)
}
function answerFare(choice){
  if(mode!=='fare'||!g.pendingFare)return
  const pr=g.pendingFare,correct=choice===pr.change
  const cash=choice===null?pr.total:correct?pr.total+3+2*profile.upgrades.changeBox:Math.max(0,Math.min(pr.total-3,pr.paid-choice))
  g.baseFare+=pr.total;g.adjustments+=cash-pr.total;g.fare+=cash
  pr.passengers.forEach(p=>p.paid=true);g.pendingFare=null
  if(choice!==null&&!correct)mood(-5)
  panel.close();mode='running';sfx(choice===null||correct?'cash':'miss')
  say(choice===null?'الأجرة اتحسبت تلقائيًا':correct?'باقي مظبوط يا معلم!':'الفكة مش مظبوطة!');run()
}
function step(dt){
  g.time+=dt;g.notice-=dt;g.hit-=dt;g.horn=Math.max(0,g.horn-dt)
  g.brake=pressed.has('ArrowDown')
  const desired=g.brake?22:pressed.has('ArrowUp')?94+5*profile.upgrades.turbo:56
  g.v+=Math.sign(desired-g.v)*Math.min(Math.abs(desired-g.v),(g.brake?72:34)*dt)
  g.d+=dt*g.v/3.6
  g.x+=Math.sign(g.target-g.x)*Math.min(Math.abs(g.target-g.x),dt*3.45)
  for(const p of g.fx)p.life-=dt*1.4
  g.fx=g.fx.filter(p=>p.life>0)
  for(const a of g.items){
    if(a.done)continue
    if(a.kind==='car'){
      a.d+=a.speed*dt
      // A driver pulls off at the curb before reaching a boarding zone.
      if(!a.honked&&g.stops.some(s=>!s.done&&s.lane===a.lane&&Math.abs(a.d-s.d)<22)){
        a.honked=true;a.away=a.lane
      }
      if(a.honked){
        a.lane+=a.away*dt*3.8
        if(Math.abs(a.lane)>2.5)a.done=true
        continue
      }
    }
    const z=a.d-g.d,dx=Math.abs(g.x-a.lane)
    if(a.kind==='car'&&!a.honked&&z<4&&z> -3&&dx<.59&&g.hit<=0){
      g.hp--;mood(-10);g.hit=1.8;g.v=26;a.done=true;sfx('hit');burst(g.x,'#ff5330')
      say(g.hp>1?'دي لسه طالعة من الدوكو!':'فاضل خبطة ونبيعها خردة!')
      if(!g.hp)return
    }
    if(a.kind==='coin'&&Math.abs(z)<2.4&&dx<.44){
      g.fare+=2;g.coins+=2;a.done=true;sfx('coin');burst(a.lane,'#ffdc32')
    }
    if(a.kind==='stop'&&Math.abs(z)<5&&dx<.49){a.done=true;board(a)}
    if(a.kind==='radar'&&z<2){
      a.done=true
      if(g.v>a.limit){const fine=Math.min(g.fare,10+g.level*2);g.fines+=fine;g.fare-=fine;mood(-5);say('الرادار صوّرك! −'+money(fine));sfx('miss')}
      else {say('عدّيت الرادار بالسلامة!');sfx('coin')}
    }
    if(a.kind==='bump'&&z<2){
      a.done=true
      if(g.v>40+profile.upgrades.suspension*10&&g.hit<=0){g.hp=Math.max(0,g.hp-1);g.hit=1.4;mood(-9);sfx('hit');say('مطب! الركاب طاروا من الكراسي!')}
      else say('مطب عدى على خير يا ريس!')
    }
    if(z< -5&&!a.done){
      a.done=true
      if(a.kind==='stop'){alight(a.index,false);sfx('miss');say('يا أسطى! نسيتني على الرصيف!')}
    }
  }
}
function setText(id,text){const el=$(id);if(el.textContent!==text)el.textContent=text}
function hud(){
  setText('people','وصل '+num(g.delivered)+'/'+num(g.line.need))
  setText('cash',money(g.fare))
  setText('life','♥ '+num(g.hp)+'/'+num(g.maxHp))
  const next=g.stops.find(a=>!a.done)
  setText('lineName',route(g.level))
  setText('guide',next?(next.lane>0?'→ يمين':'شمال ←')+' • '+next.name+' • '+num(Math.max(0,next.d-g.d))+' م':'آخر الخط • '+num(Math.max(0,g.length-g.d))+' م')
  const alighting=g.seats.find(p=>next&&p.destination===next.index)
  setText('routeExtra','🪑 '+num(g.seats.length)+'/١٤ • 😌 '+num(g.mood)+'%'+(alighting?' • نزول عند '+alighting.nameOfStop:''))
  const radar=g.items.find(a=>!a.done&&a.kind==='radar'&&a.d>=g.d&&a.d-g.d<55)
  const bump=g.items.find(a=>!a.done&&a.kind==='bump'&&a.d>=g.d&&a.d-g.d<45)
  $('guide').style.background=next&&Math.abs(g.x-next.lane)<.49?'#5dfab8':'#ffda4e'
  const danger=g.items.some(a=>a.kind==='car'&&!a.done&&!a.honked&&Math.abs(a.lane-g.target)<.55&&a.d-g.d<30&&a.d-g.d>3)
  $('bubble').hidden=g.notice<=0||danger||!!radar||!!bump
  $('warning').hidden=!(danger||radar||bump)
  setText('warning',danger?(g.horn<=0?'كلاكس!':'غيّر الحارة!'):radar?'📸 رادار ٦٥ كم/س':'⚠️ مطب • هدّي')
  $('progress').firstElementChild.style.width=(100*Math.min(1,g.d/g.length))+'%'
  setText('speed',num(g.v)+' كم/س')
  $('hornBtn').classList.toggle('cool',g.horn>0)
  $('hornBtn').dataset.time=g.horn>0?num(Math.ceil(g.horn)):''
  if(rpm){
    rpm.gain.setTargetAtTime(.103,audio.currentTime,.07)
    engine.frequency.setTargetAtTime(43+g.v*.91,audio.currentTime,.055)
  }
}
function run(){
  last=performance.now()
  render(g);hud()
  frame=requestAnimationFrame(loop)
}
function loop(now){
  if(mode!=='running')return
  let remaining=Math.min(.125,Math.max(0,(now-last)/1000));last=now
  while(remaining>0&&g.hp&&g.mood&&g.d<g.length&&!g.pendingFare){
    const dt=Math.min(1/60,remaining)
    step(dt);remaining-=dt
  }
  if(g.hp>0&&g.mood>0&&g.d>=g.length)alight(g.line.stops.length,true)
  render(g);hud()
  const result=F.outcome(g)
  if(result!=='running'){finalizeTrip();return}
  if(g.pendingFare){showFare();return}
  frame=requestAnimationFrame(loop)
}
