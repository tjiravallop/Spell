const ComposerShapes = (() => {
  function polygon(points) {
    const p=new Path2D();
    points.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));
    p.closePath();
    return p;
  }
  function shot() {
    const p=new Path2D();p.ellipse(-5,0,12,9,0,0,Math.PI*2);return p;
  }
  function chakram() {
    const p=new Path2D();p.arc(0,0,16,0,Math.PI*2);p.arc(0,0,8,0,Math.PI*2,true);
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2;
      p.addPath(polygon([[10,-7],[20,-5],[15,6]]),new DOMMatrix().rotate(a*180/Math.PI));
    }
    return p;
  }
  const forms = {
    shot:{body:shot, follow:0, arc:16, turn:0, tail:24},
    spear:{body:()=>polygon([[0,0],[-17,-8],[-22,-3],[-48,-2],[-48,2],[-22,3],[-17,8]]),follow:0,arc:4,turn:0,tail:31},
    axe:{body:()=>polygon([[-2,22],[-2,-7],[-12,-14],[-20,-16],[-23,-6],[-20,5],[-12,7],[-5,0],[2,0],[2,22]]),follow:0,arc:8,turn:Math.PI*2.5,tail:17},
    chakram:{body:chakram,follow:0,arc:5,turn:Math.PI*3,tail:16},
    beam:{body:()=>polygon([[-25,-4],[-17,-7],[24,-4],[24,4],[-17,7],[-25,4]]),follow:0,arc:0,turn:0,tail:0},
    wave:{body:()=>polygon([[-22,12],[-14,7],[-12,-7],[-4,-15],[10,-16],[16,-8],[8,-11],[1,-8],[0,-3],[7,7],[19,12]]),follow:0,arc:0,turn:0,tail:12},
    storm:{body:()=>polygon([[-18,-12],[-3,-17],[13,-10],[16,0],[8,11],[-7,13],[-16,4],[-10,-3],[-4,4],[6,3],[9,-4],[2,-8],[-8,-7]]),follow:.24,arc:11,turn:Math.PI*2,tail:15},
  };
  function contacts(shape,scene){
    if(shape==='beam')return [{...scene.main,ward:false}];
    return scene.list;
  }
  function motion(shape,scene,time){
    const form=forms[shape],targets=contacts(shape,scene);
    const last=targets.at(-1);
    const release=.22,hit=.65,caster={x:76,y:120};
    const destination={x:scene.contact(last),y:last.y};
    const clamp=n=>Math.max(0,Math.min(1,n));
    const u=clamp((time-release)/(hit-release));
    const pivot=[
      caster.x+(destination.x-caster.x)*u,
      caster.y+(destination.y-caster.y)*u-Math.sin(u*Math.PI)*form.arc,
    ];
    function contactAt(target){
      if(shape==='spear'||shape==='wave'){
        return release+(hit-release)*clamp((scene.contact(target)-caster.x)/(destination.x-caster.x||1));
      }
      return hit+(target===scene.main?0:form.follow*.35);
    }
    return {form,targets,release,hit,caster,destination,u,pivot,contactAt};
  }
  return {forms,contacts,motion};
})();
