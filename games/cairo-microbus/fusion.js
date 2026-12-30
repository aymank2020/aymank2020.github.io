// Pure, shared career and fare rules; classic script and Node test entry point.
(function(root){
  const PARTS=Object.freeze({
    bumper:{name:'صدام حديد',costs:[120,240,400],detail:'يزوّد قلوب التحمل'},
    suspension:{name:'مساعدين',costs:[100,190,300],detail:'يحمي من المطبات: حد السرعة الآمن أعلى'},
    horn:{name:'كلاكس تريلا',costs:[90,170,270],detail:'يشحن الكلاكس أسرع'},
    turbo:{name:'فتيس سريع',costs:[110,220,340],detail:'بنزين أقوى على الخطوط الطويلة'},
    ac:{name:'تكييف يا باشا',costs:[100,200,340],detail:'حلاوة زيادة عند التهدية'},
    changeBox:{name:'علبة الفكة',costs:[80,150,280],detail:'بونص لسلسلة الفكة الصح'}
  })
  const LIVERIES={classic:{name:'أزرق رمسيس',color:'#007bbc',light:'#00bee8',hue:0},copper:{name:'نحاسي التحرير',color:'#a95227',light:'#fda74c',hue:155},mint:{name:'أخضر النيل',color:'#188969',light:'#51e6b2',hue:305}}
  const TYPES=[
    {name:'الموظف',emoji:'💼',bonus:0,look:0,quote:'الحقني على الشغل يا ريس!'},
    {name:'طالب',emoji:'🎒',bonus:0,look:2,quote:'معلش يا أسطى معايا فكة!'},
    {name:'الحاجة',emoji:'🛍️',bonus:0,look:3,quote:'ربنا يوسع طريقك يا ابني'},
    {name:'السائح',emoji:'📷',bonus:20,look:1,quote:'Excuse me… على جنب لو سمحت!'},
    {name:'التاجر',emoji:'🍉',bonus:5,look:1,quote:'خلي بالك من البضاعة يا ريس!'}
  ]
  const finite=(v,min,max,fallback)=>Number.isSafeInteger(v)?Math.max(min,Math.min(max,v)):fallback
  function cleanSave(raw){
    const v=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{}
    const scores=Array.from({length:5},(_,i)=>finite(Array.isArray(v.scores)?v.scores[i]:null,0,1000000,0))
    const firstIncomplete=scores.findIndex(x=>x===0)
    const upgrades=Object.fromEntries(Object.keys(PARTS).map(k=>[k,finite(v.upgrades?.[k],0,3,0)]))
    return {scores,unlockedLevel:firstIncomplete<0?5:firstIncomplete+1,bank:finite(v.bank,0,100000000,0),
      upgrades,muted:v.muted===true,quiz:v.quiz===true,livery:Object.hasOwn(LIVERIES,v.livery)?v.livery:'classic'}
  }
  function buy(profile,id){
    if(!Object.hasOwn(PARTS,id))return false
    const n=profile.upgrades[id],cost=PARTS[id].costs[n]
    if(!Number.isSafeInteger(cost)||profile.bank<cost)return false
    profile.bank-=cost;profile.upgrades[id]=n+1;return true
  }
  function fareProblem(seats,price,rand=Math.random){
    if(!seats.length)throw new Error('fare needs actual seats')
    const total=seats.reduce((s,p)=>s+price+(p.bonus||0),0)
    const possible=[5,10,20,50,100,200,500].filter(v=>v>=total)
    const paid=possible.length?possible[Math.floor(rand()*possible.length)]:total
    const change=paid-total
    if(change===0)return {total,paid,change,options:[0]}
    const values=new Set([change])
    for(const offset of [-10,10,-5,5,-20,20,1,-1]){
      if(values.size>=3)break
      const n=change+offset
      if(n>=0&&n<=paid)values.add(n)
    }
    if(values.size<3)values.add(0)
    const options=[...values]
    for(let i=options.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[options[i],options[j]]=[options[j],options[i]]}
    return {total,paid,change,options}
  }
  // Called only after all hazards in the frame, so destruction has priority.
  function outcome(run){
    if(run.hp<=0||(run.mood??100)<=0)return 'loss'
    if(run.d<run.length)return 'running'
    return run.delivered>=run.line.need?'win':'loss'
  }
  const api={PARTS,LIVERIES,TYPES,cleanSave,buy,fareProblem,outcome}
  if(typeof module!=='undefined'&&module.exports)module.exports=api
  else root.CairoFusion=api
})(typeof window!=='undefined'?window:globalThis)
