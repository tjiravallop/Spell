/* Death special spell preview: pure procedural 16-bit Canvas 2D reconstruction. */
(()=>{
 const {
  tau,clamp,step,ease,fade,mix,mixPoint,rnd,at,
  px,dot,line,path,poly,arc,wedge,spark,mage,target,floor,g
 }=SpecialPreview.helpers;

 const death=['#1d1422','#301c32','#4a2748','#6c3c68','#9d6494','#d4b8c8','#f4e6f0'];
 const voidInk='#0f0c14';

 function pt(a,b,t){return [mix(a[0],b[0],t),mix(a[1],b[1],t)];}

 function quad(p0,p1,p2,t){
  const u=1-t;
  return [
   u*u*p0[0]+2*u*t*p1[0]+t*t*p2[0],
   u*u*p0[1]+2*u*t*p1[1]+t*t*p2[1]
  ];
 }

 function cubic(p0,p1,p2,p3,t){
  const u=1-t,u2=u*u,t2=t*t;
  return [
   u2*u*p0[0]+3*u2*t*p1[0]+3*u*t2*p2[0]+t2*t*p3[0],
   u2*u*p0[1]+3*u2*t*p1[1]+3*u*t2*p2[1]+t2*t*p3[1]
  ];
 }

 function ribbon(pts,widths,c,alpha=1){
  if(alpha<=0||pts.length<2)return;
  const left=[],right=[];
  for(let i=0;i<pts.length;i++){
   const p=pts[i];
   const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];
   const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;
   const nx=-dy/len,ny=dx/len,w=widths[i]*.5;
   left.push([p[0]+nx*w,p[1]+ny*w]);
   right.unshift([p[0]-nx*w,p[1]-ny*w]);
  }
  poly([...left,...right],c,alpha);
 }

 function drawHorizontalWisps(x0,x1,yBase,t,alpha){
  if(alpha<=0)return;
  const wisps=[
   {yo:-1,amp:2.6,freq:1.25,w:3.2,phase:.2},
   {yo:6,amp:2.1,freq:1.15,w:2.5,phase:2.3}
  ];
  for(const w of wisps){
   const pts=[],rim=[],widths=[];
   const n=16;
   for(let i=0;i<=n;i++){
    const u=i/n;
    const xx=mix(x0,x1,u);
    const wave=Math.sin(u*tau*w.freq-t*4.5+w.phase)*w.amp*Math.sin(u*Math.PI);
    const yy=yBase+w.yo+wave;
    pts.push([xx,yy]);
    rim.push([xx,yy-w.w*.38*Math.sin(u*Math.PI)]);
    widths.push(w.w*(.35+.65*Math.sin(u*Math.PI))*Math.sin(u*Math.PI));
   }
   ribbon(pts,widths,death[1],alpha*.9);
   ribbon(pts,widths.map(v=>v*.5),death[0],alpha*.8);
   for(let i=2;i<n-1;i++){
    const s=Math.sin((i/n)*Math.PI);
    if(s>.45)line(rim[i-1],rim[i],death[3],alpha*.55*s);
   }
  }
 }

 function drawGroundSigil(x,y,power,alpha,pillarAlpha,t){
  if(alpha<=0)return;
  const rx=44,ry=5.8;
  // Soft necrotic floor wash & subtle vertical barrier aura
  for(let k=0;k<3;k++){
   const s=1-k*.22;
   const pts=Array.from({length:28},(_,i)=>at(x,y-2-k*2,rx*s,ry*(1.4+k*.45),i*tau/28));
   poly(pts,death[1+k],alpha*(.22+.22*power));
  }
  if(pillarAlpha>0){
   // Soft vertical violet mist column behind target
   for(let k=0;k<2;k++){
    const w=26-k*8,h=38+k*10;
    poly([[x-w,y-2],[x+w,y-2],[x+w*.7,y-h],[x-w*.7,y-h]],death[1+k],pillarAlpha*(.16+.12*power));
   }
  }

  // Outer & inner crisp sigil ellipses
  arc(x,y-1,rx,ry,0,tau,death[3],alpha*.85,1);
  arc(x,y-1,rx,ry,0,tau,death[5],alpha*(.72+.26*power),1);
  arc(x,y-1,rx*.76,ry*.74,0,tau,death[4],alpha*.62,1);
  line([x-rx*.90,y-1],[x+rx*.90,y-1],death[4],alpha*.32);

  // Left & right wing spikes + diamond beads
  for(const dir of [-1,1]){
   const tip=x+dir*(rx+7),node=x+dir*rx;
   line([x+dir*(rx-5),y-1],[tip,y-1],death[6],alpha*(.76+.24*power));
   px(node,y-2,death[6],2,2);
   line([node-dir*2,y-4],[node-dir*2,y+2],death[4],alpha*.65);
  }
  // Back upper spike
  line([x,y-ry-4],[x,y-ry+1],death[5],alpha*.8);
  px(x,y-ry-1,death[6],1,2);

  // Signature front hanging diamond & lance below floor
  const fy=y+4;
  line([x,y-3],[x,fy+5],death[6],alpha*(.8+.2*power));
  poly([[x,fy-2],[x+3,fy+1],[x,fy+4],[x-3,fy+1]],voidInk,alpha*.9);
  line([x,fy-2],[x+3,fy+1],death[5],alpha*.92);
  line([x+3,fy+1],[x,fy+4],death[5],alpha*.92);
  line([x,fy+4],[x-3,fy+1],death[5],alpha*.92);
  line([x-3,fy+1],[x,fy-2],death[5],alpha*.92);
  px(x,fy+1,death[6],1,1);

  // Crisp outer barrier needles + flanking rune cross-sparks
  if(pillarAlpha>0){
   const pillars=[
    {dx:-27,h:31,bright:.85},
    {dx:-19,h:17,bright:.45},
    {dx:20,h:22,bright:.60},
    {dx:28,h:35,bright:.90}
   ];
   for(let i=0;i<pillars.length;i++){
    const p=pillars[i],pxX=x+p.dx,baseY=y-2;
    const h=p.h*(.82+.32*power)+Math.sin(t*8+i*1.7)*1.2;
    line([pxX,baseY],[pxX,baseY-h],death[2],pillarAlpha*.48,2);
    line([pxX,baseY],[pxX,baseY-h*.86],death[4],pillarAlpha*p.bright*.76);
    line([pxX,baseY],[pxX,baseY-h*.46],death[6],pillarAlpha*p.bright*.88);
   }
   const pulse=.72+.28*Math.sin(t*13);
   spark(x-25,y-14,2,death,pillarAlpha*.75*pulse);
   spark(x+25,y-15,2,death,pillarAlpha*.75*pulse);
  }
 }

 function drawUpperHalo(cx,cy,r,alpha,frag,t){
  if(alpha<=0)return;
  if(frag<.05){
   // Three-quarter upper halo (open cleanly at bottom)
   arc(cx,cy,r,r,.78,Math.PI*2-.78,death[3],alpha*.55,2);
   arc(cx,cy,r,r,.68,Math.PI*2-.68,death[5],alpha*.92,1);
   arc(cx,cy,r*.97,r*.97,-Math.PI*.84,-Math.PI*.16,death[6],alpha*.78,1);
   // Top vertical lance & ring diamond
   const topY=cy-r;
   line([cx,topY+7],[cx,topY-13],death[4],alpha*.75,2);
   line([cx,topY+6],[cx,topY-14],death[6],alpha*.96,1);
   poly([[cx,topY-3],[cx+2,topY],[cx,topY+3],[cx-2,topY]],death[6],alpha*.96);
   // Diagonal piercing cross-rays (~10:30 & ~1:30)
   for(const dir of [-1,1]){
    const a=-Math.PI*.5+dir*.78;
    line(at(cx,cy,r*.70,r*.70,a),at(cx,cy,r+11,r+11,a),death[4],alpha*.65,1);
    line(at(cx,cy,r*.85,r*.85,a),at(cx,cy,r+9,r+9,a),death[6],alpha*.94,1);
   }
   // Subtle vertical drop needles on outer halo flanks
   for(const dir of [-1,1]){
    const sx=cx+dir*(r-1);
    line([sx,cy+3],[sx,cy+14],death[4],alpha*.46);
    line([sx,cy+4],[sx,cy+9],death[6],alpha*.62);
   }
  }else{
   // Fragmented dissolving upper halo for dissipation
   const gap=frag*.42;
   const segs=[
    [-Math.PI*.90,-Math.PI*.66+gap*.08],
    [-Math.PI*.40-gap*.08,-Math.PI*.12],
    [-Math.PI*1.12,-Math.PI*1.02],
    [-Math.PI*.02,Math.PI*.13]
   ];
   for(const [a0,a1] of segs){
    arc(cx,cy,r,r,a0,a1,death[4],alpha*.65,1);
    arc(cx,cy,r,r,a0+.05,a1-.05,death[6],alpha*.45,1);
   }
   const topY=cy-r;
   line([cx,topY+4],[cx,topY-9],death[4],alpha*.72);
   line([cx,topY+2],[cx,topY-5],death[6],alpha*.9);
   px(cx,topY,death[6],1,2);
   line([cx,cy+r-3],[cx,cy+r+5],death[4],alpha*.48);
   for(let i=0;i<10;i++){
    const a=-Math.PI*1.15+rnd(i,4)*Math.PI*1.3;
    const d=r*(.75+rnd(i,7)*.55)+frag*4;
    const p=at(cx,cy,d,d,a);
    const tw=.4+.6*Math.abs(Math.sin(t*12+i*2.1));
    px(p[0],p[1],i%3===0?death[6]:death[4],1,1);
    if(i%4===0)dot(p[0],p[1],0,death[5],alpha*tw);
   }
  }
 }

 function drawSkullAndHood(cx,cy,scale,peakAmt,alpha){
  if(alpha<=0)return;
  const s=pts=>pts.map(([x,y])=>[cx+x*scale,cy+y*scale]);

  // Lower ragged shroud tendrils (prominent in anticipation, merges behind cloak at peak)
  const bustAlpha=alpha*(1-.42*peakAmt);
  const drips=[
   [[-12,6],[-17,18],[-11,28],[-7,15]],
   [[-5,9],[-7,29],[-1,38],[3,23]],
   [[3,8],[7,27],[12,18],[8,7]],
   [[11,6],[17,17],[13,25],[8,12]]
  ];
  for(let i=0;i<drips.length;i++){
   poly(s(drips[i]),i%2?death[1]:death[0],bustAlpha*.92);
  }
  line([cx-1*scale,cy+12*scale],[cx-1*scale,cy+34*scale],death[3],bustAlpha*.48);

  // Outer hooded cowl silhouette with dramatic left brow flare & right horn
  const hoodOuter=[
   [1,-21],[7,-16],[12,-19],[10,-10],[16,3],[12,11],[4,14],
   [-4,14],[-14,11],[-20,5],[-14,-8],[-7,-16]
  ];
  poly(s(hoodOuter),death[1],alpha);

  // Deep shadow void under hood overhang
  const hoodVoid=[
   [0,-12],[6,-8],[9,0],[7,9],[0,13],[-6,9],[-8,0],[-5,-8]
  ];
  poly(s(hoodVoid),voidInk,alpha);

  // Layered hood rim-light folds (strong bright bone-mauve cowl edge)
  poly(s([[0,-20],[-7,-15],[-13,-8],[-19,5],[-13,4],[-9,-6],[-3,-14]]),death[2],alpha*.94);
  poly(s([[1,-21],[7,-16],[12,-19],[10,-11],[6,-13],[2,-17]]),death[3],alpha*.92);
  poly(s([[-8,-9],[-1,-13],[5,-9],[2,-6],[-6,-5]]),death[2],alpha*.88);
  const rimPts=s([[-16,2],[-12,-8],[-6,-15],[0,-20],[7,-16],[11,-18]]);
  for(let i=1;i<rimPts.length;i++){
   line(rimPts[i-1],rimPts[i],death[5],alpha*.95,i<4?2:1);
   if(i<=3)line(rimPts[i-1],rimPts[i],death[6],alpha*(.45+.35*peakAmt),1);
  }
  px(cx+11*scale,cy-18*scale,death[6],1,2);

  // Gaunt angular skull inside void (sharp brow, sculpted cheekbones, tapered jaw, no boxy teeth)
  const cranium=[
   [0,-8.5],[4.6,-5.8],[5.4,-1],[4.2,2.6],[2.2,6.2],[0,8.2],[-2.2,6.2],[-4.2,2.6],[-5.4,-1],[-4.6,-5.8]
  ];
  poly(s(cranium),death[2],alpha*.98);
  // Sculpted brow & angular cheekbones
  poly(s([[-4.2,-5.5],[0,-7.8],[4.2,-5.5],[3.4,-2.5],[0,-1.8],[-3.4,-2.5]]),death[4],alpha*.90);
  line([cx-3.2*scale,cy-6.0*scale],[cx,cy-7.4*scale],death[5],alpha*.85);
  line([cx,cy-7.4*scale],[cx+3.2*scale,cy-6.0*scale],death[5],alpha*.85);
  poly(s([[-5.0,-.4],[-1.5,.2],[-1.6,2.8],[-3.8,2.8]]),death[5],alpha*.92);
  poly(s([[1.5,.2],[5.0,-.4],[3.8,2.8],[1.6,2.8]]),death[5],alpha*.92);
  // Deep sunken triangular eye sockets + piercing slanted pale-ivory eyes
  poly(s([[-4.3,-2.3],[-.9,-1.2],[-1.3,1.0],[-3.9,.7]]),voidInk,alpha);
  poly(s([[.9,-1.2],[4.3,-2.3],[3.9,.7],[1.3,1.0]]),voidInk,alpha);
  line([cx-3.2*scale,cy-.9*scale],[cx-1.5*scale,cy-.3*scale],death[6],alpha*.98);
  line([cx+1.5*scale,cy-.3*scale],[cx+3.2*scale,cy-.9*scale],death[6],alpha*.98);
  if(peakAmt>.25){
   dot(cx-2.3*scale,cy-.6*scale,1,death[4],alpha*.42);
   dot(cx+2.3*scale,cy-.6*scale,1,death[4],alpha*.42);
  }
  // Sharp nasal slit & jagged tapered skull mouth (dark shadow + subtle fang notches)
  poly(s([[0,.8],[.9,2.6],[-.9,2.6]]),voidInk,alpha);
  poly(s([[-2.4,4.0],[-1.2,4.8],[0,4.0],[1.2,4.8],[2.4,4.0],[1.6,6.8],[0,7.8],[-1.6,6.8]]),voidInk,alpha);
  line([cx-1.9*scale,cy+4.0*scale],[cx,cy+4.2*scale],death[4],alpha*.75);
  line([cx,cy+4.2*scale],[cx+1.9*scale,cy+4.0*scale],death[4],alpha*.75);
 }

 function drawCloakWings(cx,cy,wingAmt,alpha,t){
  if(alpha<=0||wingAmt<=0.02)return;
  const w=ease(wingAmt);

  // Central tattered torso drapes behind scythe shaft
  const torsoDrape=[
   [cx-14*w,cy+12],[cx+12*w,cy+12],[cx+16*w,cy+34],
   [cx+9*w,cy+54],[cx+3*w,cy+39],[cx-2*w,cy+58],
   [cx-8*w,cy+41],[cx-15*w,cy+56],[cx-20*w,cy+36]
  ];
  poly(torsoDrape,death[0],alpha*.94);
  poly([
   [cx-10*w,cy+14],[cx+8*w,cy+14],[cx+6*w,cy+34],[cx-2*w,cy+46],[cx-12*w,cy+33]
  ],death[1],alpha*.75);

  // Smooth scalloped tattered cloak ribbons sweeping left over the mage
  const ribbons=[
   {
    top:[[cx-8,cy+6],[cx-34*w,cy-4],[cx-68*w,cy-2],[cx-98*w,cy+13]],
    bot:[[cx-98*w,cy+13],[cx-80*w,cy+16],[cx-88*w,cy+25],[cx-68*w,cy+21],[cx-72*w,cy+31],[cx-48*w,cy+21],[cx-16*w,cy+16]],
    fill:death[1],rim:death[3]
   },
   {
    top:[[cx-10,cy+10],[cx-32*w,cy+6],[cx-62*w,cy+14],[cx-90*w,cy+34]],
    bot:[[cx-90*w,cy+34],[cx-74*w,cy+31],[cx-82*w,cy+43],[cx-62*w,cy+36],[cx-66*w,cy+49],[cx-48*w,cy+37],[cx-40*w,cy+46],[cx-14*w,cy+22]],
    fill:death[2],rim:death[4]
   },
   {
    top:[[cx-12,cy+16],[cx-30*w,cy+18],[cx-48*w,cy+31],[cx-60*w,cy+48]],
    bot:[[cx-60*w,cy+48],[cx-44*w,cy+42],[cx-36*w,cy+54],[cx-26*w,cy+38],[cx-10*w,cy+31]],
    fill:death[1],rim:death[3]
   }
  ];

  for(let k=0;k<ribbons.length;k++){
   const R=ribbons[k];
   const fl=Math.sin(t*8+k*1.6)*1.1*w;
   const topPts=[];
   for(let i=0;i<=12;i++){
    const u=i/12;
    const p=cubic(R.top[0],R.top[1],R.top[2],R.top[3],u);
    topPts.push([p[0],p[1]+u*fl]);
   }
   const botPts=R.bot.map(([bx,by],i)=>[bx,by+(i>0?fl:0)]);
   poly([...topPts,...botPts],R.fill,alpha*.93);
   for(let i=1;i<topPts.length;i++){
    line(topPts[i-1],topPts[i],R.rim,alpha*.72);
   }
  }
  poly([
   [cx-10,cy+12],[cx-36*w,cy+12],[cx-56*w,cy+20],[cx-28*w,cy+23],[cx-12,cy+20]
  ],voidInk,alpha*.78);

  // Right cloak wing curving down-right behind collar
  const rightTop=[];
  for(let i=0;i<=10;i++){
   rightTop.push(cubic([cx+9,cy+7],[cx+26*w,cy+13],[cx+42*w,cy+26],[cx+52*w,cy+43],i/10));
  }
  poly([...rightTop,[cx+40*w,cy+36],[cx+34*w,cy+47],[cx+22*w,cy+31],[cx+10,cy+22]],death[1],alpha*.9);
  for(let i=1;i<rightTop.length;i++){
   line(rightTop[i-1],rightTop[i],death[3],alpha*.72);
  }
 }

 function drawScytheAndSlash(targetX,y,cx,cy,slashProg,peakGlow,alpha){
  if(alpha<=0)return;
  const s=ease(slashProg);

  const tail=[cx-36,cy+11];
  const collar=[mix(cx+18,cx+26,s),mix(cy+22,cy+35,s)];
  const hand=pt(tail,collar,.44);

  // Sweeping outer dark-plum & ivory motion-trail ribbons (behind blade)
  const wakeAlpha=alpha*(.42+.58*peakGlow);
  if(wakeAlpha>.02){
   const arcs=[
    {c0:[cx+14,cy+10],c1:[cx+56,cy+32],c2:[targetX+72,y-24],c3:[targetX+14,y-8],w:7.5,col:death[1],a:.88},
    {c0:[cx+20,cy+15],c1:[cx+54,cy+35],c2:[targetX+66,y-20],c3:[targetX+20,y-11],w:4.5,col:death[2],a:.90},
    {c0:[collar[0]+6,collar[1]+2],c1:[targetX+48,y-48],c2:[targetX+62,y-20],c3:[targetX+4,y-10],w:2.6,col:death[4],a:.78}
   ];
   for(const a of arcs){
    const pts=[],ws=[];
    for(let i=0;i<=22;i++){
     const u=i/22;
     pts.push(cubic(a.c0,a.c1,a.c2,a.c3,u));
     ws.push(a.w*Math.sin(u*Math.PI));
    }
    ribbon(pts,ws,a.col,wakeAlpha*a.a);
   }
   for(let i=0;i<22;i++){
    const u=i/22;
    const p=cubic([cx+22,cy+12],[cx+60,cy+32],[targetX+70,y-22],[targetX+18,y-7],u);
    if(i%3===0){
     const q=cubic([cx+22,cy+12],[cx+60,cy+32],[targetX+70,y-22],[targetX+18,y-7],Math.min(1,u+.10));
     line(p,q,i%6===0?death[6]:death[4],wakeAlpha*.82);
    }
    const off=rnd(i,3)*8+2;
    px(p[0]+off,p[1]-rnd(i,5)*5,i%4===0?death[4]:death[2],i%5===0?2:1,1);
   }
   // Tangential dark-violet speed wisps trailing along the outer scythe arc
   for(const [u0,u1,off,w] of [[.18,.48,5,2.2],[.36,.72,7,2.6],[.58,.92,5,2.0]]){
    const sPts=[],sW=[];
    for(let k=0;k<=8;k++){
     const uk=mix(u0,u1,k/8);
     const p=cubic([cx+22,cy+12],[cx+60,cy+32],[targetX+70,y-22],[targetX+18,y-7],uk);
     sPts.push([p[0]+off*(1-uk*.3),p[1]-off*.4]);
     sW.push(w*Math.sin((k/8)*Math.PI));
    }
    ribbon(sPts,sW,death[2],wakeAlpha*.75);
   }
  }

  // Scythe shaft
  line([tail[0],tail[1]+1],[collar[0],collar[1]+1],voidInk,alpha*.95,2);
  line(tail,collar,death[2],alpha*.95,2);
  line([tail[0],tail[1]-.5],[collar[0],collar[1]-.5],death[5],alpha*.9,1);
  line(pt(tail,collar,.32),pt(tail,collar,.86),death[6],alpha*.9,1);

  // Reaper's gripping sleeve & hand
  poly([
   [hand[0]-5,hand[1]-4],[hand[0]+4,hand[1]-2],
   [hand[0]+5,hand[1]+4],[hand[0]-3,hand[1]+4]
  ],death[1],alpha);
  line([hand[0]-3,hand[1]-3],[hand[0]+3,hand[1]-1],death[5],alpha*.9);

  // Wide curved crescent scythe blade sweeping across the target
  const tip=[mix(targetX+46,targetX-44,s),mix(y-74,y-6,s)];
  const outC1=[collar[0]+31,collar[1]+15];
  const outC2=[targetX+60,y-19];
  const inC1=[collar[0]+20,collar[1]+22];
  const inC2=[targetX+36,y-21];

  const steps=28;
  const outerPts=[],innerPts=[],midPts=[],edgePts=[];
  for(let i=0;i<=steps;i++){
   const u=i/steps;
   const po=cubic(collar,outC1,outC2,tip,u);
   const pi=cubic(collar,inC1,inC2,tip,u);
   outerPts.push(po);
   innerPts.push(pi);
   midPts.push(pt(pi,po,.24));
   edgePts.push(pt(pi,po,.66));
  }

  poly([...outerPts,...innerPts.slice().reverse()],death[2],alpha*.96);
  poly([...outerPts,...midPts.slice().reverse()],death[5],alpha*.99);
  poly([...outerPts,...edgePts.slice().reverse()],death[6],alpha*(.82+.18*peakGlow));
  for(let i=1;i<=steps;i++){
   const u=i/steps;
   const edgeW=u>.08&&u<.88?2:1;
   line(outerPts[i-1],outerPts[i],death[6],alpha,edgeW);
   if(i%3===0)line(innerPts[i-1],innerPts[i],death[3],alpha*.75);
  }
  poly([
   [collar[0]-2,collar[1]-2],[collar[0]+4,collar[1]-1],
   [collar[0]+3,collar[1]+4],[collar[0]-2,collar[1]+3]
  ],death[3],alpha);
  px(collar[0]+1,collar[1],death[6],2,2);
 }

 function drawTargetAndReap(targetX,y,hit,cleavePeak){
  if(cleavePeak>0){
   dot(targetX,y-21,21,death[2],cleavePeak*.28);
   dot(targetX+4,y-24,14,death[3],cleavePeak*.32);
  }
  target(targetX,y,hit,cleavePeak*.42);

  if(cleavePeak>.04){
   // Translucent dark-plum soul-echo shearing diagonally up-right
   const sx=targetX+8*cleavePeak,sy=y-7*cleavePeak;
   const soulUpper=[
    [-5,-38],[2,-40],[6,-36],[5,-30],[11,-28],[17,-22],[14,-15],[10,-16],[11,-22],[4,-24],[-7,-24],[-11,-28],[-4,-30]
   ].map(([a,b])=>[sx+a+hit*(-b)*.33,sy+b]);
   poly(soulUpper,death[2],cleavePeak*.62);
   for(let i=0;i<soulUpper.length;i++){
    line(soulUpper[i],soulUpper[(i+1)%soulUpper.length],death[5],cleavePeak*.68);
   }

   // Diagonal reap cleave slash & crossing impact needles
   line([targetX-22,y-13],[targetX+18,y-33],death[4],cleavePeak*.78,3);
   line([targetX-26,y-11],[targetX+22,y-35],death[6],cleavePeak*.96,1);
   line([targetX-21,y-29],[targetX-7,y-17],death[6],cleavePeak*.88,1);
   line([targetX+5,y-39],[targetX+17,y-23],death[5],cleavePeak*.82,1);
   spark(targetX+14,y-31,2,death,cleavePeak*.9);
  }
 }

 function drawDissipationSmoke(targetX,y,smokeAmt,t){
  if(smokeAmt<=0)return;
  // 3 layered billowing violet S-curve smoke ribbons (#4a2748 / #6c3c68 / #9d6494)
  const plumes=[
   {
    fn:u=>[targetX-14+Math.sin(u*Math.PI*2.15-t*2.1)*(15+4*u)-u*6, y-26-u*48],
    baseW:13.5, n:24, rimSide:1
   },
   {
    fn:u=>[targetX+14+u*34+Math.sin(u*Math.PI*1.6)*5, y-54+Math.sin(u*Math.PI*2.0-t*1.9)*9+u*16],
    baseW:10.5, n:18, rimSide:-1
   },
   {
    fn:u=>[targetX+20+u*22+Math.sin(u*Math.PI*1.4)*3, y-24+Math.sin(u*tau-t*1.5)*4.5-u*8],
    baseW:7.5, n:14, rimSide:1
   }
  ];

  for(const P of plumes){
   const pts=[],ws=[];
   for(let i=0;i<=P.n;i++){
    const u=i/P.n;
    pts.push(P.fn(u));
    const pinch=.52+.48*Math.sin(u*Math.PI*2.4);
    ws.push((2.2+P.baseW*Math.sin(u*Math.PI))*pinch);
   }
   ribbon(pts,ws,death[2],smokeAmt*.88);
   ribbon(pts,ws.map(v=>v*.66),death[3],smokeAmt*.86);
   ribbon(pts,ws.map(v=>v*.34),death[4],smokeAmt*.72);
   for(let i=2;i<P.n-2;i++){
    if(i%2===0){
     const p=pts[i],q=pts[i+1];
     line(
      [p[0]+ws[i]*.36*P.rimSide,p[1]],
      [q[0]+ws[i+1]*.36*P.rimSide,q[1]],
      death[4],smokeAmt*.72
     );
    }
   }
  }
  spark(targetX+34,y-27,2,death,smokeAmt*.85);
  dot(targetX-20,y-29,1,death[5],smokeAmt*.75);
  px(targetX+12,y-44,death[5],1,1);
 }

 function draw(t){
  const mageX=96,targetX=186,y=floor;

  // Timeline phases: poses = [0.22 (Anticipation), 0.50 (Peak), 0.84 (Dissipation)]
  const appear=ease(step(t,.00,.14));
  const rise=ease(step(t,.24,.44));
  const recede=ease(step(t,.55,.74));
  const cleavePeak=ease(step(t,.40,.50))*fade(t,.52,.66);
  const hit=cleavePeak*.60;

  const sigilAlpha=appear*fade(t,.86,1.00)*(.65+.35*fade(t,.56,.82));
  const pillarAlpha=appear*fade(t,.54,.74);
  const hWispAlpha=appear*fade(t,.28,.40)*.95 + ease(step(t,.72,.80))*fade(t,.88,1.00)*.75;

  const haloY=mix(y-72,y-94,rise*(1-recede*.85));
  const haloR=mix(21,27,rise*(1-recede*.75));
  const haloFrag=step(t,.64,.78);
  const haloAlpha=ease(step(t,.04,.18))*fade(t,.85,1.00)*(1-.36*haloFrag);

  const reaperAlpha=ease(step(t,.07,.20))*fade(t,.54,.72);
  const reaperScale=mix(.68,1.02,rise);
  const reaperY=mix(y-68,y-93,rise);
  const wingAmt=ease(step(t,.25,.46))*fade(t,.55,.70);

  const slashWindow=ease(step(t,.35,.43))*fade(t,.54,.64);
  const slashProg=step(t,.37,.52);
  const smokeAmt=ease(step(t,.56,.74))*fade(t,.87,1.00);

  drawGroundSigil(targetX,y,cleavePeak,sigilAlpha,pillarAlpha,t);
  drawUpperHalo(targetX,haloY,haloR,haloAlpha,haloFrag,t);
  drawCloakWings(targetX,reaperY,wingAmt,reaperAlpha,t);
  drawSkullAndHood(targetX,reaperY,reaperScale,cleavePeak,reaperAlpha);

  mage(mageX,y,death);
  drawHorizontalWisps(mageX+26,targetX-28,y-31,t,hWispAlpha);

  drawTargetAndReap(targetX,y,hit,cleavePeak);

  if(slashWindow>0){
   drawScytheAndSlash(targetX,y,targetX,reaperY,slashProg,cleavePeak,slashWindow);
  }

  drawDissipationSmoke(targetX,y,smokeAmt,t);
 }

 SpecialPreview.register('death',{
  draw,
  poses:[.22,.50,.84],
  ms:1680
 });
})();
