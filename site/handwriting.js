(() => {
  "use strict";
  const MODEL_ID="Xenova/trocr-small-handwritten";
  const TRANSFORMERS_URL="https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2";
  let recognizerPromise=null;
  let transformersPromise=null;
  async function loadRecognizer(onProgress){
    if(recognizerPromise)return recognizerPromise;
    recognizerPromise=(async()=>{
      onProgress?.("Loading handwriting engine…");
      transformersPromise=transformersPromise||import(TRANSFORMERS_URL);
      const {pipeline,env}=await transformersPromise;
      env.allowLocalModels=false;
      env.useBrowserCache=true;
      return pipeline("image-to-text",MODEL_ID,{
        device:"wasm",
        dtype:"q8",
        progress_callback:event=>{
          if(event?.status==="progress"&&event.total){
            const pct=Math.round(event.loaded/event.total*100);
            onProgress?.("Downloading handwriting model "+pct+"%");
          }else if(event?.status==="done"){
            onProgress?.("Preparing handwriting model…");
          }
        }
      });
    })().catch(error=>{recognizerPromise=null;throw error;});
    return recognizerPromise;
  }
  function getLines(strokes){
    const valid=strokes.filter(s=>!s.erase&&s.points?.length);
    const items=valid.map(stroke=>{
      const xs=stroke.points.map(p=>p.x),ys=stroke.points.map(p=>p.y);
      const top=Math.min(...ys),bottom=Math.max(...ys);
      return {stroke,top,bottom,center:(top+bottom)/2,left:Math.min(...xs),right:Math.max(...xs)};
    }).sort((a,b)=>a.center-b.center);
    const lines=[];
    for(const item of items){
      let line=lines.find(candidate=>Math.abs(candidate.center-item.center)<=24||(
        item.top<=candidate.bottom+9&&item.bottom>=candidate.top-9
      ));
      if(!line){line={items:[],top:item.top,bottom:item.bottom,left:item.left,right:item.right,center:item.center};lines.push(line);}
      line.items.push(item);line.top=Math.min(line.top,item.top);line.bottom=Math.max(line.bottom,item.bottom);
      line.left=Math.min(line.left,item.left);line.right=Math.max(line.right,item.right);
      line.center=line.items.reduce((sum,x)=>sum+x.center,0)/line.items.length;
    }
    return lines.sort((a,b)=>a.top-b.top);
  }
  function lineImage(line){
    const pad=24,w=Math.max(80,Math.ceil(line.right-line.left+pad*2)),h=Math.max(64,Math.ceil(line.bottom-line.top+pad*2));
    const canvas=document.createElement("canvas");canvas.width=Math.min(w,2400);canvas.height=Math.min(h,500);
    const c=canvas.getContext("2d");c.fillStyle="#fff";c.fillRect(0,0,canvas.width,canvas.height);
    c.strokeStyle="#111";c.lineCap="round";c.lineJoin="round";
    for(const {stroke} of line.items){
      c.lineWidth=Math.max(2,stroke.size||3);c.beginPath();
      stroke.points.forEach((p,i)=>i?c.lineTo(p.x-line.left+pad,p.y-line.top+pad):c.moveTo(p.x-line.left+pad,p.y-line.top+pad));
      if(stroke.points.length===1)c.lineTo(stroke.points[0].x-line.left+pad+.1,stroke.points[0].y-line.top+pad+.1);
      c.stroke();
    }
    return canvas;
  }
  async function recognize(strokes,onProgress){
    const lines=getLines(strokes);
    if(!lines.length)throw new Error("Write something on the page before recognising handwriting.");
    const model=await loadRecognizer(onProgress);
    const results=[];
    for(let i=0;i<lines.length;i++){
      onProgress?.("Recognising line "+(i+1)+" of "+lines.length+"…");
      const image=lineImage(lines[i]);
      const output=await model(image.toDataURL("image/png"));
      const text=(output?.[0]?.generated_text||"").trim();
      if(text)results.push(text);
    }
    return results.join("\n").trim();
  }
  window.InkPageHandwriting={recognize};
})();
