/* Procedural 16-bit Canvas 2D reconstruction of `empower` (`empower fire`). */
(()=>{
 const {
  tau,clamp,step,ease,fade,mix,rnd,at,
  px,dot,line,poly,arc,floor,g
 }=SpecialPreview.helpers;

 const fire=[
  '#381617',
  '#6e211b',
  '#a33a1a',
  '#e46220',
  '#ff8c27',
  '#ffc358',
  '#fff1b6'
 ];

 const robe={
  void:'#100b15',
  shadow:'#23111f',
  dark:'#3d1326',
  base:'#5d172e',
  mid:'#80203a',
  bright:'#a32e4a',
  trim:'#d49138',
  trimHi:'#ffc358',
  bootDark:'#1b1723',
  bootMid:'#32283a',
  bootHi:'#4d3e57',
  belt:'#2a2331'
 };

 function quadPoint(p0,p1,p2,u){
  const m=1-u;
  return [
   m*m*p0[0]+2*m*u*p1[0]+u*u*p2[0],
   m*m*p0[1]+2*m*u*p1[1]+u*u*p2[1]
  ];
 }

 function drawFist(fx,fy,glow,scale=1){
  const r=2.0*scale;
  if(glow>0.05){
   dot(fx,fy,r+3.5,fire[2],glow*0.24);
   dot(fx,fy,r+1.6,fire[3],glow*0.52);
  }
  dot(fx,fy,r+0.3,fire[3],0.96);
  dot(fx,fy,r*0.82,fire[4],1);
  dot(fx-0.3,fy-0.4,r*0.52,fire[5],0.75+glow*0.25);
  if(glow>0.3){
   px(fx-0.5,fy-0.5,fire[6],1,1);
   if(glow>0.7)px(fx+0.5,fy-1,fire[6],1,1);
  }
 }

 function drawEmpowerMage(x,y,poseMix,fistGlow,rimLight,t){
  const p=(pts,c,alpha=1)=>poly(pts.map(([a,b])=>[a+x,b+y]),c,alpha);
  const crouch=poseMix*1.2;
  const wave=Math.sin(t*13)*(0.6+poseMix*1.1);

  // Flowing crimson cloak tail streaming back-left and curling at the tip
  p([
   [-5,-21+crouch],[-12,-15+crouch],[-21,-11+wave*0.5],[-29,-11+wave],
   [-32,-14+wave],[-25,-16+wave*0.5],[-15,-18+crouch],[-7,-24+crouch]
  ],robe.dark);
  p([
   [-5,-22+crouch],[-12,-16+crouch],[-21,-13+wave*0.5],[-29,-12+wave],
   [-23,-16+wave*0.5],[-14,-19+crouch],[-6,-24+crouch]
  ],robe.base);
  line([x-7,y-21+crouch],[x-19,y-13+wave*0.5],robe.trim,0.72+rimLight*0.2);
  line([x-19,y-13+wave*0.5],[x-30,y-12+wave],robe.trim,0.68+rimLight*0.22);

  // Wide martial stance legs & boots (clear split between legs)
  p([[-5,-17+crouch],[-10,-10],[-14,-3],[-17,0],[-11,0],[-9,-6],[-3,-13]],robe.bootDark);
  p([[-4,-16+crouch],[-9,-9],[-13,-3],[-11,-1],[-8,-7],[-3,-13]],robe.bootMid);
  p([[2,-16+crouch],[7,-10],[9,-3],[13,0],[7,0],[6,-6],[0,-13]],robe.bootDark);
  p([[3,-15+crouch],[8,-10],[9,-3],[11,-1],[7,-1],[6,-7],[1,-13]],robe.bootMid);
  // Inner trouser shadow between legs
  p([[-4,-18+crouch],[4,-18+crouch],[3,-12+crouch],[-3,-12+crouch]],robe.void);
  if(rimLight>0.04){
   line([x-11,y-2],[x-5,y-11],fire[4],rimLight*0.52);
   line([x+9,y-2],[x+8,y-10],fire[5],rimLight*0.72);
   line([x+10,y-1],[x+13,y-1],fire[5],rimLight*0.7);
  }

  // Open crimson coat tails flaring over the thighs
  p([
   [-6,-28+crouch],[-1,-27+crouch],[-1,-14+crouch],[-9,-5],[-15,-6],[-10,-18+crouch]
  ],robe.base);
  p([
   [-5,-27+crouch],[-2,-26+crouch],[-2,-15+crouch],[-8,-7],[-12,-7],[-8,-18+crouch]
  ],robe.mid,0.85);
  p([
   [2,-28+crouch],[6,-28+crouch],[9,-18+crouch],[14,-6],[8,-5],[3,-14+crouch]
  ],robe.base);
  p([
   [3,-27+crouch],[5,-27+crouch],[8,-18+crouch],[11,-7],[8,-6],[4,-15+crouch]
  ],robe.mid,0.92);
  // Dark tunic strip down front center
  p([[-2,-28+crouch],[3,-28+crouch],[3,-14+crouch],[-2,-14+crouch]],robe.void);

  // Gold coat trim & belt
  line([x-2,y-27+crouch],[x-1,y-14+crouch],robe.trim,0.9);
  line([x-1,y-14+crouch],[x-9,y-5],robe.trimHi,0.75+rimLight*0.25);
  line([x-14,y-6],[x-9,y-5],robe.trim,0.85);
  line([x+2,y-27+crouch],[x+3,y-14+crouch],robe.trimHi,0.86+rimLight*0.14);
  line([x+3,y-14+crouch],[x+8,y-5],robe.trimHi,0.82+rimLight*0.18);
  line([x+8,y-5],[x+13,y-6],robe.trim,0.88+rimLight*0.12);
  p([[-6,-21+crouch],[6,-21+crouch],[6,-19+crouch],[-6,-19+crouch]],robe.belt);
  px(x,y-21+crouch,robe.trimHi,2,2);

  // Coiled crimson scarf & mantle
  p([
   [-9,-30+crouch],[-4,-33+crouch],[5,-33+crouch],[9,-30+crouch],
   [7,-26+crouch],[-7,-26+crouch]
  ],robe.dark);
  p([
   [-8,-30+crouch],[-3,-32+crouch],[4,-32+crouch],[8,-29+crouch],
   [5,-27+crouch],[-6,-27+crouch]
  ],robe.mid);

  // Pointed crimson hood & shadowed face with glowing amber eyes
  p([
   [-8,-32+crouch],[-10,-36+crouch],[-5,-44+crouch],[1,-47+crouch],
   [7,-43+crouch],[9,-37+crouch],[6,-32+crouch]
  ],robe.base);
  p([
   [-7,-36+crouch],[-4,-43+crouch],[1,-46+crouch],[7,-42+crouch],
   [5,-39+crouch],[-2,-42+crouch]
  ],robe.mid);
  p([
   [0,-46+crouch],[6,-43+crouch],[8,-38+crouch],[5,-38+crouch],[1,-43+crouch]
  ],robe.bright,0.85);
  p([
   [0,-41+crouch],[6,-41+crouch],[8,-37+crouch],[6,-32+crouch],
   [1,-32+crouch],[-1,-36+crouch]
  ],robe.void);
  if(rimLight>0.04){
   line([x+1,y-46+crouch],[x+7,y-42+crouch],fire[4],rimLight*0.65);
   line([x+7,y-42+crouch],[x+9,y-37+crouch],fire[5],rimLight*0.75);
   line([x-7,y-43+crouch],[x-9,y-36+crouch],fire[4],rimLight*0.42);
  }
  const eyeX=mix(2,1,poseMix),eyeY=-36+crouch;
  px(x+eyeX,y+eyeY,fire[4],1,1);
  px(x+eyeX+3,y+eyeY,fire[4],1,1);
  if(fistGlow>0.35){
   px(x+eyeX,y+eyeY,fire[5],1,1);
   px(x+eyeX+3,y+eyeY,fire[6],1,1);
  }

  // Left & Right articulated arms:
  // Guard (poseMix=0): left fist tucked IN FRONT of chest, right fist extended forward-right
  // Surge (poseMix=1): both arms spread wide & raised symmetrically
  const shL=[x-5,y-28+crouch];
  const elL=[mix(x-7,x-15,poseMix),mix(y-22+crouch,y-21+crouch,poseMix)];
  const fiL=[mix(x-1,x-19,poseMix),mix(y-24+crouch,y-27+crouch,poseMix)];

  const shR=[x+4,y-28+crouch];
  const elR=[mix(x+8,x+15,poseMix),mix(y-22+crouch,y-21+crouch,poseMix)];
  const fiR=[mix(x+15,x+19,poseMix),mix(y-25+crouch,y-27+crouch,poseMix)];

  // Draw rear/left arm
  line(shL,elL,robe.dark,1,3);
  line(elL,fiL,robe.base,1,3);
  line(shL,elL,robe.mid,0.85,1);
  line(elL,fiL,robe.bright,0.85,1);
  px(mix(elL[0],fiL[0],0.75)-1,mix(elL[1],fiL[1],0.75)-1,robe.trimHi,2,2);

  // Draw front/right arm
  line(shR,elR,robe.base,1,3);
  line(elR,fiR,robe.mid,1,3);
  line(elR,fiR,robe.bright,0.92,1);
  px(mix(elR[0],fiR[0],0.76)-1,mix(elR[1],fiR[1],0.76)-1,robe.trimHi,2,2);

  // Glowing fists
  drawFist(fiL[0],fiL[1],fistGlow,1+poseMix*0.18);
  drawFist(fiR[0],fiR[1],fistGlow,1+poseMix*0.18);

  return {fiL,fiR};
 }

 // Panel 1: Graceful curved crimson-to-amber inward energy tendrils
 const tendrils=[
  // Left-side curved arcs converging behind mage's hood & cloak
  {p0:[-18,-72],p1:[-1,-57],p2:[-7,-40],col:2},
  {p0:[-43,-60],p1:[-14,-52],p2:[-8,-34],col:2},
  {p0:[-54,-40],p1:[-25,-40],p2:[-9,-28],col:2},
  {p0:[-48,-16],p1:[-24,-21],p2:[-9,-22],col:3},
  // Right-side spiral arcs curling inward into the forward fist (x+15, y-25)
  {p0:[15,-71],p1:[31,-48],p2:[16,-27],col:2},
  {p0:[49,-45],p1:[34,-42],p2:[17,-26],col:3},
  {p0:[46,-14],p1:[32,-22],p2:[17,-25],col:2},
  {p0:[33,-3],p1:[25,-13],p2:[16,-24],col:2}
 ];

 function drawTendrils(x,y,t){
  const vis=ease(t/0.11)*fade(t,0.32,0.42);
  if(vis<=0.01)return;
  const pull=step(t,0.02,0.39);
  for(let j=0;j<tendrils.length;j++){
   const td=tendrils[j];
   const p0=[x+mix(td.p0[0],td.p2[0],pull*0.32),y+mix(td.p0[1],td.p2[1],pull*0.32)];
   const p1=[x+mix(td.p1[0],td.p2[0],pull*0.22),y+mix(td.p1[1],td.p2[1],pull*0.22)];
   const p2=[x+td.p2[0],y+td.p2[1]];
   const segs=26;
   let prev=quadPoint(p0,p1,p2,0);
   for(let i=1;i<=segs;i++){
    const u=i/segs;
    const pt=quadPoint(p0,p1,p2,u);
    const tailFade=ease(clamp(u*1.45));
    const alpha=vis*tailFade*(0.28+0.68*u);
    const cIdx=u>0.90?5:u>0.76?4:u>0.44?td.col+1:1;
    line(prev,pt,fire[cIdx],alpha,u>0.82?2:1);
    prev=pt;
   }
   const spU=clamp(0.45+((pull*1.1+j*0.17)%0.50));
   const spPt=quadPoint(p0,p1,p2,spU);
   px(spPt[0],spPt[1],fire[4],1,1);
  }
 }

 // Panel 2: Smooth sinuous S-curved 16-bit pixel flame plumes wrapping each fist
 function drawFistFlame(fx,fy,side,scale,phase,alpha){
  if(alpha<=0.02||scale<=0.05)return;
  const s=side;
  const h=34*scale;

  // Soft warm glow concentrated around the fist (no harsh circular halo mid-flame)
  dot(fx,fy,8.5*scale,fire[1],alpha*0.24);
  dot(fx,fy-2*scale,6.2*scale,fire[3],alpha*0.30);

  // Helper to build a smooth S-curving tapering flame polygon wrapping below the fist
  const flameRibbon=(width,height,sway,lean,yBase,col,a)=>{
   const ptsL=[],ptsR=[];
   const steps=12;
   for(let i=0;i<=steps;i++){
    const u=i/steps;
    const belly=Math.sin(Math.pow(1-u,0.62)*Math.PI*0.88)*(1-u*0.82);
    const w=width*scale*belly;
    const cx=fx+s*lean*u*scale+Math.sin(u*5.4+phase)*sway*u*scale;
    const cy=fy+yBase*scale-u*(height+yBase*scale);
    ptsL.push([cx-w,cy]);
    ptsR.push([cx+w,cy]);
   }
   poly([...ptsL,...ptsR.reverse()],col,a);
  };

  // Secondary licking side tongue
  const sideLick=(ox,oy,w,lh,leanX,col,a)=>{
   poly([
    [fx+ox*scale,fy+oy*scale],
    [fx+(ox+leanX*0.55-w)*scale,fy+(oy-lh*0.52)*scale],
    [fx+(ox+leanX)*scale,fy+(oy-lh)*scale],
    [fx+(ox+leanX*0.48+w*0.75)*scale,fy+(oy-lh*0.46)*scale]
   ],col,a);
  };

  // Outer crimson-red body + asymmetrical side licks
  flameRibbon(8.2,h,2.5,-3.6,3.5,fire[2],alpha*0.95);
  sideLick(-s*5.2,-4,2.6,15,-s*5.0,fire[2],alpha*0.92);
  sideLick(s*4.2,-7,2.1,13,s*3.4,fire[2],alpha*0.90);

  // Mid blazing orange flame + inner licks
  flameRibbon(6.4,h*0.88,2.1,-2.6,2.8,fire[3],alpha*0.98);
  sideLick(-s*3.8,-4,1.9,12,-s*3.6,fire[3],alpha*0.95);
  sideLick(s*3.0,-6,1.5,10,s*2.6,fire[4],alpha*0.88);

  // Inner luminous amber-gold flame core
  flameRibbon(4.7,h*0.70,1.6,-1.6,2.0,fire[4],alpha);
  flameRibbon(3.2,h*0.48,1.0,-0.9,1.2,fire[5],alpha);

  // Incandescent fist & lower S-swirl core
  dot(fx,fy,3.6*scale,fire[5],alpha*0.96);
  dot(fx,fy-0.5*scale,2.3*scale,fire[6],alpha);
  line([fx-s*1.5*scale,fy-3*scale],[fx+s*0.8*scale,fy-10*scale],fire[6],alpha*0.72,1);

  // Crisp rising ember sparks above the flame tips
  const tipX=fx-s*3.6*scale+Math.sin(5.4+phase)*2.5*scale;
  const drift=(phase*0.35)%1;
  px(tipX,fy-h-2-drift*4,fire[5],1,1);
  px(fx+s*4.5*scale,fy-h*0.78-drift*3,fire[4],1,1);
  px(fx-s*6.5*scale,fy-h*0.60-drift*2,fire[3],1,1);
 }

 // Crisp 4-point star flare along the peak energy ring
 function drawRingStar(sx,sy,size,alpha){
  if(alpha<=0.02)return;
  dot(sx,sy,size*0.65,fire[3],alpha*0.34);
  line([sx-size,sy],[sx+size,sy],fire[4],alpha*0.92);
  line([sx,sy-size],[sx,sy+size],fire[4],alpha*0.92);
  const d=size*0.60;
  line([sx-d,sy-d],[sx+d,sy+d],fire[3],alpha*0.62);
  line([sx-d,sy+d],[sx+d,sy-d],fire[3],alpha*0.62);
  line([sx-size*0.52,sy],[sx+size*0.52,sy],fire[5],alpha);
  line([sx,sy-size*0.52],[sx,sy+size*0.52],fire[5],alpha);
  px(sx-0.5,sy-0.5,fire[6],2,2);
 }

 function drawPeakRingAndGround(x,y,t){
  const appear=ease(step(t,0.35,0.47));
  const vanish=fade(t,0.63,0.75);
  const vis=appear*vanish;
  if(vis<=0.01)return;

  const grow=mix(0.60,1.0,appear)+step(t,0.63,0.75)*0.08;
  const cx=x,cy=y-35;
  const rx=57*grow,ry=55*grow;

  // Floor illumination strip beneath the mage & shockwave
  px(x-72,floor,fire[2],144,1);
  px(x-56,floor,fire[4],112,1);
  px(x-40,floor,fire[5],80,1);
  px(x-20,floor,fire[6],40,1);
  px(x-64,floor+1,fire[1],128,1);
  px(x-42,floor+1,fire[2],84,1);

  // Giant circular fire halo clipped cleanly above floor
  g.save();
  g.beginPath();
  g.rect(0,0,320,floor+1);
  g.clip();

  arc(cx,cy,rx+1,ry+1,0,tau,fire[1],vis*0.36,3);
  arc(cx,cy,rx,ry,0,tau,fire[2],vis*0.86,2);
  arc(cx,cy,rx-0.4,ry-0.4,-0.2,Math.PI+0.2,fire[3],vis*0.92,1);
  arc(cx,cy,rx-0.4,ry-0.4,Math.PI+0.3,tau-0.3,fire[4],vis*0.80,1);

  // Hot inner segments near the flanks & star intersections
  arc(cx,cy,rx-0.5,ry-0.5,-0.52,0.52,fire[5],vis*0.92,1);
  arc(cx,cy,rx-0.5,ry-0.5,Math.PI-0.52,Math.PI+0.52,fire[5],vis*0.92,1);
  arc(cx,cy,rx-0.5,ry-0.5,-2.35,-1.82,fire[4],vis*0.9,1);
  arc(cx,cy,rx-0.5,ry-0.5,-1.30,-0.78,fire[4],vis*0.9,1);

  // 4-point star flares positioned along the ring
  const stars=[
   [-2.14,7.5],[-0.92,7.5],[2.64,6.5],[0.50,6.5]
  ];
  for(const [ang,sz] of stars){
   const [sx,sy]=at(cx,cy,rx,ry,ang);
   if(sy<=floor)drawRingStar(sx,sy,sz*mix(0.7,1,vis),vis);
  }

  // Sparse, detached radial fiery darts & spark motes floating outside the ring
  for(let i=0;i<22;i++){
   const ang=Math.PI+0.12+i*(Math.PI*1.36)/21+(rnd(i,1)-0.5)*0.11;
   const rotAng=ang>tau?ang-tau:ang;
   const gap=4+rnd(i,2)*9;
   const r0=rx+gap;
   const len=3+rnd(i,3)*10*appear;
   const p0=at(cx,cy,r0,r0*0.97,rotAng);
   const p1=at(cx,cy,r0+len,r0+len,rotAng);
   if(p0[1]>floor-2||p1[1]>floor-2)continue;
   const cIdx=i%5===0?5:i%3===0?4:i%2===0?3:2;
   line(p0,p1,fire[cIdx],vis*(0.60+rnd(i,4)*0.38),1);
   if(i%3===0){
    const sp=at(cx,cy,r0+len+3+rnd(i,5)*5,r0+len+3+rnd(i,5)*5,rotAng);
    if(sp[1]<floor-2)px(sp[0],sp[1],fire[i%6===0?6:5],1,1);
   }
  }
  g.restore();

  // Sweeping ground shockwave flame wings erupting left & right along floor
  for(const d of [-1,1]){
   const root=x+d*17;
   const tip=x+d*72*appear;
   poly([
    [root,floor+1],
    [x+d*30,floor-2],
    [x+d*52*appear,floor-6*appear],
    [tip,floor-13*appear],
    [x+d*59*appear,floor-3],
    [x+d*48*appear,floor+1]
   ],fire[2],vis*0.92);
   poly([
    [root+d*2,floor+1],
    [x+d*32,floor-1],
    [x+d*50*appear,floor-4*appear],
    [x+d*65*appear,floor-9*appear],
    [x+d*53*appear,floor-1],
    [x+d*38,floor+1]
   ],fire[4],vis*0.96);
   poly([
    [root+d*7,floor+1],
    [x+d*34,floor],
    [x+d*54*appear,floor-4*appear],
    [x+d*46*appear,floor+1]
   ],fire[5],vis);
   line([x+d*22,floor],[x+d*54*appear,floor],fire[6],vis*0.95,1);

   // Fanned outward floor sparks
   for(let k=0;k<5;k++){
    const sx=x+d*(34+k*6.5);
    const sy=floor-2-k*1.2;
    const fan=0.35+k*0.16;
    const len=(5+rnd(k+10,d)*10)*appear;
    const ex=sx+d*Math.cos(fan)*len;
    const ey=sy-Math.sin(fan)*len;
    line([sx,sy],[ex,ey],fire[k%2?5:4],vis*0.86,1);
    if(k%2===0)px(ex+d*2,ey-1,fire[6],1,1);
   }
  }
 }

 // Panel 3: 7 floating glowing ember orbs with wide sweeping curved dotted trails
 const dissipOrbs=[
  {x:-15,y:-59,tx:11,ty:16,sz:1.2,trail:6},
  {x:-30,y:-45,tx:16,ty:12,sz:1.5,trail:6},
  {x:-24,y:-29,tx:14,ty:6,sz:1.1,trail:5},
  {x:-40,y:-18,tx:17,ty:-6,sz:1.5,trail:6},
  {x:26,y:-41,tx:-13,ty:11,sz:1.4,trail:6},
  {x:35,y:-33,tx:-16,ty:4,sz:1.3,trail:5},
  {x:29,y:-14,tx:-12,ty:-11,sz:1.4,trail:6}
 ];

 function drawDissipationOrbs(x,y,t){
  const u=step(t,0.70,1.0);
  if(u<=0.01)return;
  const vis=ease(u/0.16)*fade(u,0.68,1.0);
  const drift=(u-0.46)*10;
  for(let i=0;i<dissipOrbs.length;i++){
   const o=dissipOrbs[i];
   const pulse=0.84+0.16*Math.sin(t*22+i*1.7);
   const a=vis*pulse;
   const ox=x+o.x+Math.sign(o.x)*drift*0.45;
   const oy=y+o.y-Math.max(0,drift)*0.55;
   const p0=[ox+o.tx,oy+o.ty];
   const p1=[ox+o.tx*0.45,oy+o.ty*0.95];
   const p2=[ox,oy];
   for(let k=1;k<=o.trail;k++){
    const tu=k/(o.trail+1);
    const pt=quadPoint(p0,p1,p2,tu);
    if(a*tu>0.14){
     g.globalAlpha=a*tu*0.78;
     px(pt[0],pt[1],fire[tu>0.6?3:2],1,1);
     g.globalAlpha=1;
    }
   }
   dot(ox,oy,o.sz+1.4,fire[2],a*0.34);
   dot(ox,oy,o.sz,fire[4],a*0.94);
   px(ox-0.5,oy-0.5,fire[5],o.sz>1.2?2:1,o.sz>1.2?2:1);
   px(ox,oy,fire[6],1,1);
  }
 }

 function draw(t){
  const x=160,y=floor;
  const poseMix=ease(step(t,0.32,0.43))*fade(t,0.65,0.77);
  const surge=ease(step(t,0.36,0.46))*fade(t,0.64,0.75);
  const fistGlow=clamp(0.45+0.42*ease(t/0.22)+0.30*surge-0.45*step(t,0.88,1.0));
  const rimLight=clamp(0.18*ease(t/0.22)+0.82*surge+0.20*fade(t,0.72,0.96));

  const baseGlow=Math.max(0.22*ease(t/0.2)*fade(t,0.35,0.45),0.18*fade(t,0.72,0.98));
  if(baseGlow>0.02){
   g.globalAlpha=baseGlow;
   px(x-20,floor,fire[2],40,1);
   px(x-12,floor,fire[4],24,1);
   g.globalAlpha=1;
  }

  drawTendrils(x,y,t);
  drawPeakRingAndGround(x,y,t);

  const {fiL,fiR}=drawEmpowerMage(x,y,poseMix,fistGlow,rimLight,t);

  if(surge>0.01){
   const flameScale=mix(0.35,1.0,surge);
   drawFistFlame(fiL[0],fiL[1],-1,flameScale,t*28,surge);
   drawFistFlame(fiR[0],fiR[1],1,flameScale,t*28+1.9,surge);
  }

  drawDissipationOrbs(x,y,t);
 }

 SpecialPreview.register('empower',{
  draw,
  poses:[0.22,0.52,0.84],
  ms:1450
 });
})();
