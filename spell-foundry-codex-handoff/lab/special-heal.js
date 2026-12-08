/* Procedural 16-bit Canvas 2D reconstruction of `heal` (heal self) for SpecialPreview. */
(()=>{
 const {clamp,step,ease,fade,mix,rnd,px,dot,line,poly,spark,floor}=SpecialPreview.helpers;

 const healPal=['#16382b','#235e46','#358d67','#55be8c','#8ce3af','#cbf7d2','#f7fcf2'];
 const goldPal=['#4a3d2a','#705c40','#967c56','#bfa06e','#dfc492','#f2e4c4','#fcf8eb'];

 function evalCatmull(pts,u){
  const n=pts.length-1;
  const scaled=clamp(u)*n;
  const i=Math.min(n-1,Math.floor(scaled));
  const f=scaled-i;
  const p0=pts[Math.max(0,i-1)];
  const p1=pts[i];
  const p2=pts[Math.min(n,i+1)];
  const p3=pts[Math.min(n,i+2)];
  const f2=f*f,f3=f2*f;
  const x=.5*((2*p1[0])+(-p0[0]+p2[0])*f+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*f2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*f3);
  const y=.5*((2*p1[1])+(-p0[1]+p2[1])*f+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*f2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*f3);
  return [x,y];
 }

 function drawMage(x,y,bounce,orbGlow){
  const p=(pts,c,alpha=1)=>poly(pts.map(([a,b])=>[x+a,y+b]),c,alpha);
  const ln=(a,b,c,alpha=1,w=1)=>line([x+a[0],y+a[1]],[x+b[0],y+b[1]],c,alpha,w);

  // Back billowing cloak & shadow folds
  p([[-5,-26],[-13,-16],[-21,-4],[-15,-2],[-8,-4],[3,-24]],'#25202e');
  p([[-4,-26],[-11,-16],[-19,-5],[-12,-5],[-7,-10],[2,-24]],'#392e40',.94);
  p([[-3,-25],[-9,-15],[-14,-8],[-8,-9],[-3,-18]],'#4b3e54',.75);

  // Inner tunic & robe folds
  p([[-8,-29],[5,-30],[8,-21],[6,-5],[2,-5],[1,-14],[-2,-5],[-8,-5],[-10,-18]],'#191622');
  p([[-7,-27],[-2,-27],[-2,-15],[-6,-6],[-9,-6],[-8,-18]],'#332b3d');
  p([[2,-27],[6,-25],[5,-7],[2,-7],[1,-17]],'#3f364b');

  // Boots
  p([[-7,-5],[-4,-5],[-4,-1],[-6,0],[-10,0],[-8,-2]],'#211e29');
  p([[2,-5],[5,-5],[5,-1],[8,0],[2,0],[2,-2]],'#2c2734');

  // Warm gold cloak trim along hem & inner lapel
  ln([-20,-4],[-11,-3],goldPal[3],.85);
  ln([-11,-3],[-7,-8],goldPal[4],.82);
  ln([-18,-5],[-12,-4],goldPal[5],.48);
  ln([-1,-24],[-2,-7],goldPal[3],.72);
  ln([5,-22],[5,-6],goldPal[3],.58);

  // Scarf / collar
  p([[-7,-28],[1,-29],[7,-27],[6,-23],[-1,-23],[-6,-24]],'#4e4659');
  ln([-5,-27],[5,-26],'#74687f',.75);

  // Face & hood shadow
  p([[-5,-35],[6,-35],[6,-28],[-4,-28]],'#171420');
  p([[0,-34],[5,-33],[5,-28],[1,-28]],'#b89c87');
  p([[2,-33],[5,-32],[4,-29],[2,-29]],'#d8bfa8');
  px(x+3,y-32,'#241d26',1,1);

  // Pointed wizard hat curling slightly up-left with wide curved brim
  p([[-14,-34],[-7,-37],[-6,-43],[-2,-48],[4,-44],[7,-36],[15,-34],[6,-32],[-6,-32]],'#272130');
  p([[-11,-35],[-5,-39],[-5,-44],[-2,-47],[3,-43],[5,-36],[12,-34],[4,-33],[-5,-33]],'#443a4f');
  p([[-5,-43],[-2,-47],[3,-43],[4,-39],[0,-42]],'#5d516a',.88);
  ln([-13,-34],[14,-34],'#6c5e77',.75);
  ln([-6,-32],[11,-33],goldPal[3],.45);

  // Right arm & hand tucked close to vertical staff
  p([[2,-24],[9,-22],[16,-21],[16,-18],[9,-19],[2,-21]],'#3f364b');
  ln([3,-24],[14,-21],'#625670',.72);
  px(x+14,y-21,goldPal[4],2,3);
  p([[15,-21],[19,-21],[19,-18],[15,-19]],'#d6bea9');

  // Emerald ambient bounce light during spell peak
  if(bounce>.02){
   const a=bounce*.74;
   ln([-18,-5],[-10,-4],healPal[4],a*.68);
   ln([-1,-24],[0,-7],healPal[5],a*.75);
   ln([4,-21],[5,-8],healPal[4],a*.55);
   ln([-11,-33],[13,-33],healPal[4],a*.50);
   px(x+1,y-31,healPal[5],1,3);
   ln([-7,-1],[5,-1],healPal[4],a*.45);
  }

  // Vertical staff & emerald crystal orb (x + 17)
  const sx=x+17;
  line([sx,y-1],[sx,y-31],'#26232e',1,2);
  line([sx,y-2],[sx,y-31],'#5a5168',.78,1);
  px(sx-2,y-33,'#4d465a',5,2);
  px(sx-3,y-36,'#736a82',1,3);
  px(sx+2,y-36,'#736a82',1,3);

  const ox=sx,oy=y-35;
  dot(ox,oy,6+Math.round(3*orbGlow),healPal[3],.12+.18*orbGlow);
  dot(ox,oy,4,healPal[2],.42+.36*orbGlow);
  dot(ox,oy,3,healPal[3],1);
  dot(ox,oy,2,healPal[4],1);
  px(ox-1,oy-1,healPal[5],2,2);
  px(ox-1,oy-1,healPal[6],1,1);
  if(orbGlow>.2){
   spark(ox,oy,2+Math.round(orbGlow*1.4),healPal,.32+.60*orbGlow);
  }
 }

 function drawRibbon(pts,s0,s1,passCheck,pass,alpha,glowBoost,t,phaseShift,mode){
  if(s1<=s0+.005||alpha<=.01)return;
  const steps=64;
  let prev=null,prevU=0;
  for(let i=0;i<=steps;i++){
   const local=i/steps;
   const u=mix(s0,s1,local);
   const raw=evalCatmull(pts,u);
   const shimmer=Math.sin(t*9+u*7+phaseShift)*.35;
   const pos=[raw[0]+shimmer*.3,Math.min(floor-1,raw[1]+shimmer)];
   if(i>0){
    const midU=(u+prevU)*.5;
    if(passCheck(midU)===pass){
     const arch=Math.sin(clamp(local)*Math.PI);
     const tipScale=mode==='top'
      ?Math.pow(1-midU,.70)*(.48+.52*arch)
      :(mode==='mid'?(.32+.68*Math.pow(arch,.52)):Math.pow(arch,.58));
     const intensity=clamp(tipScale*(.78+.22*glowBoost));
     const a=alpha*clamp(tipScale*1.55);
     if(a<=.02){prev=pos;prevU=u;continue;}

     // Soft outer emerald glow halo (thinner near tips)
     if(intensity>.26)line(prev,pos,healPal[2],a*.22,4);
     if(intensity>.15)line(prev,pos,healPal[3],a*.34,2);

     // Crisp 16-bit ribbon body: 1px core + 1px shadow, swelling to 2px only at brightest belly
     const bodyW=intensity>.72?2:1;
     if(intensity>.22){
      line([prev[0],prev[1]+1],[pos[0],pos[1]+1],healPal[1],a*.68,1);
     }
     const bodyCol=mode==='top'&&midU>.74?healPal[2]:healPal[3];
     line(prev,pos,bodyCol,a*.95,bodyW);

     // Luminous mint / cream-white inner highlight ridge
     if(intensity>.18){
      const hiCol=mode==='top'&&midU>.68
       ?healPal[4]
       :(intensity>.66||(mode==='mid'&&midU<.18)?healPal[6]:healPal[5]);
      line([prev[0],prev[1]-.35],[pos[0],pos[1]-.35],hiCol,a*(.50+.50*intensity),1);
     }
     if((intensity>.76||(mode==='mid'&&midU<.12))&&!(mode==='top'&&midU>.60)){
      line(prev,pos,healPal[6],a*.84,1);
     }
    }
   }
   prev=pos;prevU=u;
  }
 }

 function drawPlus(x,y,size,pal,alpha){
  if(alpha<=.01)return;
  dot(x,y,size+1,pal[3],alpha*.22);
  line([x-size,y],[x+size,y],pal[4],alpha*.90);
  line([x,y-size],[x,y+size],pal[5],alpha*.95);
  px(x,y,pal[6],1,1);
 }

 function draw(t){
  const cx=160,y=floor;

  // Timing envelopes aligned to Anticipation (0.16), Peak (0.50), Dissipation (0.82)
  const gather=ease(t/.14)*fade(t,.30,.46);
  const peakIn=ease(step(t,.22,.46));
  const peakOut=fade(t,.56,.78);
  const peakPow=peakIn*peakOut;
  const crossPow=ease(step(t,.34,.49))*fade(t,.55,.68);
  const dissPow=ease(step(t,.52,.72))*fade(t,.89,1);
  const orbGlow=clamp(.25+.40*gather+.78*peakPow+.22*dissPow);

  // Ribbon unfurl [0..1] -> unwind [0..1]
  const headAll=ease(step(t,.20,.47));
  const tailAll=ease(step(t,.55,.76));
  const lowS0=clamp(tailAll*2.3),lowS1=clamp(headAll*2.4);
  const midS0=clamp((tailAll-.22)*2.1),midS1=clamp((headAll-.24)*2.1);
  const topS0=clamp((tailAll-.42)*1.8),topS1=clamp((headAll-.42)*1.8);

  // Ribbon splines matching Concept Panel 2 (Peak)
  const ptsLow=[
   [cx-26,y-27],[cx-41,y-20],[cx-47,y-11],[cx-34,y-3],
   [cx-6,y-1],[cx+22,y-2],[cx+40,y-8],[cx+43,y-17],[cx+40,y-24]
  ];
  const ptsMid=[
   [cx-6,y-61],[cx+16,y-57],[cx+38,y-48],[cx+47,y-38],
   [cx+41,y-29],[cx+26,y-24],[cx+14,y-21]
  ];
  const ptsTop=[
   [cx-31,y-53],[cx-42,y-65],[cx-35,y-76],[cx-15,y-86],
   [cx+5,y-96],[cx+15,y-105],[cx+20,y-114]
  ];

  // 1. Soft emerald aura & vertical light mist behind mage
  const backMist=.14*gather+.30*peakPow+.06*dissPow;
  if(backMist>.01){
   dot(cx,y-22,26,healPal[1],backMist*.36);
   dot(cx,y-24,16,healPal[3],backMist*.28);
   dot(cx,y-48,13,healPal[2],peakPow*.11);
  }

  const groundAura=.58*gather+.98*peakPow+.20*dissPow;
  if(groundAura>.01){
   dot(cx-12,y-5,10,healPal[2],(.13*gather+.18*peakPow));
   dot(cx+14,y-5,9,healPal[2],(.12*gather+.16*peakPow));
  }

  // 2. Back-pass helical ribbons (behind mage & staff)
  const ribAlpha=fade(t,.66,.78)*ease(step(t,.20,.30));
  drawRibbon(ptsLow,lowS0,lowS1,u=>u>=.15,false,ribAlpha,peakPow,t,.2,'low');
  drawRibbon(ptsMid,midS0,midS1,u=>u<=.77,false,ribAlpha,peakPow,t,1.5,'mid');
  drawRibbon(ptsTop,topS0,topS1,u=>u>=.09,false,ribAlpha,peakPow,t,2.8,'top');

  // 3. Mage + Staff
  drawMage(cx,y,peakPow,orbGlow);

  // 4. Floor glow reflection along stone ledge (y = floor)
  if(groundAura>.01){
   const span=mix(24,38,peakPow);
   line([cx-span,y],[cx+span,y],healPal[2],groundAura*.65,1);
   line([cx-span*.74,y],[cx+span*.74,y],healPal[4],groundAura*.82,1);
   line([cx-16,y],[cx+20,y],healPal[5],groundAura*.86,1);
   line([cx-span*.55,y+1],[cx+span*.60,y+1],healPal[2],groundAura*.44,1);
   px(cx-2,y,healPal[6],5,1);
   px(cx+16,y,healPal[6],3,1);
   if(gather>.2||peakPow>.2){
    for(let i=0;i<10;i++){
     const gx=cx-28+rnd(i,4)*54;
     px(gx,y+(i%2),healPal[4+i%3],1+Math.round(rnd(i,7)),1);
    }
   }
  }

  // 5. Front-pass helical ribbons (in front of mage & staff)
  drawRibbon(ptsLow,lowS0,lowS1,u=>u>=.15,true,ribAlpha,peakPow,t,.2,'low');
  drawRibbon(ptsMid,midS0,midS1,u=>u<=.77,true,ribAlpha,peakPow,t,1.5,'mid');
  drawRibbon(ptsTop,topS0,topS1,u=>u>=.09,true,ribAlpha,peakPow,t,2.8,'top');

  // 6. Central Chest Healing Cross / Tapered Starburst (Panel 2 Peak)
  if(crossPow>.01){
   const hx=cx+1,hy=y-21;
   const armX=Math.round(5+5*crossPow);
   const armY=Math.round(6+6*crossPow);
   dot(hx,hy,10,healPal[2],crossPow*.26);
   dot(hx,hy,5,healPal[4],crossPow*.50);
   // Tapered emerald diamond star rays
   poly([[hx-armX,hy],[hx,hy-2],[hx+armX,hy],[hx,hy+2]],healPal[4],crossPow*.88);
   poly([[hx,hy-armY],[hx+2,hy],[hx,hy+armY],[hx-2,hy]],healPal[4],crossPow*.88);
   // Crisp luminous mint-white inner core cross
   line([hx-armX,hy],[hx+armX,hy],healPal[5],crossPow*.96,1);
   line([hx,hy-armY],[hx,hy+armY],healPal[5],crossPow*.96,1);
   line([hx-Math.round(armX*.58),hy],[hx+Math.round(armX*.58),hy],healPal[6],crossPow,1);
   line([hx,hy-Math.round(armY*.58)],[hx,hy+Math.round(armY*.58)],healPal[6],crossPow,1);
   px(hx-1,hy-1,healPal[6],3,3);
  }

  // 7. Anticipation Sparkles & Low Motes (Panel 1)
  if(gather>.01){
   const antSpots=[
    [-35,-11,2,1],[-42,-9,1,0],[-28,-18,1,0],[-22,-23,1,1],[-16,-7,1,0],
    [27,-11,2,0],[22,-4,1,1],[32,-14,1,0],[11,-14,1,1],[-31,-3,1,0]
   ];
   for(let i=0;i<antSpots.length;i++){
    const [dx,dy,sz,gold]=antSpots[i];
    const drift=(t/.25)*3.5;
    const tw=.68+.32*Math.sin(t*22+i*1.7);
    const pal=gold?goldPal:healPal;
    if(sz>=2||i%2===0)drawPlus(cx+dx,y+dy-drift*.35,sz,pal,gather*tw);
    else dot(cx+dx,y+dy-drift*.35,0,pal[4+i%2],gather*tw*.9);
   }
   for(let i=0;i<14;i++){
    const side=i%2?-1:1;
    const mx=cx+side*(10+rnd(i,1)*32);
    const my=y-2-rnd(i,2)*24-t*7;
    const tw=.45+.55*Math.abs(Math.sin(t*18+i*2.3));
    dot(mx,my,0,healPal[3+i%3],gather*tw*.82);
   }
  }

  // 8. Peak Spiral Sparkles & Floating Petals/Motes (Panel 2)
  if(peakPow>.01){
   const peakStars=[
    [-10,-93,2,1],[-23,-82,2,1],[2,-72,2,0],[-27,-45,2,0],
    [-47,-14,2,0],[29,-62,1,1],[22,-79,1,0],[12,-51,1,1],
    [-38,-24,1,0],[35,-29,1,0],[43,-47,1,1],[-21,-57,1,0],
    [4,-101,1,0],[-35,-87,1,1]
   ];
   for(let i=0;i<peakStars.length;i++){
    const [dx,dy,sz,gold]=peakStars[i];
    const tw=.72+.28*Math.sin(t*20+i*1.9);
    const pal=gold?goldPal:healPal;
    drawPlus(cx+dx,y+dy-(t-.5)*10,sz,pal,peakPow*tw);
   }
   for(let i=0;i<24;i++){
    const u=rnd(i,3);
    const base=i%3===0?evalCatmull(ptsLow,u):i%3===1?evalCatmull(ptsMid,u):evalCatmull(ptsTop,u);
    const jx=(rnd(i,5)-.5)*14,jy=(rnd(i,6)-.5)*14-(t-.5)*14;
    const tw=.42+.58*Math.abs(Math.sin(t*19+i*2.1));
    dot(base[0]+jx,base[1]+jy,0,(i%5===0?goldPal:healPal)[4+i%2],peakPow*tw*.9);
   }
  }

  // 9. Dissipation Rising Sparkle Column (Panel 3)
  if(dissPow>.01){
   const rise=(t-.82)*40;
   const dissStars=[
    [-28,-12,2,0],[-19,-23,1,0],[24,-15,1,0],[11,-28,1,1],
    [-21,-53,1,1],[-2,-55,1,0],[15,-51,1,0],[-12,-66,1,1],
    [6,-64,1,0],[-21,-82,2,1],[12,-104,1,0],[2,-123,0,0]
   ];
   for(let i=0;i<dissStars.length;i++){
    const [dx,dy,sz,gold]=dissStars[i];
    const py=y+dy-rise*(.65+rnd(i,2)*.5);
    if(py<8)continue;
    const tw=.68+.32*Math.sin(t*18+i*2.4);
    const pal=gold?goldPal:healPal;
    if(sz>=1)drawPlus(cx+dx,py,sz,pal,dissPow*tw);
    else dot(cx+dx,py,0,healPal[3],dissPow*tw*.85);
   }
   for(let i=0;i<22;i++){
    const dx=(rnd(i,8)-.5)*60;
    const baseH=6+rnd(i,9)*106;
    const py=y-baseH-rise*(.5+rnd(i,3)*.6);
    if(py<6)continue;
    const tw=.38+.62*Math.abs(Math.sin(t*16+i*1.7));
    const col=(i%4===0?goldPal:healPal)[3+i%3];
    dot(cx+dx,py,0,col,dissPow*tw*.82);
   }
  }
 }

 SpecialPreview.register('heal',{draw,poses:[.16,.50,.82],ms:1750});
})();
