// Distances along the route are in metres. Reuse the skyline and roadside sprites.
let sky,props
function artwork(width,height,paint){
  const sheet=document.createElement('canvas')
  sheet.width=width;sheet.height=height
  const c=sheet.getContext('2d')
  c.lineJoin=c.lineCap='round';paint(c)
  return sheet
}
function prepareRoad(level,routeId){
  sky=artwork(1600,540,c=>{
    panorama(c,level)
    if(routeId===4){path(c,'M1030 165L1172 152 1220 110 1242 110 1216 152 1330 154 1390 171 1330 181 1215 173 1242 220 1220 220 1170 175 1030 169Z','#5c8298',ink,3)}
    if(routeId===3)for(let x of [140,1460]){box(c,x,180,9,325,'#29384e');disc(c,x+4,180,45,'#ffda6c30');disc(c,x+4,180,12,'#fff0b0')}
  })
  props=[
    artwork(260,300,c=>palm(c,130,300,1)),
    artwork(260,300,c=>{
      path(c,'M120 300L127 30Q130 7 152 7H242V17H150Q139 16 140 31L140 300Z','#485268',ink,4)
      box(c,196,15,53,12,level===2?'#fff587':'#fff0ce')
      if(level===2)disc(c,220,20,40,'#ffda6c3a')
    }),
    artwork(260,300,c=>{
      box(c,45,154,151,142,'#db673d')
      box(c,52,163,137,88,'#1b3848')
      for(let j=0;j<3;j++){
        for(let k=0;k<7;k++)box(c,58+k*18,166+j*28,10,20,['#ffc339','#e85025','#4fcab1'][(k+j)%3])
        box(c,52,186+j*28,137,6,'#ea8851')
      }
      for(let k=0;k<9;k++)box(c,30+k*20,120,20,43,k%2?'#f85739':'#fff6c8')
      box(c,45,78,150,42,ink)
      label(c,'شاي عَ الماشي',120,100,23,'#ffe293')
    }),
    artwork(260,300,c=>flats(c,0,300,260,280,randomSequence(48),true,level===2))
  ]
  if(level>0)for(const img of props.slice(2)){
    const c=img.getContext('2d');c.globalCompositeOperation='source-atop'
    box(c,0,0,img.width,img.height,level===1?'#8d2f4b40':'#1120508a')
  }
}
function label(c,txt,x,y,n,color='#fff9dc'){
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=color
  c.font='bold '+n+'px Tahoma, Arial';c.fillText(txt,x,y)
}
function rect(c,x,y,w,h,r,fill,stroke,l=3){
  c.beginPath();c.roundRect(x,y,w,h,r)
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=l;c.stroke()}
}
function shadow(c,w,h){
  c.fillStyle='#0b142a88';c.beginPath();c.ellipse(0,-2,w,h,0,0,7);c.fill()
}
function microbus(c,braking,level,paint){
  shadow(c,117,15)
  for(const i of [-1,1]){
    rect(c,i*67-15,-50,30,50,7,'#172339',ink,5)
    rect(c,i*96-9,-117,18,28,5,'#37617b',ink,5)
    box(c,i*91-6,-97,14,5,ink)
  }
  path(c,'M-90 -27L-90 -92 -82 -161Q-81 -177 -65 -178Q0 -182 65 -178Q81 -177 82 -161L90 -92V-27Q88 -20 78 -19H-78Q-88 -20 -90 -27Z',fade(c,'#fffadd','#b9d9dc',-178,-20),ink,5)
  rect(c,-73,-160,146,77,8,fade(c,'#143458','#347699',-158,-89),ink,5)
  path(c,'M-68 -153L-41 -157 -70 -101ZM-61 -86L-25 -157 -12 -157 -48 -86M37 -157H69L33 -86H4','#72d9e830')
  for(let i of [-1,1]){
    disc(c,48*i,-100,13,ink)
    rect(c,48*i-19,-100,38,14,5,ink)
  }
  label(c,'الحلوة ماشية',0,-131,19,'#fff3c2')
  path(c,'M-51 -114H51',null,'#36ced3',2)
  rect(c,-24,-173,48,6,3,braking?'#ff4822':'#a02a22')
  box(c,-88,-78,176,15,paint.color);box(c,-88,-77,176,4,paint.light)
  rect(c,-18,-66,36,6,3,ink)
  for(let i of [-1,1]){
    rect(c,77*i-10,-72,20,43,5,braking?'#ff5134':'#dd2c23',ink,4)
    box(c,77*i-8,-69,16,10,'#ffb818')
    box(c,77*i-8,-43,16,6,'#fffdf4')
    if(braking||level===2)disc(c,77*i,-52,22,'#ff460539')
  }
  rect(c,-93,-32,186,14,5,'#3a5267',ink,4)
  rect(c,-31,-54,62,28,3,'#fff5de',ink,3)
  box(c,-29,-52,58,6,'#ff811b');label(c,'س م ك ١٢٣',0,-35,12,ink)
}
function traffic(c,type,level,alert){
  const paint=['#ffc538','#f24f3c','#f9f7d5','#30b8b8'][type]
  shadow(c,106,13)
  for(let i of [-1,1])rect(c,i*65-14,-41,28,41,5,ink)
  if(type===0)rect(c,-30,-134,60,24,5,'#ffdd50',ink,5)
  path(c,'M-90 -23V-66L-68 -112Q-65 -118 -54 -118H54Q65 -118 68 -112L90 -66V-23Z',paint,ink,5)
  path(c,'M-66 -71L-52 -109H52L66 -71Z','#20445f',ink,4)
  path(c,'M-43 -105H-16L-43 -74H-56M12 -105H43L14 -74H-15','#8ed6e544')
  rect(c,-93,-39,186,21,4,'#405166',ink,4)
  for(let i of [-1,1]){
    rect(c,62*i-22,-63,44,22,5,'#ff391c',ink,3)
    box(c,62*i-14,-60,28,6,alert?'#ffffb5':'#ff9655')
    if(level===2||alert)disc(c,62*i,-53,22,'#ff00003b')
  }
  rect(c,-24,-48,48,20,2,'#fffce6',ink,3)
  if(type===0)label(c,'TAXI',0,-123,16,ink)
  if(alert)label(c,'!!',0,-162,52,'#ffbf20')
}
function passenger(c,t,look){
  shadow(c,36,6)
  rect(c,-15,-64,12,64,5,ink);rect(c,5,-64,12,64,5,ink)
  const shirt=['#ff672e','#00d0c2','#ffca18','#ce73de'][look]
  rect(c,-21,-102,42,60,11,shirt,ink,4)
  path(c,'M-19 -94L-35 -68M16 -91L33 -107 36 -134',null,ink,15)
  path(c,'M-19 -94L-35 -68M16 -91L33 -107 36 -134',null,shirt,8)
  disc(c,36,-136+3*Math.sin(t*8),9,'#ffbd70')
  disc(c,0,-116,23,ink);disc(c,0,-114,19,'#ffbf75');disc(c,0,-128,14,ink)
  disc(c,-9,-112,3,ink);disc(c,8,-112,3,ink)
  if(look===1){rect(c,-21,-119,42,12,5,ink);rect(c,-24,-142,48,15,8,'#fff1db',ink)}
  if(look===2){rect(c,-27,-135,46,10,5,'#ff3f28',ink);rect(c,14,-63,25,30,3,'#af764e',ink)}
  if(look===3){path(c,'M-22 -102Q-36 -144 0 -145Q33 -145 26 -101L35 -85L-31 -87Z','#893c86',ink,4);disc(c,0,-115,17,'#ffd392');for(let x of [-8,8])disc(c,x,-115,3,ink)}
}
function render(g){
  const c=ctx,t=g.time,L=g.line.style
  const horizon=H*(W<H?.34:.365),base=H*(W<H?.79:.865)
  const span=Math.min(W*.299,H*.47)
  const bend=d=>Math.sin(d/111+L*1.9)*.43+Math.sin(d/74)*.12
  function at(z,lane=0){
    const f=24/(24+z), shift=(bend(g.d+z)-bend(g.d))*Math.min(1,z/100)
    return {x:W/2+span*((lane-.33*g.x)*f+shift*(1-f)*.65),y:horizon+(base-horizon)*f,f}
  }
  c.save()
  if(g.hit>1.45)c.translate(Math.sin(t*116)*6,0)
  const sw=Math.max(W*1.1,horizon*2.77)
  c.drawImage(sky,(W-sw)/2-bend(g.d)*W*.05,0,sw,horizon*1.04)
  box(c,0,horizon,W,H-horizon,['#dfad73','#b86c66','#323650'][L])
  const roadColor=fade(c,...[['#786679','#343c54'],['#855575','#303455'],['#393558','#131c37']][L],horizon,H)
  function strip(a,b,x1,x2,col){
    c.beginPath()
    c.moveTo(a.x+span*a.f*x1,a.y);c.lineTo(a.x+span*a.f*x2,a.y)
    c.lineTo(b.x+span*b.f*x2,b.y+.75);c.lineTo(b.x+span*b.f*x1,b.y+.75)
    c.closePath();c.fillStyle=col;c.fill()
  }
  const offset=g.d%4
  let last={x:at(280).x,y:horizon-1,f:0}
  for(let i=78;i>=-4;i--){
    const z=i*4-offset
    const p=at(z),row=i+Math.floor(g.d/4)
    strip(last,p,-1.62,1.62,roadColor)
    strip(last,p,-1.62,1.62,row%2?'#ffffff06':'#0c1c3211')
    for(let k of [-1,1]){
      strip(last,p,k*1.76,k*2.72,['#f1be88','#c47569','#434663'][L])
      strip(last,p,k*1.76,k*1.8,'#182c4555')
      strip(last,p,k*1.62,k*1.76,row%2?'#fff0c8':'#1d2a40')
      strip(last,p,k*1.51,k*1.55,'#ffce50')
      if(row%2)strip(last,p,k*.48,k*.52,'#fff1c9')
    }
    last=p
  }
  const objects=[]
  for(let i=Math.floor((g.d-12)/18);i<(g.d+234)/18;i++){
    const z=i*18-g.d
    if(z< -12)continue
    for(let k of [-1,1]){
      const id=[0,1,3,0,2,1,3,1][(i+k*2+16)%8],p=at(z,k*(id===3?3.86:2.21))
      objects.push({z,paint(){
        const w=span*p.f*(id===3?2.56:1.24)
        if(p.x+w<0||p.x-w>W)return
        local(c,p.x,p.y,id===2?1:-k,()=>{
          path(c,`M${-w*.18} 0l${w*.43} ${-w*.063} ${w*.2} ${w*.05} ${-w*.3} ${w*.025}Z`,'#432e4a44')
          c.drawImage(props[id],-w/2,-w*300/260,w,w*300/260)
        },1)
      }})
    }
  }
  for(const a of g.items){
    const z=a.d-g.d
    if(z< -10||z>240||a.done||a.kind==='stop'&&z>144)continue
    const p=at(z,a.lane)
    objects.push({z,paint(){
      const u=p.f*span/290
      if(a.kind==='stop'){
        strip(at(z+8),at(z-5),a.lane-.46,a.lane+.46,'#00ecbf99')
        for(let j=0;j<3;j++)strip(at(z+4*j),at(z+4*j-.6),a.lane-.45,a.lane+.45,'#cdffce')
        const q=at(z,1.79*a.lane)
        local(c,q.x,q.y,u*1.7,()=>passenger(c,t,a.look))
        local(c,p.x,p.y-12*u,Math.max(u,.235),()=>{
          const y=-135+Math.sin(t*5)*9
          local(c,0,y,1,()=>{
            path(c,'M-26 -4H-53L0 43 53 -4H26V-42H-26Z','#38fdb5',ink,6)
            disc(c,0,-86,52,ink);disc(c,0,-86,45,'#31e8ad')
            disc(c,0,-103,14,ink);rect(c,-26,-84,52,25,12,ink)
          })
        })
      }else if(a.kind==='coin'){
        local(c,p.x,p.y-u*64,u,()=>{
          const w=40*(.46+.54*Math.abs(Math.cos(t*4+a.d)))
          local(c,0,0,w/40,()=>{
            disc(c,0,0,45,ink);disc(c,0,0,40,'#ffad14');disc(c,0,-3,34,'#ffed66');disc(c,0,-3,27,'#ffbb12')
            label(c,'ج',0,-9,37,'#994b18')
          },1)
        })
      }else if(a.kind==='radar'){
        const side=at(z,2.13)
        local(c,side.x,side.y,u,()=>{box(c,-6,-150,12,150,ink);rect(c,-52,-192,104,62,8,'#fff4c7',ink,5);label(c,'٦٥',0,-159,34,'#bc311e')})
      }else if(a.kind==='bump'){
        strip(at(z+3),at(z-1),-1.57,1.57,'#eab327')
        for(let j=-1.5;j<1.5;j+=.4)strip(at(z+3),at(z-1),j,j+.16,ink)
      }else local(c,p.x,p.y,u,()=>traffic(c,a.type,L,a.honked))
    }})
  }
  const end=g.length-g.d
  if(end<160){
    const p=at(end)
    objects.push({z:end,paint(){
      local(c,p.x,p.y,p.f*span/290,()=>{
        for(let i of [-1,1])box(c,i*457-9,-345,18,345,ink)
        rect(c,-470,-383,940,106,8,ink)
        for(let i=0;i<28;i++)for(let j=0;j<3;j++)if((i+j)%2)box(c,i*33-462,j*33-380,33,33,'#ffedcc')
        rect(c,-175,-396,350,130,20,'#ffcb29',ink,7);label(c,'آخر الخط',0,-331,60,ink)
      })
    }})
  }
  objects.sort((a,b)=>b.z-a.z).forEach(o=>o.paint())
  const player=at(0,g.x)
  if(L===2)local(c,player.x,base,span/290,()=>{
    path(c,'M-91 -50 L-132 -355H133L91 -50Z',fade(c,'#fff8a800','#fff8a851',-355,-65))
  })
  local(c,player.x,base+Math.sin(t*17)*1.25,span/290,()=>{
    c.rotate((g.target-g.x)*.07)
    if(g.hit>0&&Math.sin(t*24)>0)c.globalAlpha=.52
    microbus(c,g.brake,L,g.livery)
    if(g.horn>g.hornMax-.64){
      for(let i of [-1,1])local(c,i*96,-119,i,()=>path(c,'M16 -12L47 -45 60 -26 19 0M21 16L61 7 61 29Z','#ffdb33',ink,4),1)
    }
  })
  for(let a of g.fx){
    const p=at(0,a.lane)
    c.globalAlpha=Math.min(1,a.life*3)
    const y=base-span*.65-(1-a.life)*77
    disc(c,p.x+a.dx*(1-a.life),y+a.dy*(1-a.life)**2,4*a.life,a.col)
  }
  c.restore()
}
