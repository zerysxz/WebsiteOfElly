// All scenery is drawn on a 360-pixel-high grid, with the origin at top center.
const $ = id => document.getElementById(id)
const world = $('world'), screenCtx = world.getContext('2d')
const background = document.createElement('canvas')
let ctx, half, span, seed, dust
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const rand = n => Math.floor((seed = seed * 16807 % 2147483647) / 2147483647 * n)
const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x))
const round = Math.round
function box(x,y,w,h,color){
  ctx.fillStyle = color
  ctx.fillRect(round(x),round(y),round(w),round(h))
}
function glow(x,y,w,h,color){
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(w,h)
  const g = ctx.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,color)
  g.addColorStop(1,color.slice(0,7)+'00')
  box(-1,-1,2,2,g)
  ctx.restore()
}
function fade(y,h,from,to){
  const g = ctx.createLinearGradient(0,y,0,y+h)
  g.addColorStop(0,from)
  g.addColorStop(1,to)
  return g
}
function sprite(rows,colors,x,y){
  rows.forEach((line,j)=>{
    for(let i=0;i<line.length;i++) if(colors[line[i]]) box(x+i,y+j,1,1,colors[line[i]])
  })
}
function star(x,y,s,c){
  box(x,y-s,1,s*2+1,c)
  box(x-s+1,y,s*2-1,1,c)
  if(s>2) box(x-1,y-1,3,3,c)
}
function diamond(x,y,w,h,c){
  for(let j=-h;j<=h;j++){
    const r=round(w*(1-Math.abs(j)/h))
    box(x-r,y+j,2*r+1,1,c)
  }
}
function slab(width,y,h,colors){
  const bevel=Math.min(5,Math.floor(width/4))
  box(-width,y,width*2,h,colors[0])
  box(-width+bevel,y,2*(width-bevel),h,colors[1])
  box(-width,y,width*2,1,colors[2])
  box(-width,y+h-1,width*2,1,colors[3])
}
function oval(x,y,w,h,color){
  for(let j=-h;j<=h;j++){
    const r=round(w*Math.sqrt(1-(j/h)**2))
    box(x-r,y+j,2*r+1,1,color)
  }
}
function twilight(){
  box(-half,0,2*half,154,fade(0,94,'#393166','#a27bc0'))
  box(-half,94,2*half,60,fade(94,60,'#a27bc0','#ffc1ac'))
  glow(0,132,160,94,'#ff91b7bc')
  for(let i=0;i<half;i++){
    const x=rand(half*2)-half,y=rand(110)
    box(x,y,1,1,['#fff7c9','#f6c8eb','#c5abff'][rand(3)])
    if(i%14===0)star(x,y,2,'#ffefb9')
  }
  // Little banks of sunset clouds and lights across the valley.
  for(let layer=0;layer<3;layer++){
    const y=65+layer*23
    for(let x=-half-50;x<half;x+=63+rand(38)){
      const b=y+rand(17)
      if(Math.abs(x)<26&&layer===0)continue
      ctx.globalAlpha=.36+layer*.11
      for(let i=0;i<8;i++){
        const r=3+rand(10)
        oval(x+i*6-21,b-round(r/3),r+4,round(r*.61),'#fbc2d9')
      }
      box(x-29,b,64,5,'#d891c1')
      box(x-21,b+5,58,1,'#ffc5bc')
      box(x-37,b+8,25,1,'#efb2ce')
      ctx.globalAlpha=1
    }
  }
  for(let x=-half;x<half;x+=4){
    const y=round(130+Math.sin(x*.038)*5+Math.cos(x*.13)*2)-rand(8)
    box(x,y,5,154-y,'#ab6994')
    const roof=y+8+rand(6)
    box(x,roof,4,154-roof,'#86537f')
    for(let i=roof+2;i<151;i+=3)if(rand(3))box(x+1,i,rand(2)+1,1,'#ffd397')
  }
  glow(0,54,47,47,'#ffe2a768')
  glow(0,54,24,24,'#fff1aa62')
  for(let j=-16;j<=16;j++){
    for(let i=-16;i<=16;i++){
      if(i*i+j*j<=256&&(i-7)**2+(j+5)**2>225)
        box(i,54+j,1,1,i*i+j*j>204?'#ffdc97':'#fff5cb')
    }
  }
  for(const [x,y,s] of [[7,49,3],[17,43,2],[-25,66,2],[24,64,1],[-20,38,1]]){
    star(x,y,s,'#fff5c7')
    glow(x,y,s*4,s*4,'#ffda927a')
  }
}
function fairyLights(left,right,dip){
  const height=t=>4+round(dip*4*t*(1-t))
  for(let i=left;i<right;i++)box(i,height((i-left)/(right-left)),1,1,'#d99b8b')
  const count=Math.max(5,round((right-left)/12))
  for(let i=0;i<count;i++){
    const t=(i+.5)/count,x=round(left+(right-left)*t),y=height(t)
    const length=i%3===1?10:3
    box(x,y,1,length,'#f3b274')
    glow(x,y+length,12,12,'#ffae5199')
    glow(x,y+length,6,6,'#ffcf63c9')
    if(length>3){
      diamond(x,y+length,2,4,'#ffcc64')
      star(x,y+length,3,'#fff4b2')
    }else{
      oval(x,y+length,1,2,'#ffcf7c')
      box(x-1,y+length-1,3,3,'#fff8cc')
    }
  }
}
function curtain(x){
  // Layer the satin folds so they draw together at the tieback.
  const colors=['#915073','#ae587e','#d76b8b','#ef8497','#ffa5aa','#ffc7ba','#ffe2c6']
  for(let y=0;y<178;y++){
    const t=y/95
    const width=round(5+(t<1?38*(1-t**1.6):16*(t-1)**1.4))
    const left=x-width
    box(left-2,y,width+29,1,'#863e69')
    for(let j=0;j<width+27;j++){
      const phase=j/(width+26)*Math.PI*9
      const shade=round(2.8+1.7*Math.sin(phase)+.67*Math.sin(2*phase)-j/(width+26)+.6*Math.cos(y*.04))
      box(left+j,y,1,1,colors[clamp(shade,0,6)])
    }
    box(left-1,y,2,1,'#ffbcaf')
    box(left+2,y,1,1,'#ffdeb9')
    if(y%5===0)box(left-2,y,2,2,'#ffedce')
  }
  box(x-8,93,34,7,'#995064')
  box(x-8,93,34,5,'#f3ac68')
  box(x-8,94,34,2,'#ffe7a3')
  fold('#ffcd85',[x-5,96],[x-8,117],[x-5,114],[x-3,117],[x-2,96])
  lily(x-4,95,10,-.1)
}
function floor(){
  // Polished floorboards, with the lamplight brightest near the gift.
  box(-half,154,half*2,206,fade(154,206,'#9e5468','#653850'))
  for(let y=160,row=0;y<360;row++){
    const h=10+row*3,w=51+row*9
    for(let x=-half-rand(w);x<half+w;x+=w){
      const color=['#c77b77','#cd847b','#c37a76','#bf7174'][rand(4)]
      const scale=1+h/(y+28)
      fold(color,[x,y],[x+w-1,y],[round((x+w)*scale)-1,y+h-1],[round(x*scale),y+h-1])
      box(x+1,y,w-2,1,'#efab90')
      for(let j=0;j<9;j++)box(x+rand(w-20),y+rand(h-4)+2,rand(16)+2,1,j%2?'#a44c6133':'#ffd69d33')
    }
    y+=h
  }
  glow(0,209,172,90,'#ffe8ac88')
  box(-half,144,half*2,19,'#a35772')
  box(-half,144,half*2,5,'#ffbcaa')
  box(-half,144,half*2,2,'#ffedca')
  box(-half,151,half*2,8,'#ea938a')
  box(-half,159,half*2,2,'#ffc59a')
  const width=clamp(half-8,72,125)
  oval(0,249,width+2,58,'#9f5963')
  for(let i=0;i<72;i++){
    const a=i*Math.PI/36
    oval(round(width*Math.cos(a)),round(246+55*Math.sin(a)),6,4,'#ffcfad')
  }
  for(const [inset,c] of [[0,'#b54c70'],[2,'#f38596'],[4,'#ffddb3'],[5,'#d9607d'],[10,'#ffdbb5'],[11,'#ef8990'],[13,'#ffb4a6']]){
    oval(0,246,width-inset,55-round(inset*.7),c)
  }
  for(let i=0;i<48;i++){
    const a=i*Math.PI/24
    diamond(round((width-7)*Math.cos(a)),round(246+50*Math.sin(a)),2,1,'#ffedbf')
  }
  glow(0,236,88,61,'#ffe1ab99')
  for(let x=-width+18;x<width-16;x+=10){
    for(let y=211;y<285;y+=8){
      if((x/(width-18))**2+((y-246)/37)**2<1)box(x,y,2,1,'#ffe0b766')
    }
  }
  for(let i=0;i<100;i++){
    const x=rand(2*width)-width,y=183+rand(128)
    if(Math.abs(x)<24||rand(3)&&Math.abs(x)<width*.58)continue
    box(x,y,3,1,'#df6982')
    box(x+1,y-1,3,1,'#ff95a3')
    box(x+2,y-1,1,1,'#ffe9c9')
  }
  box(-half,269,2*half,91,fade(269,91,'#62275200','#512842b3'))
}
function flowerVase(x,y){
  glow(x,y,27,7,'#883758b3')
  for(let j=-7;j<=8;j++){
    const w=round(8+3*Math.cos(j*.24))
    box(x-w,y-10+j,2*w,1,'#b76578')
    box(x-w+1,y-10+j,2*w-3,1,'#efa09a')
    box(x-w+2,y-10+j,w+1,1,'#ffdbc0')
    box(x-w+4,y-10+j,2,1,'#fff2d6')
  }
  box(x-8,y-19,16,3,'#f6b35e')
  box(x-8,y-19,16,1,'#fff2bc')
  box(x-7,y-2,14,2,'#ffcc7f')
  for(let i=0;i<16;i++){
    const a=(i-8)*.18-1.57
    petal(x,y-19,a,14+rand(16),4,.48,['#364159','#3e6b66','#71946c','#acc079'])
  }
  for(let i=0;i<10;i++){
    const a=x+rand(34)-17,b=y-26-rand(23)
    stem(a,b,x,y-20)
    daisy(a,b,3+rand(3))
  }
  lily(x-8,y-35,11,-.39)
  lily(x+9,y-32,10,.23,true)
  lily(x,y-25,11,.3)
}
function room(){
  twilight()
  floor()
  for(const d of [-1,1]){
    ctx.save()
    ctx.scale(d,1)
    for(let x=span;x<half+45;x+=145){
      box(x-2,0,7,144,'#ffcaad')
      box(x+3,0,3,144,'#975d7c')
      fairyLights(x===span?0:x-145,x,x===span?20:31)
      curtain(x)
      flowerVase(x-9,185)
      if(x+55<half)flowerVase(x+53,177)
    }
    ctx.restore()
  }
  const shade=ctx.createRadialGradient(0,128,28,0,128,Math.max(192,half))
  shade.addColorStop(0,'#481e403c')
  shade.addColorStop(1,'#301a4176')
  box(-half,0,2*half,360,shade)
  glow(0,114,67,78,'#ffabc872')
  glow(0,135,53,36,'#ffe2b86a')
  for(let y=50;y<150;y++){
    const w=10+y*.22
    const a=Math.min(1,(y-50)/65,(150-y)/10)
    box(-w,y,w*2,1,'rgba(255,235,206,'+a*.13+')')
    for(const [x,b] of [[-.91,.09],[-.66,.25],[.25,.12],[.65,.23]]){
      box(w*x,y,w*b,1,'rgba(255,241,214,'+a*.17+')')
    }
  }
  giftBox()
}
function giftBox(){
  glow(0,194,58,11,'#9d375baa')
  const ivory=['#eda89a','#ffddbc','#fff6d7','#bb6577']
  const blush=['#d76585','#f093a0','#ffd2b6','#a24764']
  slab(39,187,9,blush)
  slab(37,185,6,ivory)
  slab(29,151,35,ivory)
  box(-28,155,56,5,'#cd7d7b')
  box(-24,160,48,2,'#ffbc96')
  for(let x=-20;x<=20;x+=10)diamond(x,174,2,3,'#fbb083')
  slab(33,144,13,blush)
  slab(31,142,5,ivory)
  box(-26,142,52,2,'#fff9da')
  box(-6,144,12,42,'#b33960')
  box(-5,144,10,41,'#e75078')
  box(-4,146,3,39,'#ff8091')
  for(const d of [-1,1]){
    ctx.save()
    ctx.scale(d,1)
    fold('#b93661',[1,156],[9,159],[19,180],[12,178],[9,182])
    fold('#ff6682',[1,156],[8,160],[17,178],[12,176],[10,180])
    fold('#ff9d9c',[3,160],[6,162],[13,177],[10,179])
    fold('#b8365a',[1,154],[16,146],[21,148],[22,162],[16,166],[1,160])
    fold('#f75b7a',[1,155],[16,147],[20,149],[20,162],[15,164],[1,159])
    fold('#ffb1a4',[3,155],[16,147],[20,149],[14,150])
    fold('#bf3e64',[3,157],[17,154],[19,160],[14,161])
    fold('#ff8891',[4,157],[17,155],[13,158])
    ctx.restore()
  }
  slab(5,152,11,blush)
  box(-3,153,6,8,'#ff7690')
  box(-2,154,2,4,'#ffd1b4')
  glow(0,142,38,6,'#fff8bbcb')
}
const heart = [
  '.ppp...ppp.',
  'plllp.plllp',
  'plwwllllllp',
  'plwllllllmp',
  'plllllllmmp',
  '.plllllmmp.',
  '..plllmmp..',
  '...plmmp...',
  '....pmp....',
  '.....p.....'
]
const candy={p:'#b33867',l:'#ff83a7',m:'#e85482',w:'#ffefe4'}
const hudHeart='<svg viewBox="0 0 11 10">'+heart.map((r,y)=>[...r].map((c,x)=>c==='.'?'':'<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+candy[c]+'"/>').join('')).join('')+'</svg>'
$('boot').innerHTML=hudHeart
function tablet(t){
  const y=119+round(Math.sin(t*2)*1.5)
  glow(0,y,71,62,'#ff57988c')
  glow(0,y,44,36,'#ffe7c7aa')
  ctx.save()
  ctx.translate(0,y)
  box(-25,-18,50,36,'#c34673')
  box(-27,-15,54,31,'#c34673')
  box(-24,-17,48,35,'#fa86ab')
  box(-26,-15,52,31,'#eb769a')
  box(-25,-16,50,32,'#ffb1c6')
  box(-24,-17,48,1,'#fff5d4')
  box(-26,-15,1,30,'#ffdfcc')
  box(-23,-14,46,28,'#832f52')
  box(-22,-13,44,26,fade(-13,26,'#592247','#ed6384'))
  box(-1,-16,2,1,'#a65066')
  box(-3,14,6,1,'#fff3eb')
  for(let i=0;i<25;i++){
    if(i<10)box(-13-i,-13+i,Math.min(4,10-i),1,'#fff8dc33')
    if(i>11)box(33-i,-13+i,Math.min(2,i-11),1,'#fff8dc21')
  }
  glow(0,0,22,16,'#ff8d9e')
  ctx.scale(2,2)
  sprite(heart,{p:'#ffdaaf',l:'#fffbea',m:'#ffe3d3',w:'#ffffff'},-5.5,-4.5)
  ctx.restore()
  star(-23,y-16,3,'#fffadd')
  star(24,y+14,2,'#fffadd')
}
function atmosphere(t){
  for(let i=0;i<23;i++){
    const y=(i*53+t*(6+i%5))%309
    const x=(i%2?1:-1)*(25+i*17%67)+Math.sin(i+y*.057)*12
    ctx.globalAlpha=Math.min(.84,y/24,(309-y)/62)
    box(x,y,3,1,'#e96d89')
    box(x+Math.sin(y*.15+i),y+1,2,1,'#ffb4b5')
  }
  ctx.globalAlpha=1
  for(const [x,y,size,speed] of dust){
    const py=(y-t*speed%218+218)%218
    const a=(Math.sin(t*1.9+y)+1)*.45+.1
    ctx.globalAlpha=a*Math.min(1,py/20,(218-py)/34)
    const px=round(x+Math.sin(y+t)*1.7)
    if(size>1)glow(px,py,9,9,'#ff888873')
    star(px,round(py),size,size>1?'#fff3c6':'#ffb4ab')
  }
  ctx.globalAlpha=1
}
const hair=[
  '..........##########...........',
  '........###bbhhbbbbb###........',
  '......##bhhaaaahbbhhhb##.......',
  '.....#bhhahhhbbhhhaahhhb#......',
  '....#bhahhhbbhhhhbhhahhhb#.....',
  '...#bhaahhbhhhhhhbhhhaaahb#....',
  '..#bhahhhhhhhhhhhbhhhhhaahb#...',
  '..#bhaahhhhhhhhbbhbbhhhhhahb#..'
]
const face=[
  '..#bhahhhhhhhhbssbbhhhhhaahb#..',
  '.#bhaaahhhhbbstttsbbhhhaahhb#..',
  '.#bhahhhhbbstffffftbbhhhaahb#..',
  '.#bhahhhbstffffffffftbhhhahb#..',
  '.#bhhhhbseeeefffffeeebhhhhahb#.',
  '.#bhhhbseffffffffffffebhhhhhb#.',
  '.#bhhbstfffffffffffffftbhhhhb#.',
  '.#bhhbtb####fffffff####bbhhhb#.',
  '.#bhbstfi#w#fffffff#w#iftbhhb#.',
  '.#bhbstff#b#fffffff#b#fftbhhb#.',
  '.#bhbstcccfffftfsffffccctbhhb#.',
  '.#bhbstffffffftttffffffftbhhb#.',
  '.#bhbbstbfffmfffffmfffftbbhhb#.',
  '.#bhhbstfffffmvvvmffffftbhhhb#.',
  '.#bhhbbsttffffclcffffttbbhhhb#.',
  '.#bhhhhbbsttfffffffttsbbhhhhb#.',
  '.#bbhhhbb##sssssssss##bbhhhbb#.',
  '#bhhhhbb#wwsyfffffysww#bbhhhhb#',
  '.#bhhhb#wwwpfyfffyfpwww#bhhhb#.',
  '#bhhhbb#wwrppywpwypprww#bbhhhb#',
  '.#bhb##wwwrpppwwwppprwww##bhb#.',
  '..####ppp#pppppwppppp#ppp####..'
]
const back=[
  '.#bhhhhhhhhhhhbhhhhhhhhhhhhb#..',
  '.#bhaahhhhhhbhhhbhhhhhhhaahb#..',
  '.#bhaahhhhhhbhhhbhhhhhhaaahb#..',
  '.#bhahhhhhbhhhhhhhbhhhhhahhhb#.',
  '.#bhhhahhhhhhhhhhhhhhhhahhhhb#.',
  '.#bhhhhhhhhhhhhhhhhhhhhhhhhhb#.',
  '.#bhhhhhbhhhhhhhhhhhhhbhhhhhb#.',
  '.#bhhhhhbhhhhhhhhhhhhhbhhhhhb#.',
  '.#bhhhhbhhhhhhhhhhhhhhbhhhhhb#.',
  '.#bhhhhbhhhhhhhbhhhhhhhbhhhhb#.',
  '.#bhhhbhhhhhhhhbhhhhhhhbhhhhb#.',
  '.#bhahbhhhahhhhbhhhhaahbhahhb#.',
  '.#bhahbhhhaahhhbhhhhahhbhahhb#.',
  '.#bhahhhbhhhhhhhhbhhhhhhhahhb#.',
  '.#bhhhbhbhhhhhhhhbhhhhhbhhhhb#.',
  '.#bhhhbhhhhhhhhhhhhhhhhbhhhhb#.',
  '.#bbhhbhhhhhbhhhhhbhhhhbhhhbb#.',
  '#bhhhhbbhhhhbhhhhhbhhhhbbhhhhb#',
  '#bhhhhbbbhhhhhhhhhhhhhbbbhhhhb#',
  '#bhhhbb#bbbhhhhhhhhhbbb#bbhhhb#',
  '.#bhb##ww##bbbbbbbbb##ww##bhb#.',
  '..####ppp#p#########p#ppp####..'
]
const dress=[
  '....#fff#prrrrrrrrrrrp#fff#....',
  '....#fst#plppppppplppp#tsf#....',
  '.....###pplpppppppplppp###.....',
  '......#pplpppppplppppplp#......',
  '......#rppppplpppplppppr#......',
  '......#wwrrrrrrrrrrrrrww#......',
  '.......##wwwwwwwwwwwww##.......'
]
const bow=[
  '.###.....###.',
  '#lpp##.##ppl#',
  '#lwpp###ppll#',
  '#ppprlplrppp#',
  '#pprrpprrrpp#',
  '.##r#rrr#r##.',
  '...#p#.#p#...',
  '..#rr#.#rr#..'
]
const palette={
  '#':'#1c1321',b:'#2b1e29',h:'#3b2c32',a:'#624549',e:'#844837',
  i:'#f8ccaf',f:'#f1b18e',t:'#dc9575',s:'#c77460',c:'#f38b7d',m:'#993e4c',v:'#d34f63',
  p:'#ff809c',r:'#c53f69',l:'#ffb5a6',w:'#fff8de',y:'#ffdc84'
}
const girl={x:0,y:281,up:false,dir:0,walking:false}
function character(t,{x,y,up,dir,walking}=girl){
  glow(x,y,22,5,'#b54162bb')
  oval(x,y,11,2,'#b9556e')
  ctx.save()
  ctx.translate(round(x),round(y))
  if(dir<0)ctx.scale(-1,1)
  const step=walking?Math.sin(t*15):0
  for(const d of [-1,1]){
    const lift=round(Math.max(0,d*step)*3)
    sprite(['#sssss#','#fsssf#','#wwwww#','#rbbbr#','#bbhbb#','#######'],palette,d*4-3,-6-lift)
  }
  ctx.translate(0,-42-(walking?round(Math.abs(step)*2):round(Math.sin(t*2.5)*.55)))
  sprite(hair,palette,-15,0)
  sprite(up?back:face,palette,-15,8)
  sprite(dress,palette,-15,30)
  sprite(bow,palette,up?-6:1,up?5:-1)
  if(!up && !motion.matches && t%4.1<.14){
    for(const i of [-8,4]){
      box(i,15,5,3,palette.f)
      box(i,16,4,1,palette['#'])
    }
  }
  if(!walking && !$('hint').hidden){
    ctx.translate(0,-13+round(Math.sin(t*3)))
    for(let i=0;i<5;i++)box(-4+i,i,9-i*2,1,i?'#c83868':'#fff4cd')
  }
  ctx.restore()
}
function resize(){
  half=Math.ceil(innerWidth*180/innerHeight)
  span=clamp(half-13,66,112)
  background.width=world.width=half*2
  background.height=world.height=360
  ctx=background.getContext('2d')
  ctx.translate(half,0)
  seed=407
  room()
  dust=Array.from({length:115},(_,i)=>[rand(174)-87,rand(218),i<14?2:0,rand(6)+2])
  dust.push([-36,126,3,2],[33,115,3,3],[20,94,2,2],[-18,80,2,3])
  ctx=screenCtx
  ctx.translate(half,0)
  girl.x=clamp(girl.x,16-half,half-16)
  stop()
  draw(0)
}
function draw(t){
  ctx.drawImage(background,-half,0)
  tablet(t)
  atmosphere(t)
  character(t)
}
const keys=new Set()
let destination, last=0, pointer, close=false
let padKey, padPointer, stepUntil=0
function stop(){
  destination=null
  pointer=null
  keys.clear()
  padKey=padPointer=null
  girl.walking=false
}
function step(key){
  stop()
  padKey=key
  stepUntil=performance.now()+115
}
for(const button of $('arrows').children){
  button.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0)return
    button.setPointerCapture(e.pointerId)
    step(button.dataset.key)
    padPointer=e.pointerId
  }
  button.onlostpointercapture=e=>{
    if(e.pointerId===padPointer)padPointer=null
  }
  button.onpointercancel=stop
  button.onclick=e=>{
    if(e.detail===0)step(button.dataset.key)
  }
}
const pressed=key=>padKey===key||keys.has(key)
function move(dt){
  if(padKey && padPointer==null && performance.now()>=stepUntil)padKey=null
  let dx=pressed('ArrowRight')-pressed('ArrowLeft')
  let dy=pressed('ArrowDown')-pressed('ArrowUp')
  if(destination){
    dx=destination.x-girl.x
    dy=destination.y-girl.y
  }
  const len=Math.hypot(dx,dy)
  girl.walking=len>0
  if(len){
    const amount=destination?Math.min(len,dt*94):dt*94
    girl.x=clamp(girl.x+dx/len*amount,16-half,half-16)
    girl.y=clamp(girl.y+dy/len*amount,212,311)
    girl.up=dy<0
    if(dx)girl.dir=Math.sign(dx)
    if(destination && len<=amount)stop()
  }
  close=Math.hypot(girl.x,girl.y-188)<49
  $('use').hidden=!close
  $('hint').hidden=close
}
function tick(ms){
  if($('room').hidden)return
  move(Math.min(.05,(ms-last)/1000))
  last=ms
  draw(motion.matches?1:ms/1000)
  requestAnimationFrame(tick)
}
function aim(e){
  if(pointer!==e.pointerId)return
  const x=(e.clientX/innerWidth*2-1)*half, y=e.clientY/innerHeight*360
  destination={x:clamp(y<205&&Math.abs(x)<51?0:x,16-half,half-16),y:clamp(y,212,311)}
}
world.onpointerdown=e=>{
  if(!e.isPrimary)return
  stop()
  world.setPointerCapture(e.pointerId)
  pointer=e.pointerId
  aim(e)
}
world.onpointermove=aim
world.onlostpointercapture=()=>pointer=null
$('help').onclick=()=>{
  stop()
  $('guide').showModal()
}
window.addEventListener('keydown',e=>{
  if($('guide').open||$('room').inert)return
  if(e.key.startsWith('Arrow')){
    e.preventDefault()
    padKey=null
    keys.add(e.key)
    destination=null
  }
  if(e.key==='Enter' && close && document.activeElement.tagName!=='BUTTON')$('use').click()
})
window.addEventListener('keyup',e=>keys.delete(e.key))
window.addEventListener('blur',stop)
window.addEventListener('resize',resize)
resize()
requestAnimationFrame(tick)
// The tablet's search list. Each site opens within the tablet.
const notes = [
  {query:'Elly.com',site:'wiki'},
  {query:'EllyfoundherSamone.com',site:'couple'},
  {query:'Sam.com',site:'florist'}
]
function drawIcon(){
  const prev=ctx
  ctx=$('logo').getContext('2d')
  for(let x=-16;x<16;x++)for(let y=-16;y<16;y++){
    const r=Math.hypot(x+.5,y+.5)
    const color = y<-7 || (x<0 && x*.58>y) ? '#f64f49' :
      x+y*.58<0 ? '#34b575' : '#ffc441'
    if(r<16)box(x+16,y+16,1,1,r>=15?'#592b4e':r<6?'#4792f3':r<7.6?'#fff':color)
  }
  ctx=prev
}
// Sample each curved petal on the canvas grid to keep the edges crisp.
function petal(x,y,angle,length,width,bend,colors,spots=false){
  const c=Math.cos(angle),s=Math.sin(angle)
  const reach=Math.ceil(length+width)
  for(let j=-reach;j<=reach;j++)for(let i=-reach;i<=reach;i++){
    const t=(i*c+j*s)/length
    if(t<=0||t>=1)continue
    const r=Math.sin(t*Math.PI)**.74*(1.18-.42*t)
    const u=((j*c-i*s)/width-bend*t*t)/r
    if(Math.abs(u)>1)continue
    let v=Math.abs(u)*.55+t*.88+u*.19
    if(Math.abs(u)<.05)v+=.24
    let color=colors[clamp(Math.floor(v*colors.length),0,colors.length-1)]
    if(spots && t>.18 && t<.63 && Math.abs(u)<.7 && !rand(26))color='#aa395d'
    box(x+i,y+j,1,1,color)
  }
}
function lily(x,y,r,tilt,deep=false){
  const blush=deep?['#821338','#b61c50','#dc3363','#f56286','#ffb7c7','#fff1e7']:['#9a324f','#d64e75','#f77798','#ffb1bd','#ffe3d4','#fff4df']
  const cream=deep?['#ba2551','#e42f64','#ff6083','#ff99ae','#ffd6d4','#fffbee']:['#ef865e','#fa758b','#ff9eb0','#ffc9c6','#ffebd8','#fff9e8']
  glow(x,y,r*1.3,r*1.3,'#fda59166')
  for(const k of [0,2,4,1,5,3]){
    const angle=tilt+k*Math.PI/3-Math.PI/2
    const length=r*[1,.96,.82,.83,.93,1.04][k]
    petal(x,y,angle,length,r*(k%2?.33:.27),[.47,-.4,.57,-.37,.4,-.35][k],k%2?cream:blush,true)
  }
  glow(x,y,r*.2,r*.19,'#ffda72')
  for(const [a,b] of [[-.28,-.22],[-.19,-.39],[.03,-.48],[.24,-.32],[.36,-.14],[.09,-.23]]){
    const dx=r*(a+tilt*.3),dy=r*b
    for(let i=0;i<=r;i++)box(x+dx*i/r,y+dy*i/r,1,1,'#fff3a9')
    const n=Math.max(1,round(r/28))
    box(x+dx-n,y+dy,2*n+1,n+1,'#93333b')
    box(x+dx-n,y+dy,2*n,n,'#ffb542')
  }
}
function bouquet(w,h){
  const wide=innerWidth>=innerHeight
  const widgetBottom=($('note').offsetTop+$('note').offsetHeight+$('desktop').offsetTop)*h/$('sky').clientHeight
  const radius=wide?h*.3:clamp((h*.81-widgetBottom)*.4,h*.13,h*.185)
  const r=round(Math.min(w*.35,radius))
  const x=round(w*(wide?.66:.4)), y=round(wide?h*.42:Math.max(h*.53,widgetBottom+r+h*.055))
  const leaves=['#19463f','#24634d','#348254','#73ab56','#b6d868']
  for(const d of [-1,1]){
    for(let k=0;k<12;k++){
      const a=wide?x+d*r*.9:w*(.5+d*.45)
      petal(a+rand(r)-r/2,h,-Math.PI*.5+(rand(100)-50)*.016,h*(.19+rand(26)/100),r*.14,d*1.5,leaves)
    }
  }
  for(const [dx,dy] of [[.92,-.74],[0,0],[1.17,.77],[-.9,1.14]]){
    const bx=x+round(dx*r),by=y+round(dy*r)
    for(let j=by;j<h;j++){
      const a=bx-Math.sin((j-by)/h*4)*r*.31
      box(a,j,3,1,'#254150')
      box(a,j,1,1,'#719577')
    }
    for(const d of [-1,1]){
      petal(bx-r*.27,by+r*.85,-1.57+d*.92,r*1.32,r*.185,d*1.7,leaves)
    }
  }
  petal(x+r*.92,y-r*.73,-1.06,r*.68,r*.135,.6,['#748a74','#ffe2bc','#ffacb1','#f587a0','#ffd1bf'])
  lily(x+round(r*1.17),y+round(r*.77),round(r*.65),.33)
  lily(x-round(r*.9),y+round(r*1.14),round(r*.6),-.24)
  lily(x,y,r,-.22)
  for(let i=0;i<24;i++){
    const a=rand(w),b=rand(h)
    if(Math.hypot(x-a,y-b)>.79*r)star(a,b,rand(2)+1,'#fff2cb')
  }
}
function wallpaper(){
  const canvas=$('sky')
  const prev=ctx
  const size=Math.max(2.3,canvas.clientHeight/375)
  const w=canvas.width=round(canvas.clientWidth/size)
  const h=canvas.height=round(canvas.clientHeight/size)
  ctx=canvas.getContext('2d')
  seed=211
  const meadow=fade(0,h,'#477d57','#28674f')
  meadow.addColorStop(.42,'#95c765')
  meadow.addColorStop(.72,'#5da664')
  box(0,0,w,h,meadow)
  // Small tufts and scattered wildflowers in dappled sunlight.
  for(let i=0;i<w*h/1500;i++){
    const x=rand(w),y=rand(h),size=13+rand(37)
    glow(x,y,size,size*.72,i%2?'#edff833f':'#0d684937')
  }
  for(let i=0;i<w*h/44;i++){
    const x=rand(w),y=rand(h)
    const c=['#1d704b61','#38864a88','#edff8861','#aee0728c'][rand(4)]
    for(let j=0;j<3;j++){
      const length=rand(4)+1
      for(let k=0;k<length;k++)box(x+(j-1)*k*.75,y-k,1,1,c)
    }
  }
  for(let i=0;i<w*h/920;i++){
    const x=rand(w),y=16+rand(h-16)
    const c=rand(2)?'#ffdfcf':'#fff8c2'
    box(x-2,y,5,1,c)
    box(x,y-2,1,5,c)
    box(x,y,1,1,'#df9035')
    box(x+3,y+3,1,1,c)
  }
  bouquet(w,h)
  ctx=prev
}
// Each tap adds one transparent pixel-art layer over the previous ones.
function fold(color,...points){
  const ys=points.map(p=>p[1])
  for(let y=Math.min(...ys);y<Math.max(...ys);y++){
    const edges=[]
    points.forEach(([x1,y1],i)=>{
      const [x2,y2]=points[(i+1)%points.length]
      if((y1>y)!==(y2>y))edges.push(round(x1+(x2-x1)*(y-y1)/(y2-y1)))
    })
    edges.sort((a,b)=>a-b)
    for(let i=0;i<edges.length;i+=2)box(edges[i],y,edges[i+1]-edges[i],1,color)
  }
}
const greens=['#193f39','#215841','#377451','#609054','#95b55c']
function stem(x,y,baseX,baseY){
  for(let j=y;j<=baseY;j++){
    const px=x+(baseX-x)*(j-y)/(baseY-y)
    box(px,j,2,1,'#375d3c')
    box(px,j,1,1,'#96a356')
  }
}
function wrap(){
  glow(100,229,46,9,'#a66e6736')
  fold('#a36937',[19,94],[103,14],[181,88],[115,196],[84,196])
  fold('#eab16d',[20,95],[103,14],[161,75],[88,154])
  fold('#ffe5ae',[20,95],[103,14],[100,21])
  fold('#c7894d',[23,88],[53,42],[126,100],[82,165])
  fold('#eeb776',[187,84],[142,42],[79,132],[133,170])
  fold('#9b5c34',[28,88],[55,63],[142,66],[176,97],[151,158],[85,172],[43,137])
  for(let i=0;i<21;i++){
    const a=-2.55+i*.096
    petal(100,151,a,75+rand(27),12+rand(6),rand(4)-2,greens)
  }
  for(const [x,y,a] of [[44,70,-2.1],[130,55,-.82],[53,122,-2.85],[145,125,-.48],[62,83,-1.2],[159,88,-1.26]]){
    stem(x,y,100,170)
    petal(x,y,a,45,7,.6,greens)
  }
  for(const [x,y,a] of [[72,61,-1.8],[123,44,-1.42]]){
    stem(x,y,102,165)
    petal(x,y,a,32,6,.38,['#425d2c','#69812b','#a9ae42','#d7d565','#fff4b6'])
  }
  // Overlapping sheets of folded kraft paper.
  fold('#90512f',[65,157],[134,154],[111,231],[90,231])
  fold('#c8874b',[76,169],[122,173],[110,229],[91,229])
  fold('#eab16d',[77,169],[100,177],[94,230],[90,229])
  fold('#a8673e',[119,174],[111,228],[104,231],[108,172])
  fold('#a5673a',[14,98],[60,129],[150,150],[122,192],[79,192],[45,162])
  fold('#e6ae71',[14,98],[59,132],[157,159],[121,188],[80,189],[45,162])
  fold('#ffdb9e',[15,99],[59,128],[158,156],[155,160],[59,135],[32,118])
  fold('#be7b46',[183,93],[156,160],[120,191],[76,190],[52,164],[115,138])
  fold('#eec084',[183,93],[158,151],[114,186],[78,188],[54,164],[124,139])
  fold('#ffdfab',[184,92],[148,128],[116,144],[54,166],[57,161],[144,124])
  fold('#d89a5c',[168,124],[154,153],[118,185],[98,188])
  fold('#f7ce91',[32,121],[53,159],[84,184],[51,165])
}
function daisy(x,y,size){
  for(let i=0;i<10;i++){
    petal(x,y,i*.628,size,2,.4,['#a59ba3','#d5ced0','#eee8ed','#fffef7'])
  }
  diamond(x,y,3,2,'#b37128')
  diamond(x,y-1,2,1,'#ffda62')
}
function sprigs(){
  for(const [x,y,bx,by] of [[26,26,56,94],[45,34,64,98],[87,23,102,78],[160,34,140,88],[177,62,139,115],[21,74,53,114]]){
    stem(x,y,bx,by)
    petal(x+(bx-x)*.45,y+(by-y)*.45,-1.1,15,3,.45,greens)
    daisy(x,y,8)
    const side=x<100?-1:1
    stem(x+8*side,y+16,bx,by)
    daisy(x+8*side,y+16,6)
  }
}
function mums(){
  const coral=['#9a4256','#d86879','#f88b92','#ffb1ac','#ffddd0']
  const plum=['#5e253f','#893552','#ad4e6d','#df7898','#ffafc0']
  for(const [x,y,r,c] of [[50,55,15,coral],[145,56,15,plum],[67,130,19,plum],[136,135,17,coral],[100,101,20,coral],[71,80,17,plum],[125,86,15,coral],[36,124,12,coral]]){
    for(let size=r;size>2;size-=4){
      for(let j=0;j<14;j++)petal(x,y,j*.45+size,size+rand(4),3,.55,c)
    }
  }
}
function tieBow(){
  for(const d of [1,-1]){
    ctx.save()
    ctx.translate(100,182)
    ctx.scale(d,1)
    fold('#a43953',[0,2],[19,-3],[25,19],[44,34],[30,35],[26,43],[12,28])
    fold('#e77c91',[2,1],[15,-3],[24,20],[43,33],[29,33],[26,40],[13,26])
    fold('#ffc2c4',[5,4],[14,2],[21,20],[37,32],[29,32],[16,21])
    fold('#99395a',[0,-5],[24,-20],[35,-20],[41,-14],[42,3],[33,11],[20,11],[0,5])
    fold('#f5899b',[0,-4],[24,-18],[34,-18],[39,-12],[40,2],[33,9],[20,9],[0,4])
    fold('#ffced2',[0,-4],[25,-18],[34,-18],[39,-10],[31,-13],[25,-12])
    fold('#c7486b',[4,1],[26,-6],[34,-4],[37,2],[29,8],[19,7])
    fold('#ffb1bb',[4,1],[25,-2],[30,4],[25,7],[14,5])
    ctx.restore()
  }
  box(92,174,17,17,'#9a3655')
  box(93,173,15,16,'#ee7a92')
  box(95,174,10,13,'#ffb4b8')
  box(96,175,4,10,'#ffe2d5')
}
const layers=[
  wrap,
  sprigs,
  mums,
  ()=>lily(99,62,37,.15,true),
  ()=>lily(45,93,35,-.45,true),
  ()=>lily(151,97,36,.46,true),
  ()=>{
    lily(97,131,39,-.18,true)
    for(const [x,y] of [[63,148],[41,135],[145,154],[163,133],[135,126],[76,105],[117,94]])daisy(x,y,7)
  },
  tieBow
]
let stage, reveal
function addLayer(){
  const canvas=document.createElement('canvas')
  canvas.width=200
  canvas.height=244
  const prev=ctx
  ctx=canvas.getContext('2d')
  seed=734+stage
  layers[stage]()
  ctx=prev
  $('arrangement').append(canvas)
  if(stage && !motion.matches){
    canvas.animate([
      {opacity:0,transform:'translateY(-14%) rotate(-6deg) scale(.85)'},
      {opacity:1,transform:'translateY(1%) scale(1.025)',offset:.76},
      {transform:'none'}
    ],{duration:430,easing:'ease-out'})
  }
  $('petalProgress').textContent='◆'.repeat(stage)+'◇'.repeat(layers.length-stage-1)
  $('flowerPrompt').textContent=stage===0?'Tap anywhere to add flowers':stage===layers.length-2?'Tap to tie the bow':'Tap to add more flowers'
}
function showCard(open){
  $('thankYou').hidden=!open
  $('florist').classList.toggle('finished',open)
  $('assemble').disabled=open
  $('flowerPrompt').textContent='Read the card'
  $('florist').scrollTop=0
}
function startBouquet(){
  clearTimeout(reveal)
  stage=0
  showCard(false)
  $('arrangement').replaceChildren()
  addLayer()
}
$('assemble').onclick=()=>{
  if(stage===layers.length-1){
    clearTimeout(reveal)
    showCard(true)
    return
  }
  stage++
  addLayer()
  if(stage===layers.length-1){
    $('flowerPrompt').textContent='Read the card'
    reveal=setTimeout(()=>showCard(true),motion.matches?250:1250)
  }
}
$('viewFlowers').onclick=()=>showCard(false)
$('again').onclick=startBouquet
function showHome(){
  $('browser').hidden=true
  $('app').hidden=true
  $('desktop').hidden=false
  wallpaper()
  lastApp.focus({preventScroll:true})
}
function newTab(){
  lastApp=$('chrome')
  $('desktop').hidden=true
  $('browser').hidden=false
  for(const note of notes)$(note.site).hidden=true
  $('page').hidden=false
  $('query').value=''
  $('result').replaceChildren()
  $('tabTitle').textContent='New tab'
  $('page').scrollTop=0
}
const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
function search(value){
  const query=value.trim()
  if(!query)return
  newTab()
  $('query').value=query
  $('query').blur()
  $('tabTitle').textContent='Search'
  const result=$('result')
  const index=notes.findIndex(note=>normalize(note.query)===normalize(query))
  if(index<0){
    result.append($('missing').content.cloneNode(true))
    const list=result.querySelector('ul')
    for(const note of notes){
      const a=document.createElement('a')
      a.href='#result'
      a.textContent=note.query
      a.onclick=e=>{
        e.preventDefault()
        search(note.query)
      }
      const item=document.createElement('li')
      item.append(a)
      list.append(item)
    }
    return
  }
  $('phrases').children[index].firstElementChild.classList.add('done')
  const {site,query:name}=notes[index]
  $('tabTitle').textContent=name
  $('page').hidden=true
  $(site).hidden=false
  if(site==='wiki')openArticle()
  if(site==='couple')$('couple').replaceWith($('couple').cloneNode())
  if(site==='florist')startBouquet()
}
for(const note of notes){
  const button=document.createElement('button')
  button.textContent=note.query
  button.onclick=()=>search(note.query)
  const item=document.createElement('li')
  item.append(button)
  $('phrases').append(item)
}
const stickers=$('stickerGrid').querySelectorAll('img')
let currentSticker=0
function viewSticker(index){
  currentSticker=(index+stickers.length)%stickers.length
  const image=stickers[currentSticker]
  $('bigSticker').src=image.src
  $('bigSticker').alt=image.alt
  $('stickerName').textContent=currentSticker===4?'The fastest reply':'Elly’s stickers'
  $('stickerCount').textContent=(currentSticker+1)+' / '+stickers.length
  if(!$('stickerViewer').open)$('stickerViewer').showModal()
}
stickers.forEach((image,i)=>image.parentElement.onclick=()=>viewSticker(i))
$('fifth').onclick=()=>viewSticker(4)
$('previousSticker').onclick=()=>viewSticker(currentSticker-1)
$('nextSticker').onclick=()=>viewSticker(currentSticker+1)
function menu(open){
  $('contents').setAttribute('aria-expanded',open)
  $('chapters').hidden=!open
}
function openArticle(talk=false){
  menu(false)
  $('readArticle').setAttribute('aria-pressed',!talk)
  $('readTalk').setAttribute('aria-pressed',talk)
  $('biography').hidden=talk
  $('talk').hidden=!talk
  $('wiki').scrollTop=0
}
for(const title of $('biography').querySelectorAll('h2')){
  const link=document.createElement('a')
  link.href='#'+title.id
  link.textContent=title.textContent
  $('chapters').append(link)
}
$('wiki').onclick=e=>{
  const a=e.target.closest('a')
  if(!a)return
  e.preventDefault()
  openArticle()
  $(a.hash.slice(1)).scrollIntoView({block:'start'})
}
$('contents').onclick=()=>menu($('chapters').hidden)
$('readArticle').onclick=()=>openArticle()
$('readTalk').onclick=()=>openArticle(true)
$('wikiSearch').onclick=()=>{
  newTab()
  $('query').focus()
}
$('chrome').onclick=newTab
$('search').onsubmit=e=>{
  e.preventDefault()
  search($('query').value)
}
let lastApp=$('chrome')
$('instagram').onclick=()=>{
  lastApp=$('instagram')
  $('desktop').hidden=true
  $('app').hidden=false
  buildFeed()
  feedView('home')
}
const photos=[...$('feed').querySelectorAll('figure')]
let view='home', storyIndex=0
function openStory(index){
  storyIndex=(index+photos.length)%photos.length
  const post=photos[storyIndex]
  const photo=post.querySelector(':scope > img')
  $('storyPhoto').src=photo.src
  $('storyPhoto').alt=photo.alt
  $('storyNumber').textContent=(storyIndex+1)+' / '+photos.length
  $('storyCaption').textContent=post.querySelector('figcaption span').textContent
  if(!$('storyView').open)$('storyView').showModal()
}
$('prevStory').onclick=()=>openStory(storyIndex-1)
$('nextStory').onclick=()=>openStory(storyIndex+1)
$('closeStory').onclick=()=>$('storyView').close()
$('watchAll').onclick=()=>openStory(0)
$('exitFeed').onclick=showHome

