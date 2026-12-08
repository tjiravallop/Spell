/* Shield-only Canvas preview. The aura renderer is the game's SummonV2 source. */
const ShieldPreview=(()=>{
 const neutral={body:{shadow:'#33334d',midtone:'#666597',highlight:'#adb2da'},aura:{hot:'#838ed0',light:'#c8d2ff',core:'#f3f4ff'}};
 const body={width:22,height:36,rows:Array.from({length:36},(_,y)=>{
  const bounds=y<2?[8,14]:y<9?[6,16]:y<12?[7,15]:y<16?[4,18]:y<21?[3,21]:y<30?[4,18]:y<34?[2,19]:[2,18];
  return [[0,...bounds]];
 })};
 const sides=Array.from({length:6},(_,i)=>[Math.cos(i*Math.PI/3),Math.sin(i*Math.PI/3)]);
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ease=x=>1-(1-clamp(x))**3;
 const pixel=(g,x,y,w=1,h=1)=>g.fillRect(Math.round(x),Math.round(y),w,h);

 function fill(g,points){
  g.beginPath();
  points.forEach(([x,y],i)=>i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y)));
  g.closePath();
  g.fill();
 }

 function line(g,a,b){
  let [x,y]=a.map(Math.round);
  const [ex,ey]=b.map(Math.round),dx=Math.abs(ex-x),dy=-Math.abs(ey-y),sx=x<ex?1:-1,sy=y<ey?1:-1;
  let err=dx+dy;
  for(;;){
   g.fillRect(x,y,1,1);
   if(x===ex&&y===ey)break;
   const e=2*err;
   if(e>=dy){err+=dy;x+=sx;}
   if(e<=dx){err+=dx;y+=sy;}
  }
 }

 function drawCaster(g,x,y){
  const left=x-11,top=y-36;
  const poly=(points,color)=>{
   g.fillStyle=color;
   fill(g,points.map(([a,b])=>[left+a,top+b]));
  };
  poly([[8,1],[14,1],[16,6],[15,12],[18,15],[21,19],[17,22],[18,29],[20,34],[2,34],[5,22],[3,20],[4,15],[7,12],[6,6]],'#161326');
  poly([[8,4],[14,3],[15,7],[14,11],[8,11],[7,8]],'#9a6d61');
  poly([[7,15],[13,12],[17,14],[20,18],[17,21],[15,19],[16,29],[18,32],[4,32],[8,20],[5,21],[4,18]],'#4e4b72');
  poly([[8,13],[14,12],[14,14],[10,17],[6,17]],'#9c8dae');
  poly([[9,19],[12,18],[11,25],[8,31],[6,32]],'#77739e');
  g.fillStyle='#ead7b4';pixel(g,left+12,top+7);pixel(g,left+18,top+18,2,2);
  g.fillStyle='#181424';pixel(g,left+3,top+34,5,2);pixel(g,left+13,top+34,5,2);
 }

 function shell(g,cx,cy,w,h,palettes,t,opacity,back){
  const cell=Math.max(5,Math.round(w/4.2)),dy=cell*Math.sqrt(3),steps=96;
  const p=palettes[0],rim=Array.from({length:steps},(_,i)=>{
   const a=i*Math.PI*2/steps;
   return [cx+w*Math.cos(a),cy+h*Math.sin(a)];
  });
  g.save();
  g.globalAlpha=opacity*(back?.23:.12);
  g.fillStyle=back?p.body.shadow:p.body.midtone;
  fill(g,rim);
  g.beginPath();
  g.ellipse(cx,cy,w,h,0,0,Math.PI*2);
  g.clip();
  const cols=Math.ceil(w/(1.5*cell)),rows=Math.ceil(h/dy);
  for(let col=-cols;col<=cols;col++)for(let row=-rows;row<=rows;row++){
   const x=col*1.5*cell,y=(row+Math.abs(col%2)*.5)*dy;
   const r=Math.hypot(x/w,y/h);
   if(r>1.25)continue;
   const light=(1+Math.sin(col*1.3-row*.72-t*14))/2;
   const material=palettes[Math.abs(col+row)%palettes.length];
   const tile=sides.map(([dx,dY])=>[cx+x+cell*dx,cy+y+cell*dY]);
   g.fillStyle=material.body.midtone;
   g.globalAlpha=opacity*(back?.06:.035+light*.09);
   fill(g,tile);
   // Each edge belongs to one tile. Keep the face across the caster visibly open.
   for(let i=0;i<3;i++){
    g.globalAlpha=opacity*(back?.17:.17+light*.23+Math.min(1,r)*.22);
    g.fillStyle=i===2?material.aura.hot:material.body.highlight;
    line(g,tile[i],tile[i+1]);
   }
  }
  g.restore();
  if(back)return;
  g.save();
  for(let i=0;i<steps;i++){
   const a=i*Math.PI*2/steps;
   const light=(1+Math.cos(a+2.05))/2;
   const gleam=Math.max(0,Math.cos(a+t*8))**20;
   const material=palettes[Math.floor(i*palettes.length/steps)];
   g.globalAlpha=opacity*(.46+light*.31+gleam*.23);
   g.fillStyle=gleam>.74?material.aura.core:light>.58?material.aura.light:material.aura.hot;
   line(g,rim[i],rim[(i+1)%steps]);
  }
  g.restore();
 }

 function background(g,y){
  g.fillStyle='#191724';g.fillRect(0,0,320,180);
  g.fillStyle='#282536';g.fillRect(0,y+3,320,1);
  g.fillStyle='#15131f';g.fillRect(0,y+4,320,67);
 }

 function drawWard(g,t,reduced){
  const x=160,y=109,u=reduced?.5:t;
  const opacity=ease(u/.22)*ease((1-u)/.26);
  const radius=13+6*ease(u/.28),height=29+9*ease(u/.28);
  g.save();
  background(g,y);
  drawCaster(g,x,y);
  const edge=Array.from({length:33},(_,i)=>{
   const a=i*Math.PI/32;
   return [x-radius*Math.cos(a),y-height*Math.sin(a)];
  });
  g.globalAlpha=opacity*.07;
  g.fillStyle='#e1e4eb';
  fill(g,edge);
  g.fillStyle='#c9ced8';
  for(let i=0;i<edge.length-1;i++){
   const shimmer=Math.max(0,Math.cos(i*.25-u*8))**4;
   g.globalAlpha=opacity*(.26+.24*shimmer);
   line(g,edge[i],edge[i+1]);
  }
  g.globalAlpha=opacity*.25;
  pixel(g,x-radius,y,radius*2,1);
  g.restore();
 }

 function draw(g,parsed,t,reduced){
  const {spell,ids}=parsed;
  const size=spell.grand?3:ids.includes('large')?1.8:1;
  const effect=spell.effect==='blast'?'fire':spell.effect==='akki-blast'?'akki':spell.effect;
  const layers=spell.layerEffects??Array.from({length:spell.layers},()=>[effect]);
  const materialLayers=layers.map(list=>{
   const [a,b]=list;
   const fusion=b&&SpellGrammar.getFusedElementFromComponents(a,b);
   return (fusion?[fusion]:list).map(element=>SummonElementReference[element]?element:'neutral');
  });
  const elements=[...new Set(materialLayers.flat())];
  const x=160,y=109,cy=y-19;
  const u=reduced?.5:t;
  const opacity=ease(u/.22)*ease((1-u)/.22);
  const expansion=.76+.24*ease(u/.23);
  g.save();
  background(g,y);
  const auras=elements.map(element=>prepareSummonAuraV2({element,art:body,left:x-11,top:y-36,scale:1,groundX:x,groundY:y,grand:!!spell.grand,timeMs:u*2400,reducedMotion:reduced,intensity:.85*opacity,density:1}));
  const drawAura=layer=>{for(const aura of auras)drawSummonAuraLayerV2(g,aura,layer);};
  const drawShell=(palettes,i,back)=>{
   const pad=i*4,rad=24*size*expansion;
   shell(g,x,cy,rad+pad,rad*1.13+pad,palettes.map(id=>SummonElementReference[id]??neutral),u,opacity*(i?.74:1),back);
  };
  drawAura('ground');
  materialLayers.forEach((palettes,i)=>drawShell(palettes,i,true));
  drawAura('rear');
  drawCaster(g,x,y);
  drawAura('rim');
  drawAura('foreground');
  materialLayers.forEach((palettes,i)=>drawShell(palettes,i,false));
  drawAura('particles');
  g.restore();
 }
 return {draw,drawWard};
})();

