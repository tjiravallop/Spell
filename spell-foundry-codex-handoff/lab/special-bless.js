/* Pure procedural Canvas 2D reconstruction of the `bless` (`bless fire`) special spell. */
(()=>{
 const {tau,clamp,step,ease,fade,mix,rnd,at,px,dot,line,poly,arc,spark,floor,g}=SpecialPreview.helpers;

 // Sampled from references/bless/concept-v1.png (deep amber -> cream-gold)
 const gold=['#592e1d','#8c4923','#b6662b','#d68435','#efa945','#f7d16e','#fcf6cc'];
 const robe=['#190c12','#3d141a','#5b1c20','#802926','#b6542b'];

 function radialGlow(cx,cy,rx,ry,innerHex,midHex,alpha){
  if(alpha<=.004||rx<=1||ry<=1)return;
  g.save();
  g.translate(cx,cy);
  g.scale(1,ry/rx);
  const grad=g.createRadialGradient(0,0,0,0,0,rx);
  grad.addColorStop(0,innerHex);
  grad.addColorStop(.45,midHex);
  grad.addColorStop(1,'rgba(89,46,29,0)');
  g.globalAlpha=alpha;
  g.fillStyle=grad;
  g.beginPath();
  g.arc(0,0,rx,0,tau);
  g.fill();
  g.restore();
 }

 function diamondCrest(cx,cy,rx,ry,cOuter,cInner,alpha,hollow=false,needle=0,eyelet=false){
  if(alpha<=0)return;
  const x0=Math.round(cx),y0=Math.round(cy);
  const pts=[[x0,y0-ry],[x0+rx,y0],[x0,y0+ry],[x0-rx,y0]];
  if(hollow){
   for(let i=0;i<4;i++)line(pts[i],pts[(i+1)%4],cOuter,alpha);
   px(x0,y0-ry,cInner,1,1);px(x0,y0+ry,cInner,1,1);
   px(x0-rx,y0,cInner,1,1);px(x0+rx,y0,cInner,1,1);
   return;
  }
  poly(pts,cOuter,alpha);
  const irx=Math.max(1,Math.round(rx*.56)),iry=Math.max(1,Math.round(ry*.56));
  poly([[x0,y0-iry],[x0+irx,y0],[x0,y0+iry],[x0-irx,y0]],cInner,alpha);
  line([x0-rx-needle,y0],[x0+rx+needle,y0],cInner,alpha*.75);
  line([x0,y0-ry-needle],[x0,y0+ry+needle],cInner,alpha*.82);
  if(eyelet){
   const erx=Math.max(1,Math.floor(rx*.34)),ery=Math.max(1,Math.floor(ry*.34));
   poly([[x0,y0-ery],[x0+erx,y0],[x0,y0+ery],[x0-erx,y0]],gold[0],alpha*.95);
  }else{
   px(x0,y0,gold[6],1,1);
  }
 }

 function blessMage(x,y,rim){
  const p=(pts,c,alpha=1)=>poly(pts.map(([a,b])=>[a+x,b+y]),c,alpha);
  const l=(a,b,c,alpha=1,w=1)=>line([a[0]+x,a[1]+y],[b[0]+x,b[1]+y],c,alpha,w);

  // Flowing rear cape fluttering left
  p([[-5,-27],[-11,-17],[-19,-11],[-27,-10],[-21,-6],[-24,-3],[-13,-5],[-7,-12],[1,-26]],robe[1]);
  p([[-5,-26],[-11,-17],[-19,-11],[-13,-10],[-18,-6],[-10,-7],[0,-25]],robe[2],.94);
  l([-26,-10],[-11,-17],gold[4],.55+.3*rim);
  l([-23,-3],[-12,-5],gold[3],.55+.25*rim);

  // Main robe body & dark folds
  p([[-8,-31],[-2,-29],[4,-30],[6,-23],[6,-14],[10,-4],[4,-3],[2,-11],[-1,-4],[-10,-4],[-8,-16],[-10,-24]],robe[0]);
  p([[-8,-29],[-3,-28],[-2,-17],[-4,-5],[-9,-5],[-7,-17]],robe[2]);
  p([[0,-28],[4,-28],[5,-16],[8,-5],[3,-5],[1,-16]],robe[3]);
  // Gold front robe trim & belt
  l([-2,-27],[-3,-5],gold[4],.85);
  l([2,-27],[3,-5],gold[4],.85);
  l([-9,-5],[-3,-5],gold[4],.78);
  l([3,-5],[8,-5],gold[4],.78);
  l([-6,-20],[5,-20],gold[4],.95,2);
  l([-4,-20],[3,-20],gold[5],.85);

  // Boots planted in stance
  p([[-9,-5],[-5,-5],[-5,-2],[-7,0],[-12,0],[-10,-2]],'#251519');
  p([[3,-5],[6,-5],[7,-2],[11,-1],[11,0],[3,0]],'#331d21');
  l([-11,0],[-6,0],gold[3],.45+.3*rim);
  l([4,0],[10,0],gold[3],.45+.3*rim);

  // Left raised arm with draped sleeve & open palm
  p([[-6,-29],[-12,-24],[-18,-23],[-21,-27],[-18,-29],[-13,-27],[-8,-31]],robe[2]);
  p([[-12,-24],[-17,-23],[-18,-27],[-13,-27]],robe[3]);
  p([[-20,-27],[-24,-31],[-26,-29],[-22,-26],[-19,-26]],'#d49d7e');
  l([-18,-24],[-11,-25],gold[4],.75);

  // Right raised arm with draped sleeve & open palm
  p([[3,-29],[9,-23],[15,-22],[19,-27],[17,-29],[12,-26],[6,-27]],robe[3]);
  p([[17,-27],[21,-31],[23,-29],[20,-26],[17,-26]],'#e2ab88');
  l([7,-27],[15,-23],gold[5],.82);

  // Peaked wizard hood & shadowed profile facing right
  p([[-7,-31],[-11,-34],[-7,-42],[0,-46],[6,-43],[8,-38],[4,-37],[4,-33],[-1,-30]],robe[1]);
  p([[-8,-36],[-5,-42],[0,-45],[6,-42],[4,-40],[-2,-42]],robe[3]);
  // Dark interior face cavity & subtle lit profile rim
  p([[0,-40],[5,-39],[5,-35],[3,-33],[-1,-34]],'#180c12');
  p([[3,-39],[5,-37],[3,-36],[4,-34],[2,-33]],'#b88068');
  // Gold collar scarf
  p([[-5,-31],[4,-31],[5,-29],[-3,-29]],gold[3]);
  l([-4,-30],[4,-30],gold[5],.88);

  // Golden top rim light from overhead blessing
  const rimA=.55+.45*rim;
  l([-7,-37],[0,-45],gold[4],rimA);
  l([0,-45],[6,-42],gold[5],rimA);
  l([2,-44],[6,-41],gold[6],rim*.95);
  l([-23,-29],[-17,-26],gold[5],rimA*.9);
  l([16,-25],[22,-30],gold[6],rimA);
 }

 function draw(t){
  const x=160,y=floor;
  const intro=ease(step(t,0,.18));
  const surge=ease(step(t,.22,.48));
  const peak=surge*fade(t,.56,.80);
  const out=fade(t,.80,1);
  const presence=intro*out;
  if(presence<=.002)return;

  // Clip soft ambient glow above bottom edge of stone floor strip so it doesn't spill into dark void
  g.save();
  g.beginPath();
  g.rect(0,0,320,floor+6);
  g.clip();
  radialGlow(x,y-22,mix(34,58,peak),mix(26,48,peak),'rgba(239,169,69,0.55)','rgba(182,102,43,0.28)',presence*(.34+.52*peak));
  if(peak>.03){
   radialGlow(x,y-58,34,48,'rgba(247,209,110,0.42)','rgba(182,102,43,0.16)',peak*.55*out);
  }
  radialGlow(x,y+1,mix(34,50,peak),mix(7,10,peak),'rgba(247,209,110,0.48)','rgba(214,132,53,0.18)',presence*(.28+.30*peak));
  g.restore();

  // Rising slender vertical light beams from floor ring (signature of Anticipation panel)
  const pillarPow=ease(step(t,.03,.17))*fade(t,.21,.44);
  if(pillarPow>.01){
   const specs=[[-24,13],[-18,22],[-13,10],[14,11],[18,23],[25,14]];
   for(let i=0;i<specs.length;i++){
    const [dx,h]=specs[i];
    const hh=h*(.45+.55*pillarPow);
    const sx=x+dx;
    line([sx,y+1],[sx,y+1-hh],gold[3],pillarPow*.58);
    line([sx,y+1],[sx,y+1-hh*.58],gold[5],pillarPow*.86);
    px(sx,y,gold[6],1,1);
   }
  }

  // Overhead curved blessing canopy arch
  const archRx=mix(41,62,peak),archRy=mix(34,47,peak);
  const archCy=y-mix(62,67,peak);
  const crestY=archCy-archRy;

  if(peak>.08){
   radialGlow(x,crestY+4,26,18,'rgba(252,246,204,0.38)','rgba(239,169,69,0.14)',peak*.48*out);
  }

  // Sleek tapered golden canopy curve (bright cream-gold apex -> broken 1px amber tips)
  const segs=48;
  for(let i=0;i<segs;i++){
   const u0=i/segs,u1=(i+1)/segs;
   const a0=mix(Math.PI+.20,tau-.20,u0),a1=mix(Math.PI+.20,tau-.20,u1);
   const midU=(u0+u1)*.5;
   const cw=1-Math.abs(midU-.5)*2;
   const threshold=mix(.72,.24,peak);
   if(cw<threshold&&rnd(i,7)>.55+peak*.35)continue;
   const p0=at(x,archCy,archRx,archRy,a0),p1=at(x,archCy,archRx,archRy,a1);
   const colIdx=cw>.78&&peak>.42?6:cw>.50?5:cw>.26?4:2;
   const a=presence*(.18+.82*Math.pow(cw,.85))*(.62+.38*peak);
   line(p0,p1,gold[colIdx],a,cw>.76&&peak>.55?2:1);
  }

  // Apex 4-point star crest (hollow diamond in Anticipation/Dissipation, tall sharp star in Peak)
  if(peak>.28){
   const crx=Math.round(mix(3,5,peak)),cry=Math.round(mix(4,7.5,peak));
   diamondCrest(x,crestY,crx,cry,gold[4],gold[6],presence,false,2);
   px(x-crx-4,crestY,gold[5],1,1);
   px(x+crx+4,crestY,gold[5],1,1);
  }else{
   diamondCrest(x,crestY,3,3,gold[4],gold[6],presence*.92,true);
  }

  // Descending blessing motes & whisper-thin vertical light threads
  const dropCount=14;
  const dropLife=ease(step(t,.24,.46))*fade(t,.76,.98);
  if(dropLife>.01){
   const lateFade=fade(t,.56,.80);
   for(let i=0;i<dropCount;i++){
    const keepLate=i===3||i===6||i===10;
    const vis=keepLate?dropLife*(.48+.52*lateFade):dropLife*lateFade;
    if(vis<=.03)continue;
    const span=mix(-.82,.82,(i+.3)/(dropCount-.4));
    const angle=-Math.PI*.5+span*(Math.PI*.38);
    const anchor=at(x,archCy,archRx,archRy,angle);
    const flankBonus=Math.abs(span)>.35?10:0;
    const baseLen=12+rnd(i,11)*44+flankBonus;
    const drift=step(t,.32,.92)*(9+rnd(i,13)*15);
    const dropY=Math.min(y-7,anchor[1]+baseLen*(.45+.55*surge)+drift);
    const dx=anchor[0];
    if(dropY<=anchor[1]+3)continue;

    // Short soft floating tail (10-20px at Peak, 7-11px in Dissipation) fading upward
    const tailLen=mix(7+rnd(i,17)*4,10+rnd(i,17)*10,lateFade);
    const threadTop=Math.max(anchor[1]+4,dropY-tailLen);
    const mid1=mix(threadTop,dropY-1,.42),mid2=mix(threadTop,dropY-1,.74);
    line([dx,threadTop],[dx,mid1],gold[1],vis*.24);
    line([dx,mid1],[dx,mid2],gold[3],vis*.48);
    line([dx,mid2],[dx,dropY-1],gold[5],vis*.80);

    // Glowing lantern-drop mote
    const big=i%3===1&&lateFade>.30;
    dot(dx,dropY,big?2.2:1.2,gold[3],vis*.24);
    px(dx,dropY-1,gold[4],1,3);
    px(dx,dropY,gold[5],1,big?3:2);
    px(dx,dropY,gold[6],1,1);
    if(big&&rnd(i,19)>.5)spark(dx,dropY,2,gold,vis*.62);
   }
  }

  // Ambient floating golden sparkles & dust motes inside the blessing dome
  for(let i=0;i<22;i++){
   const sx=x+(rnd(i,2)-.5)*mix(74,106,peak);
   const baseY=y-14-rnd(i,3)*74;
   const sy=baseY-t*8*(.4+rnd(i,4)*.6);
   if(sy<crestY+5||sy>y-3)continue;
   const twinkle=.35+.65*Math.abs(Math.sin(t*11+i*1.7));
   const a=presence*twinkle*(i%3===0?.88:.55);
   if(i%6===0)spark(sx,sy,1+(peak>.45&&i%12===0?1:0),gold,a);
   else px(sx,sy,gold[i%2?5:4],1,1);
  }

  // Back half of floor halo ring
  const ringRx=mix(29,44,peak)*(1-.08*(1-out));
  const ringRy=mix(5.0,7.0,peak);
  const ringCy=y+1;
  arc(x,ringCy,ringRx,ringRy,Math.PI,tau,gold[3],presence*(.62+.28*peak),1);
  if(peak>.30)arc(x,ringCy,ringRx,ringRy,Math.PI,tau,gold[5],presence*peak*.72,1);

  // Back cardinal diamond crest (clearly visible behind mage at Peak)
  const cardRx=peak>.35?5:3,cardRy=peak>.35?3:2;
  diamondCrest(x,ringCy-ringRy,cardRx,cardRy,gold[4],gold[6],presence*(.65+.35*peak),peak<.25,peak>.35?1:0,peak>=.25);

  // Blessed mage centered inside the floor ring
  blessMage(x,y,(.35+.65*peak)*presence);

  // Front half of floor halo ring
  arc(x,ringCy,ringRx,ringRy,0,Math.PI,gold[3],presence*(.74+.26*peak),peak>.45?2:1);
  arc(x,ringCy,ringRx,ringRy,0,Math.PI,gold[6],presence*(.42+.50*peak),1);

  // Left, right, and front cardinal diamond rune crests with dark inner eyelets at Peak
  const nLen=peak>.35?2:0;
  diamondCrest(x-ringRx,ringCy,cardRx+1,cardRy,gold[4],gold[6],presence*(.80+.20*peak),peak<.25,nLen,peak>=.25);
  diamondCrest(x+ringRx,ringCy,cardRx+1,cardRy,gold[4],gold[6],presence*(.80+.20*peak),peak<.25,nLen,peak>=.25);
  diamondCrest(x,ringCy+ringRy,cardRx+1,cardRy+1,gold[4],gold[6],presence*(.88+.12*peak),peak<.25,nLen,peak>=.25);

  // Fine perimeter sparkles lifting from the floor ring at peak
  if(peak>.12){
   for(let i=0;i<10;i++){
    const a=rnd(i,23)*tau+t*1.2;
    const p=at(x,ringCy,ringRx*(.85+rnd(i,29)*.25),ringRy,a);
    const lift=rnd(i,31)*11*peak;
    px(p[0],p[1]-lift,gold[i%2?6:5],1,1);
   }
  }
 }

 SpecialPreview.register('bless',{draw,poses:[.18,.50,.82],ms:1650});
})();
