(function(root,factory){
  const api=factory();
  if(typeof module==="object"&&module.exports)module.exports=api;
  if(root)root.InkPageTextLayout=api;
})(typeof window!=="undefined"?window:globalThis,function(){
  "use strict";
  const GUIDE={plain:{step:0,origin:0},lined:{step:40,origin:40},dotted:{step:20,origin:10},grid:{step:24,origin:24},template:{step:42,origin:160}};
  function metrics(paper,size){
    const guide=GUIDE[paper]||GUIDE.plain;
    return {step:guide.step,origin:guide.origin,lineHeight:guide.step||size*1.5,baselineOffset:guide.step?(guide.step-size)/2+size*.8+6:size*.8+6};
  }
  function place(paper,x,y,size){
    const m=metrics(paper,size);
    if(!m.step)return {x:Math.max(18,x),y:Math.max(12,y),lineHeight:m.lineHeight,baseline:y+m.baselineOffset};
    const baseline=m.origin+Math.round((y+m.baselineOffset-m.origin)/m.step)*m.step;
    return {x:Math.max(18,x),y:Math.max(8,baseline-m.baselineOffset),lineHeight:m.lineHeight,baseline};
  }
  function baselineAt(paper,y,size){return place(paper,18,y,size).baseline;}
  return {metrics,place,baselineAt};
});
