/* Inherited double-axe form; earth has no Exact Reference. */
const EarthAxe = (() => {
  const material={
    dark:'#39291f',ink:'#59402c',mid:'#99653d',hot:'#d09655',
    rim:'#f5cf91',detail:'#c19259',core:'#ffe2aa',dust:'#a77b54',
  };
  const geometry={
    kind:'earth',handle:35,landing:.52,
    blade:'M3 -8 L9 -9 15 -13 20 -21 26 -16 25 -13 30 -7 28 -3 31 1 28 7 23 9 22 13 13 18 16 9 13 5 8 3 3 6Z',
    face:'M4 -6 L11 -7 17 -13 21 -16 25 -9 23 -3 26 2 21 7 17 10 18 4 11 1 4 3Z',
    edge:'M20 -21 L26 -16 25 -13 30 -7 28 -3 31 1 28 7 23 9 22 13 13 18 19 11 20 7 26 3 25 -2 26 -6 23 -11 23 -14Z',
    trim:'M20 -20 L25 -16 24 -13 29 -7 27 -3 30 1 27 6 23 8 21 12 15 16',
    details:[[[7,-5],[12,-3],[15,-7],[15,-11]],[[15,-7],[20,-6],[22,-9]],[[11,2],[16,0],[20,2],[22,6]]],
    pommel:[[-3,28],[3,28],[4,33],[0,36],[-4,33]],
  };
  const ground=146,release=.22,contact=.65;
  const clamp=t=>Math.max(0,Math.min(1,t));
  const smooth=t=>{const x=clamp(t);return x*x*(3-2*x);};
  const rocks=[
    [-24,12,5,-8],[-17,24,7,-8],[-9,31,7,-8],[1,43,9,3],[13,31,7,10],[23,19,6,10],[31,10,4,7],
  ];
  function poly(g,color,points){
    g.fillStyle=color;g.beginPath();
    for(const [x,y] of points)g.lineTo(x,y);
    g.closePath();g.fill();
  }
  function stroke(g,color,points,width=1){
    g.strokeStyle=color;g.lineWidth=width;g.beginPath();
    for(const [x,y] of points)g.lineTo(x,y);
    g.stroke();
  }
  function heave(g,x,u,scale,settings){
    if(u<0||u>=1)return;
    const growth=smooth(u/.22),fade=1-smooth((u-.45)/.55);
    const s=Math.min(scale*(settings.impact??1),2.5,Math.max(1,Math.min(x-2,318-x))/44);
    g.save();
    g.globalAlpha*=settings.alpha??1;
    g.translate(x,ground);g.scale(s,s);
    const dust=smooth((u-.12)/.3)*(1-smooth((u-.5)/.5));
    if(dust>0){
      g.save();g.globalAlpha*=dust*.33;g.fillStyle=material.dust;
      for(let i=0;i<7;i++){
        const dx=(i-3)*(7+3*u),dy=-3-(i%3)*4;
        g.beginPath();g.ellipse(dx,dy,7+u*5,3+u*5,0,0,2*Math.PI);g.fill();
      }
      g.restore();
    }
    g.globalAlpha*=fade;
    const r=growth*36;
    poly(g,material.dark,[[-r,2],[-r*.66,-3],[-r*.31,-1],[0,-7],[r*.32,-3],[r*.64,-4],[r,2],[r*.46,4],[-r*.58,4]]);
    for(const [base,height,width,lean] of rocks){
      const dx=base*growth,h=height*growth*(1-.72*smooth((u-.36)/.53)),w=width*growth;
      const peak=[dx+lean*growth,-h];
      poly(g,material.ink,[[dx-w,1],[dx-w,-h*.38],peak,[dx+w,-h*.4],[dx+w,0]]);
      poly(g,material.mid,[[dx-w,-h*.38],peak,[dx+.08*w,-h*.4],[dx+.4*w,1],[dx-w,0]]);
      poly(g,material.hot,[peak,[dx+w,-h*.4],[dx+.4*w,1],[dx+.08*w,-h*.4]]);
      stroke(g,material.rim,[peak,[dx+.08*w,-h*.4],[dx-.15*w,-h*.15]],.8);
    }
    const flash=growth*(1-smooth(u/.33));
    g.save();g.globalAlpha*=flash;
    poly(g,material.core,[[-13,1],[-4,-3],[1,-11],[4,-3],[15,2],[0,3]]);
    g.restore();
    const particleCount=Math.min(12,Math.round((settings.particles??18)*.67));
    for(let i=0;i<particleCount;i++){
      const t=clamp((u-.06)*1.25);
      if(t<=0||t>=1)continue;
      const px=(i%2?1:-1)*(12+i*2)*smooth(t*1.4);
      const py=-(13+(i*11)%30)*4*t*(1-t);
      const w=1+i%3*.45;
      poly(g,material.dark,[[px-w,py+1],[px-1,py-2*w],[px+w,py-1],[px+2*w,py+1],[px,py+2*w]]);
      poly(g,material.hot,[[px-w,py+1],[px-1,py-2*w],[px+w,py-1]]);
    }
    g.restore();
  }
  function draw(g,options,time){
    const scene=VFX.scene(options),target=scene.main;
    const x=scene.contact(target),start={x:76,y:120};
    const scale=VFXComposer.powerScale(options.power)*options.settings.size;
    const settings=options.settings,p={scene,start,scale,settings,geometry,material};
    let phase,pivot;
    g.save();
    try{
      if(!options.reduced&&time<release){
        phase='Casting';pivot=[start.x,ground];
        ReferenceAxe.casting(g,{...p,u:time/release});
      }else if(!options.reduced&&time<contact){
        const u=(time-release)/(contact-release);
        phase='Travel';pivot=[Math.round(start.x+(x-start.x)*u),target.y];
        ReferenceAxe.projectile(g,{...p,u});
      }else{
        const u=options.reduced?.29:(time-contact)/((1-contact)*(settings.impactDuration??1));
        phase=options.reduced?'Impact / reduced':target.ward?'Ward':'Ground impact / dissipation';
        pivot=[x,target.ward?target.y:ground];
        if(target.ward)ReferenceAxe.impact(g,{...p,x,y:target.y,u:u*(settings.impactDuration??1),targets:[target]});
        else {
          if(u<.49){
            const strikeY=target.y+(ground-16*scale-target.y)*smooth(u/.16);
            const impactScene={main:{...target,y:strikeY},contact:()=>x};
            g.save();
            g.globalAlpha*=1-smooth((u-.23)/.26);
            ReferenceAxe.projectile(g,{...p,scene:impactScene,u:1,settings:{...settings,trail:0}});
            g.restore();
          }
          heave(g,x,u,scale,settings);
        }
      }
    }finally{g.restore();}
    return {phase,pivot,contact,front:null,targets:[target.slot+1]};
  }
  return {draw,heave};
})();