function filterFeed(){
  const term=$('findPhoto').value.trim().toLowerCase()
  for(const post of photos){
    const match=post.querySelector('figcaption span').textContent.toLowerCase().includes(term)
    post.hidden=view==='search'?!match:
      (view==='liked'||view==='saved')&&!post.querySelector('.'+view+'[aria-pressed=true]')
  }
  $('emptyFeed').hidden=photos.some(post=>!post.hidden)
  $('emptyFeed').textContent=view==='search'?'No matching captions.':'No '+view+' photos yet.'
}
function feedView(name){
  view=name
  $('stories').hidden=name!=='home'
  $('findPhoto').hidden=name!=='search'
  $('findPhoto').value=''
  $('feed').classList.toggle('grid',name==='grid')
  for(const button of $('feedNav').children)button.setAttribute('aria-pressed',button.dataset.view===name)
  $('allPhotos').setAttribute('aria-pressed',name==='grid')
  filterFeed()
  $('feed').scrollTop=0
  if(name==='search')$('findPhoto').focus()
}
for(const button of $('feedNav').children)button.onclick=()=>feedView(button.dataset.view)
$('allPhotos').onclick=()=>feedView(view==='grid'?'home':'grid')
$('findPhoto').oninput=()=>{
  filterFeed()
  $('feed').scrollTop=0
}

