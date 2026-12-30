// Cairo panorama. Everything is drawn once per sky / screen size.
const ink='#142843'
function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function path(c,d,fill,stroke,width=1){
  const p=new Path2D(d)
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
}
function disc(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
function local(c,x,y,s,f,sy=s){c.save();c.translate(x,y);c.scale(s,sy);f();c.restore()}
function fade(c,top,bottom,y,h){const g=c.createLinearGradient(0,y,0,h);g.addColorStop(0,top);g.addColorStop(1,bottom);return g}
function randomSequence(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function tower(c,x,y,s){
  local(c,x,y,s,()=>{
    path(c,'M-28 0 Q-7 -188 -26 -310H26Q7 -188 28 0Z','#e1a568','#795657',3)
    for(let i=0;i<15;i++){
      let a=i*20,b=16+10*((a-160)/160)**2
      path(c,`M${-b} ${-a} l${b} -21 ${b} 21 -${b} -4Z`,'#955e4e')
      path(c,`M${-b} ${-a} l${b} 18 ${b} -18`,null,'#ffe09d',3)
    }
    box(c,-2,-416,4,69,'#4d4550')
    for(const [h,w,col] of [[350,17,'#594858'],[344,23,'#ffdc96'],[338,30,'#6e5053'],[328,33,'#ffe6a8'],[322,34,'#634752'],[314,30,'#f9c581']])box(c,-w,-h,w*2,8,col)
  })
}
function mosque(c,x,y,s,col){
  local(c,x,y,s,()=>{
    for(let i of [-90,90]) local(c,i,0,1,()=>{
      path(c,'M-10 0L-6 -138H6L10 0M-6 -140L0 -189 6 -140Z',col)
      for(let k of [80,113,135])box(c,-11,-k,22,6,col)
    })
    disc(c,0,-47,56,col);box(c,-79,-53,158,56,col);box(c,-2,-129,4,29,col)
    for(let i of [-57,57])disc(c,i,-44,23,col)
  })
}
function palm(c,x,y,s){
  local(c,x,y,s,()=>{
    path(c,'M-11 0Q14 -89 -1 -184L8 -186Q33 -87 10 0Z','#ac6040','#443341',4)
    for(let i=0;i<6;i++) path(c,`M10 ${-28*i}l-10 -12`,null,'#74433b',4)
    local(c,5,-180,1,()=>{
      for(let i of [-1,1])local(c,0,0,i,()=>{
        for(let j=0;j<4;j++){
          c.save();c.rotate(-1+j*.67+i*.1);c.scale(1-j*.055,1)
          path(c,'M0 0Q54 -51 105 19L80 10 70 -2 72 10 56 4 43 -9 47 4 27 0 21 -5Z', ['#66a341','#328553','#267665','#0c5557'][j],'#21444a',2.7)
          path(c,'M6 -3Q48 -28 87 4Q49 -22 6 -3','#bbcf56')
          c.restore()
        }
      },1)
    })
  })
}
function flats(c,x,y,w,h,r,front=false,night=false){
  const col=['#ffc277','#f9a661','#f9cf8b','#ed9260','#ffa267'][Math.floor(r()*5)]
  box(c,x,y-h,w,h,col);box(c,x+w*.7,y-h,w*.3,h,'#be6650')
  for(let j=y-h+12;j<y-14;j+=front?39:23){
    for(let i=x+6;i<x+w-11;i+=front?23:15){
      box(c,i,j,front?13:8,front?21:12,night&&r()<.43?'#ffec97':'#644555')
      box(c,i,j,front?13:8,3,'#964f47')
      if(front&&r()<.29){box(c,i,j+10,17,9,'#fff0bd');disc(c,i+5,j+14,3,'#c1835f')}
    }
    if(front){
      box(c,x-4,j+22,w+8,6,'#975244');box(c,x-4,j+19,w+8,6,'#ffda8f')
      box(c,x-3,j+9,w+6,2,'#974644')
      for(let i=x;i<x+w;i+=10)box(c,i,j+10,1.6,9,'#974644')
      if(r()<.5)for(let a=0;a<4;a++)box(c,x+3+a*13,j+10,11,7+r()*11,['#d7483a','#ffefa7','#2793a8','#ff712c'][a])
    }
  }
  box(c,x-3,y-h,w+6,6,'#904957');box(c,x-3,y-h-4,w+6,6,'#ffe4a5')
  if(r()<.6){box(c,x+10,y-h-25,2,22,'#80424d');path(c,`M${x} ${y-h-32}q-1 30 25 16Z`,'#844556')}
  if(r()<.5){box(c,x+w*.68,y-h-25,18,22,'#77414a');box(c,x+w*.68,y-h-23,15,14,'#b06049')}
}
function panorama(c,phase=0,menu=false){
  const r=randomSequence(123)
  c.lineJoin=c.lineCap='round'
  const sky=[['#25bed9','#fff4bc'],['#a465b4','#ffb05c'],['#112649','#646199']][phase]
  box(c,0,0,1600,630,fade(c,...sky,0,560))
  if(phase===2)for(let i=0;i<170;i++)disc(c,1600*r(),480*r(),r()*2,'#fff9d8')
  const sx=menu?467:phase===0?480:1050,sy=menu?213:225
  for(let i=4;i>0;i--)disc(c,sx,sy,98+i*22,'#fffbc718')
  disc(c,sx,sy,98,phase===1?'#fff2a5':'#fffbcc')
  if(phase===2)disc(c,sx+36,sy-27,90,'#303963')
  for(let i=0;i<18;i++){
    local(c,1600*r()-140,65+r()*350,.32+r(),()=>{
      path(c,'M0 0Q23 -15 64 -16Q70 -52 111 -37C120 -93 202 -107 221 -52Q249 -74 268 -37Q299 -47 322 -16L389 -9Q372 -2 0 0',phase===2?'#9386a241':phase===1?'#ffcd986e':'#fffae4bf')
      box(c,136,8,188,4,'#fffae452')
    })
  }
  for(let i=0;i<3;i++){
    let x=menu?630:850
    local(c,x+i*45,menu?116+i*i*10:100+i*16,.8-i*.12,()=>path(c,'M-22 -6Q-7 -9 0 3Q6 -7 21 -9Q12 -2 0 10Z','#1f465b'))
  }
  for(let i=0;i<1600;i+=30)box(c,i,430-r()*94,42,240,'#a7b4a1')
  mosque(c,menu?775:1170,465,1.35,'#658e90')
  mosque(c,1380,475,1,'#6b8c8d')
  if(!menu&&phase===0){
    path(c,'M200 490L465 257 633 490Z','#e8a661');path(c,'M465 257L633 490 514 490Z','#b96c4e')
    path(c,'M66 490L277 314 431 490Z','#ffc26e');path(c,'M277 314L431 490 344 490Z','#ca794b')
  }
  tower(c,menu?333:650,511,menu?1.08:.99)
  for(let i=0;i<1600;){let w=40+r()*55;flats(c,i,535,w,75+r()*75,r,false,phase===2);i+=w}
  for(let i=0;i<1600;i+=95)if(i<245||i>1350)flats(c,i,586,96,200+r()*154,r,true,phase===2)
  if(phase)box(c,0,293,1600,309,fade(c,'#40235900',phase===1?'#a23e5444':'#081745cb',293,520))
  if(!menu)return
  for(let i=0;i<1600;i+=37)box(c,i,490,4,64,ink)
  box(c,0,491,1600,5,ink);box(c,0,511,1600,30,'#875554');box(c,0,511,1600,8,'#ffdfa1')
  for(let i=0;i<1600;i+=158){box(c,i,541,29,94,'#a25a44');box(c,i-15,541,60,21,'#713d44')}
  for(let i=0;i<1600;i+=23){disc(c,i,581+r()*16,28+r()*21,'#3c7560');disc(c,i,598+r()*10,27,'#245465')}
  palm(c,1480,595,1.35);palm(c,120,603,1.63)
  path(c,'M0 66Q130 165 292 109Q112 196 0 70M0 104Q117 168 232 130Q117 180 0 108',ink)
  for(let i=0;i<1600;i+=52)box(c,i,616,52,26,i%104?'#f9d89e':ink)
}
function street(c){
  panorama(c,0,true)
  box(c,0,642,1600,260,fade(c,'#805461','#24324d',642,895))
  path(c,'M0 645H1600V663L0 662M0 697L706 687 0 716M1600 681L1123 674 1600 706M1600 822L1017 716 1600 774M0 799L290 739 0 837','#d58a66')
  path(c,'M0 746L314 714 0 760M1550 761L1189 697 1360 720 1600 755V768M1025 811L911 744 1154 858 1084 857M0 849L130 797 0 877','#ffe6a9')
  const r=randomSequence(89)
  for(let i=0;i<200;i++)box(c,r()*1600,650+r()*232,10+r()*91,1+r()*2,'#f6a27b42')
}

