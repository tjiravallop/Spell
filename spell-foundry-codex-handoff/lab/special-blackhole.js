/* Pure procedural 16-bit pixel-art Black Hole special spell preview (320x180). */
(()=>{
 const {tau,clamp,step,ease,fade,mix,rnd,at,px,dot,line,poly,arc,spark,mage,target,floor}=SpecialPreview.helpers;

 const voidPal=['#110424','#2c1059','#4d168c','#711fc4','#a643ea','#e195fb','#fce8ff'];
 const magePal=['#190d2e','#2d164e','#4c247c','#763cb5','#a769e0','#db9eff','#fceaff'];
 const stonePal=['#16141d','#272332','#3d374a','#595068','#7a708a'];

 function drawRock(x,y,r,angle,seed,cx,cy,rimStrength){
  if(r<1.1)return;
  const n=7,pts=[];
  for(let i=0;i<n;i++){
   const a=angle+i*tau/n+(rnd(seed,i+1)-.5)*.34;
   const rad=r*(.76+rnd(seed,i+11)*.42);
   pts.push([x+Math.cos(a)*rad,y+Math.sin(a)*rad*.86]);
  }
  poly(pts.map(([px0,py0])=>[px0+.6,py0+.8]),stonePal[0],1);
  poly(pts,stonePal[2],1);
  const c0=[x+r*.18,y+r*.18];
  poly([pts[1],pts[2],pts[3],pts[4],c0],stonePal[1],.94);
  const hi=[x-r*.18,y-r*.22];
  poly([pts[4],pts[5],pts[6],pts[0],hi],stonePal[3],.88);
  poly([pts[5],pts[6],hi],stonePal[4],.74);
  for(let i=0;i<n;i++)line(pts[i],pts[(i+1)%n],stonePal[0],.9);
  if(rimStrength>.04){
   const dx=cx-x,dy=cy-y;
   for(let i=0;i<n;i++){
    const a=pts[i],b=pts[(i+1)%n];
    const mx=(a[0]+b[0])*.5-x,my=(a[1]+b[1])*.5-y;
    if(mx*dx+my*dy>0){
     line(a,b,rimStrength>.55?voidPal[5]:voidPal[4],clamp(rimStrength*.85));
    }
   }
  }
 }

 function drawFloorBoulder(x,y,lift,alpha){
  if(alpha<=0)return;
  const dy=-lift*16,sc=1-lift*.22;
  const pts=[
   [-15,0],[-13,-5],[-7,-10],[-1,-12],[6,-10],[12,-5],[15,0]
  ].map(([ax,ay])=>[x+ax*sc,y+ay*sc+dy]);
  poly(pts,stonePal[1],alpha);
  poly([pts[0],pts[1],pts[2],pts[3],[x-2,y-4*sc+dy]],stonePal[2],alpha);
  poly([pts[1],pts[2],pts[3],[x-4,y-8*sc+dy]],stonePal[3],alpha*.9);
  poly([pts[2],pts[3],[x-2,y-10*sc+dy]],stonePal[4],alpha*.68);
  for(let i=0;i<pts.length-1;i++)line(pts[i],pts[i+1],stonePal[0],alpha*.92);
  line(pts[0],pts[pts.length-1],stonePal[0],alpha);
 }

 function drawInflowTether(rx,ry,cx,cy,coreR,curveDir,strength,bright){
  if(strength<=.02)return;
  const dx=cx-rx,dy=cy-ry,dist=Math.hypot(dx,dy);
  if(dist<coreR+3)return;
  const dir=Math.atan2(dy,dx);
  const stopDist=Math.max(coreR*.92,dist-coreR*1.02);
  const ex=rx+Math.cos(dir)*stopDist,ey=ry+Math.sin(dir)*stopDist;
  const nx=-Math.sin(dir),ny=Math.cos(dir);
  const bend=dist*.20*curveDir;
  const ctrl=[mix(rx,ex,.55)+nx*bend,mix(ry,ey,.55)+ny*bend];
  const segs=16;
  let prev=[rx,ry];
  for(let i=1;i<=segs;i++){
   const s=i/segs,u=1-s;
   const cur=[u*u*rx+2*u*s*ctrl[0]+s*s*ex,u*u*ry+2*u*s*ctrl[1]+s*s*ey];
   const falloff=ease(s/.24);
   line(prev,cur,voidPal[2],strength*.42*falloff,1);
   line(prev,cur,bright?voidPal[4]:voidPal[3],strength*.76*falloff,1);
   if(bright&&s>.08&&s<.90)line(prev,cur,voidPal[5],strength*.78);
   if(bright&&s>.18&&s<.72)line(prev,cur,voidPal[6],strength*.62);
   prev=cur;
  }
 }

 function drawGroundPebbles(){
  const pebbles=[
   [85,138,4,1],[118,137,5,2],[168,138,4,1],[195,137,6,2],
   [215,138,4,1],[233,137,5,2],[247,138,4,1],[152,138,5,1]
  ];
  for(const [x,y,w,h] of pebbles){
   px(x,y-h+1,stonePal[2],w,h);
   px(x+1,y-h+1,stonePal[3],Math.max(1,w-2),1);
   px(x,y,stonePal[0],w,1);
  }
 }

 function drawCastingArc(mx,my,power){
  if(power<=.02)return;
  const ax=mx+25,ay=my-30;
  arc(ax,ay,8.5,11.5,-1.18,1.18,voidPal[2],power*.45,2);
  arc(ax,ay,8.2,11.0,-1.12,1.12,voidPal[4],power*.82,1);
  arc(ax+1,ay,7.8,10.0,-.85,.85,voidPal[5],power*.9,1);
  arc(ax+1,ay,7.5,8.2,-.45,.45,voidPal[6],power*.95,1);
  px(ax+8,ay,voidPal[6],1,2);
 }

 function drawSpiralArms(cx,cy,coreR,reach,spin,armCount,thickness,alpha,brightBoost){
  if(alpha<=.02)return;
  const steps=28;
  for(let j=0;j<armCount;j++){
   const baseAngle=j*tau/armCount+spin;
   const armLen=reach*(.76+.32*rnd(j,3));
   const twist=2.05+.55*rnd(j,7);
   let prev=null;
   for(let i=0;i<=steps;i++){
    const v=i/steps;
    const r=mix(coreR*.90,armLen,Math.pow(v,1.22));
    const a=baseAngle-v*twist;
    const pt=at(cx,cy,r,r*.94,a);
    if(i){
     const taper=1-v;
     const w=Math.max(1,Math.round(thickness*taper*1.2));
     const fadeTail=fade(v,.56,1)*ease(v/.10+.18);
     const colA=alpha*fadeTail;
     if(colA>.03){
      if(w>1)line(prev,pt,voidPal[1],colA*.68,w+1);
      line(prev,pt,v<.42?voidPal[3]:voidPal[2],colA*.88,w);
      if(v<.68&&brightBoost>.18)line(prev,pt,voidPal[4],colA*(.32+.58*brightBoost),Math.max(1,w-1));
      if(v<.42&&brightBoost>.35)line(prev,pt,voidPal[5],colA*brightBoost*.9);
      if(v<.24&&brightBoost>.65)line(prev,pt,voidPal[6],colA*brightBoost*.94);
     }
    }
    prev=pt;
   }
  }
 }

 function blackhole(t){
  const appear=ease(step(t,0,.13));
  const build=ease(step(t,.20,.48));
  const collapse=ease(step(t,.56,.82));
  const out=fade(t,.82,1);
  const peakHold=step(t,.24,.48)*fade(t,.58,.78);

  const cx=mix(mix(208,184,build),221,collapse);
  const cy=mix(mix(90,77,build),98,collapse);
  const coreR=mix(mix(3.2*appear,19.0,build),3.0*out,collapse);
  const presence=appear*out;

  // Ground pebbles & torn floor boulder
  drawGroundPebbles();
  const boulderGone=step(t,.22,.40)*fade(t,.68,.84);
  if(boulderGone<.98){
   drawFloorBoulder(142,floor,boulderGone*.62,1-boulderGone);
  }

  // Subtle ground shadow/glow under peak singularity
  if(peakHold>.05){
   const gw=Math.round(34*peakHold);
   px(cx-gw,floor,voidPal[2],gw*2,1);
   px(cx-gw*.45,floor,voidPal[3],gw*.9,1);
  }

  // Mage on left
  const mx=38,my=floor;
  mage(mx,my,magePal,false);
  if(peakHold>.1){
   line([mx+2,my-43],[mx+7,my-39],magePal[5],peakHold*.45);
   line([mx+17,my-28],[mx+23,my-32],magePal[5],peakHold*.5);
  }
  const castPower=appear*mix(.85,1,peakHold)*mix(1,.44,collapse)*out;
  drawCastingArc(mx,my,castPower);

  // Anticipation curved energy stream from mage hand to nascent singularity
  const streamVis=ease(step(t,.03,.14))*fade(t,.24,.40);
  if(streamVis>.02){
   for(let i=0;i<7;i++){
    const u=(i+.5)/7;
    const flow=(u+t*2.2)%1;
    const sx=mix(mx+34,cx-10,flow);
    const sy=mix(my-29,cy+2,flow)-Math.sin(flow*Math.PI)*4;
    const alpha=streamVis*Math.sin(flow*Math.PI)*(.45+.35*rnd(i,4));
    px(sx,sy,voidPal[3+i%2],1,1);
    if(i%2===0)dot(sx,sy,0,voidPal[4],alpha*.65);
   }
  }

  // Target on right: subtle violet-rim pull reaction without turning neon-white
  const tx=276,ty=floor;
  const pullHit=-.05-.16*peakHold;
  target(tx,ty,pullHit,.08+.18*peakHold);
  if(peakHold>.08){
   // Left-facing violet rim dots & pulled wisps aligned to target's leaning pose
   const rimPts=[[-5,-38],[-11,-28],[-16,-23],[-12,-17],[-8,-16]];
   for(let i=0;i<rimPts.length-1;i++){
    const a=rimPts[i],b=rimPts[i+1];
    line([tx+a[0]+pullHit*(-a[1])*.33,ty+a[1]],[tx+b[0]+pullHit*(-b[1])*.33,ty+b[1]],voidPal[4],peakHold*.62);
   }
   for(let i=0;i<8;i++){
    const travel=(t*3.2+rnd(i,2))%1;
    const by=-9-rnd(i,6)*29;
    const sx0=tx-8+rnd(i,5)*11+pullHit*(-by)*.33;
    const sy0=floor+by;
    const ex0=mix(sx0,cx+coreR+6,travel*.55);
    const ey0=mix(sy0,cy,travel*.55)-Math.sin(travel*Math.PI)*3.5;
    const a=peakHold*(1-travel)*.8;
    line([ex0,ey0],[ex0+2,ey0+1],voidPal[4+i%2],a);
    if(i%3===0)px(ex0,ey0,voidPal[6],1,1);
   }
  }

  // Tight atmospheric core halo (no hard outer disc boundary)
  if(presence>.02){
   dot(cx,cy,coreR+mix(3,16,peakHold),voidPal[1],presence*(.14+.20*peakHold));
   dot(cx,cy,coreR+mix(2,10,peakHold),voidPal[2],presence*(.18+.28*peakHold));
   dot(cx,cy,coreR+mix(1,5,peakHold),voidPal[3],presence*(.15+.36*peakHold));
  }

  // Dense inner accretion swirl + sweeping outer spiral arms
  const spin=t*5.4;
  const reach=mix(mix(29*appear,74,build),32*out,collapse);
  const armCount=peakHold>.25?12:6;
  const thick=mix(mix(1,3.0,build),1,collapse);
  const brightBoost=mix(mix(.08,1,build),.22,collapse);
  drawSpiralArms(cx,cy,coreR,reach,spin,armCount,thick,presence*(.70+.30*peakHold),brightBoost);

  // Secondary dense inner vortex ribbons & bright flaring curls at peak
  if(peakHold>.05){
   drawSpiralArms(cx,cy,coreR,reach*.78,spin+.29,10,2.2,peakHold*.88,.95);
   drawSpiralArms(cx,cy,coreR+1,reach*1.04,spin+.54,6,1.0,peakHold*.64,.68);
   for(let k=0;k<8;k++){
    const a=k*tau/8+spin*.7;
    const r0=coreR+1.5,r1=coreR+13+rnd(k,9)*11;
    const p0=at(cx,cy,r0,r0*.94,a);
    const p1=at(cx,cy,mix(r0,r1,.5),mix(r0,r1,.5),a-.42);
    const p2=at(cx,cy,r1,r1*.94,a-.95);
    line(p0,p1,voidPal[5],peakHold*.85,2);
    line(p1,p2,voidPal[4],peakHold*.68,1);
   }
  }

  // Orbiting & infalling boulders
  const antRockVis=appear*(1-build);
  if(antRockVis>.03){
   const antRocks=[
    [234,62,5.6,.4,1,false],
    [256,86,2.9,1.2,2,true],
    [195,110,4.2,2.1,3,false],
    [191,72,2.5,.9,4,false]
   ];
   for(const [rx0,ry0,rs,ra,seed,hasTether] of antRocks){
    const rx=rx0+Math.sin(t*6+seed)*1.1;
    const ry=ry0+Math.cos(t*5+seed)*1.2;
    if(hasTether)drawInflowTether(rx,ry,cx,cy,coreR,1,antRockVis*.36,false);
    drawRock(rx,ry,rs*antRockVis,ra+t*1.3,seed,cx,cy,.24*antRockVis);
   }
  }

  const peakRockVis=step(t,.20,.42)*(1-step(t,.60,.82));
  if(peakRockVis>.03){
   const orbitShift=(t-.48)*.55;
   const peakRocks=[
    [118,36,9.4,.3,10,.55,1.0,true],    // huge upper-left boulder
    [110,86,4.0,1.5,11,.45,.68,true],   // mid-left boulder
    [134,114,5.8,2.2,12,-.45,.92,true], // lower-left boulder (lifted floor mound)
    [242,46,4.6,.8,13,-.70,.50,false],  // upper-right boulder
    [248,96,3.1,1.9,14,.65,.46,false]   // lower-right boulder
   ];
   for(const [bx,by,br,ba,seed,cdir,tStr,isBright] of peakRocks){
    const pull=step(t,.56,.80);
    const ang=Math.atan2(by-cy,bx-cx)-orbitShift*(seed%2?1:-1)*.25-pull*1.1;
    const dist0=Math.hypot(bx-cx,by-cy);
    const dist=dist0*(.84+.16*build)*(1-.68*pull);
    const rx=cx+Math.cos(ang)*dist;
    const ry=cy+Math.sin(ang)*dist;
    const size=br*ease(peakRockVis)*(1-.55*pull);
    drawInflowTether(rx,ry,cx,cy,coreR,cdir,peakRockVis*tStr*(1-pull*.7),isBright);
    drawRock(rx,ry,size,ba+t*1.8,seed,cx,cy,(.55+.45*peakHold)*peakRockVis);
   }
  }

  // Luminous Accretion Rim / Asymmetric Photon Ring
  if(presence>.02&&coreR>=1){
   if(peakHold>.05){
    arc(cx,cy,coreR+1.8,coreR+1.8,0,tau,voidPal[4],peakHold*.75,2);
    // Bright crescent flares on lower-left and upper-right edges, softer on upper-left rim
    arc(cx,cy,coreR+1.1,coreR+1.1,-.65,1.35,voidPal[5],peakHold*.95,2);
    arc(cx,cy,coreR+1.1,coreR+1.1,1.85,3.75,voidPal[5],peakHold*.95,2);
    arc(cx,cy,coreR+.8,coreR+.8,-.35,.95,voidPal[6],peakHold*.96,1);
    arc(cx,cy,coreR+.8,coreR+.8,2.15,3.45,voidPal[6],peakHold*.96,1);
    arc(cx,cy,coreR+.6,coreR+.6,2.45,3.25,'#ffffff',peakHold*.90,1);
    arc(cx,cy,coreR+.6,coreR+.6,-.05,.65,'#ffffff',peakHold*.85,1);
   }else{
    const ringCol=collapse>.4?'#ffffff':voidPal[3];
    const outerCol=collapse>.4?voidPal[5]:voidPal[2];
    arc(cx,cy,coreR+1.4,coreR+1.4,0,tau,outerCol,presence*(.55+.30*collapse),1);
    arc(cx,cy,coreR+.6,coreR+.6,0,tau,ringCol,presence*(.42+.58*collapse),1);
   }
  }

  // Pitch-Black Event Horizon Void Core
  if(coreR>=.8){
   dot(cx,cy,coreR,'#0b0114',presence);
   if(coreR>2.5)dot(cx,cy,coreR-.9,'#040008',presence);
  }

  // Crisp foreground lensing motes & drifting starlight sparks
  const moteCount=peakHold>.2?44:16;
  for(let i=0;i<moteCount;i++){
   const distBase=coreR+mix(4,48,rnd(i,11))*(peakHold>.2?1.15:.85);
   const a=rnd(i,12)*tau-t*(2.0+rnd(i,13)*2.2);
   const p=at(cx,cy,distBase,distBase*.9,a);
   if(p[1]>floor-2)continue;
   const twinkle=.45+.55*Math.abs(Math.sin(t*14+i));
   const mAlpha=presence*twinkle*(peakHold>.2?.9:.68);
   if(i%10===0&&peakHold>.35){
    spark(p[0],p[1],1,voidPal,mAlpha);
   }else{
    const col=peakHold>.2?(i%3===0?voidPal[6]:i%2===0?voidPal[5]:voidPal[4]):(collapse>.4?voidPal[5]:voidPal[3]);
    px(p[0],p[1],col,1,1);
   }
  }

  // Subtle ground dust specks lifted during peak pull
  if(peakHold>.15){
   for(let i=0;i<10;i++){
    const gx=mix(110,245,rnd(i,21));
    const gy=floor-2-rnd(i,22)*22*peakHold-((t*28+i*5)%14)*peakHold;
    px(gx,gy,i%3?stonePal[3]:voidPal[4],1,1);
   }
  }
 }

 SpecialPreview.register('blackhole',{draw:blackhole,poses:[.18,.50,.84],ms:1900});
})();