function buildFeed(){
  if($('storyRow').childElementCount)return
  const avatar=photos[3].querySelector('img').src
  photos.forEach((post,index)=>{
    const img=post.querySelector('img')
    const story=document.createElement('button')
    story.append(img.cloneNode(),post.dataset.title)
    story.onclick=()=>openStory(index)
    $('storyRow').append(story)

    const tools=$('postTools').content.cloneNode(true)
    tools.querySelector('img').src=avatar
    post.prepend(tools.querySelector('.byline'))
    img.after(tools.querySelector('.reactions'))
    const form=tools.querySelector('form')
    post.append(form)
    const reply=post.querySelector('.reply')
    reply.onclick=()=>{
      form.hidden=!form.hidden
      reply.setAttribute('aria-expanded',!form.hidden)
      if(!form.hidden)form.elements[0].focus()
    }
    form.onsubmit=e=>{
      e.preventDefault()
      const comment=form.elements[0].value.trim()
      if(!comment)return
      const line=document.createElement('p')
      line.textContent='You  '+comment
      form.before(line)
      form.reset()
      reply.click()
    }
    for(const button of post.querySelectorAll('[aria-pressed]')){
      button.onclick=()=>{
        button.setAttribute('aria-pressed',button.getAttribute('aria-pressed')!=='true')
        filterFeed()
      }
    }
    post.querySelector('.expand').onclick=()=>openStory(index)
    let lastTap=-Infinity
    img.onclick=e=>{
      if(view==='grid'){
        feedView('home')
        post.scrollIntoView({block:'start'})
      }else if(e.timeStamp-lastTap<350){
        const like=post.querySelector('.liked')
        like.setAttribute('aria-pressed',true)
        if(!motion.matches)like.animate([{scale:1.5},{scale:1}],{duration:350})
      }
      lastTap=e.timeStamp
    }
  })
}
$('compose').onclick=()=>{
  newTab()
  $('query').focus()
}
function goBack(){
  if(!$('app').hidden)showHome()
  else if($('browser').hidden)zoom(false)
  else if($('page').hidden || $('result').childElementCount)newTab()
  else showHome()
}
$('back').onclick=goBack
$('closeTab').onclick=$('home').onclick=showHome
function updateTime(){
  $('clock').textContent=new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})
}
drawIcon()
setInterval(updateTime,30000)

