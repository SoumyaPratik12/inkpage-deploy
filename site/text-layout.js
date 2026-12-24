(function(root,factory){
  const api=factory();
  if(typeof module==="object"&&module.exports)module.exports=api;
  if(root)root.InkPageTextLayout=api;
})(typeof window!=="undefined"?window:globalThis,function(){
  "use strict";
  // Every paper style shares the same 42px baseline grid. This keeps text
  // in exactly the same position when a page changes from plain to ruled.
  const GUIDE={plain:{step:42,origin:167},lined:{step:42,origin:167},dotted:{step:42,origin:167},grid:{step:42,origin:167},template:{step:42,origin:167}};
  function metrics(paper,size){
    const guide=GUIDE[paper]||GUIDE.plain;
    const fontSize=Math.max(12,Math.min(48,Number(size)||30));
    return {step:guide.step,origin:guide.origin,lineHeight:guide.step,baselineOffset:(guide.step-fontSize)/2+fontSize*.8,fontSize};
  }
  function place(paper,x,y,size){
    const m=metrics(paper,size);
    const baseline=m.origin+Math.round((y+m.baselineOffset-m.origin)/m.step)*m.step;
    return {x:Math.max(18,x),y:Math.max(m.origin,baseline-m.baselineOffset),lineHeight:m.lineHeight,baseline};
  }
  function baselineAt(paper,y,size){return place(paper,18,y,size).baseline;}
  return {metrics,place,baselineAt};
});