async function zoom(open){
  if($('closeup').inert)return
  stop()
  if(!open)requestAnimationFrame(tick)
  $('room').hidden=false
  $('room').inert=true
  $('closeup').inert=true
  $('closeup').hidden=false
  if(open){
    $('browser').hidden=true
    $('app').hidden=true
    $('desktop').hidden=false
    updateTime()
    wallpaper()
  }
  const rect=$('tablet').getBoundingClientRect()
  const dx=innerWidth/2-rect.left-rect.width/2, dy=innerHeight*119/360-rect.top-rect.height/2
  const ratio=innerHeight/360
  const from='translate('+dx+'px,'+dy+'px) scale('+52*ratio/rect.width+','+35*ratio/rect.height+')'
  const timing={duration:motion.matches?0:960,easing:'cubic-bezier(.65,0,.23,1)',direction:open?'normal':'reverse',fill:'both'}
  world.style.transformOrigin='50% 33%'
  const animations=[
    world.animate([{transform:'scale(1)'},{transform:'translateY(17%) scale(3)'}],timing),
    $('boot').animate([{opacity:1},{opacity:1,offset:.68},{opacity:0}],timing),
    $('closeup').animate([{opacity:0},{opacity:0,offset:.12},{opacity:1,offset:.5},{opacity:1}],timing),
    $('tablet').animate([{transform:from},{transform:'none'}],timing)
  ]
  await Promise.all(animations.map(a=>a.finished))
  $('closeup').hidden=!open
  $('closeup').inert=false
  $('room').inert=open
  if(!open)world.style.transformOrigin=''
  for(const a of animations)a.cancel()
  if(open)$('room').hidden=true
  else $('use').focus({preventScroll:true})
}
$('use').onclick=()=>zoom(true)
$('leave').onclick=()=>zoom(false)
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!document.querySelector('dialog[open]')&&!$('closeup').hidden&&!$('closeup').inert)goBack()
})
window.addEventListener('resize',()=>{
  if(!$('closeup').hidden && !$('desktop').hidden)wallpaper()
})
