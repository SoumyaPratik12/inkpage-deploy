(function(root){
"use strict";
const T={
 "minimal-journal":{name:"Minimal Journal"},
 "meeting-notes":{name:"Meeting Notes"},
 "daily-planner":{name:"Daily Planner"},
 "pastel-journal":{name:"Pastel Journal"},
 "vintage-paper":{name:"Vintage Paper"},
 "bullet-journal":{name:"Bullet Journal"},
 "dark-notebook":{name:"Dark Notebook"},
 "luxury-ivory":{name:"Luxury Ivory"},
 "classic-leather":{name:"Classic Leather Journal"}
};
const PAPER="#ffffff",INK="#171717",RULE="#555555";
function get(id){return T[id]||T["minimal-journal"];}
function apply(paper,id){
 const key=id&&T[id]?id:"basic-paper";
 paper.dataset.template=key;
 paper.style.setProperty("--template-paper",PAPER);
 paper.style.setProperty("--template-ink",INK);
 paper.style.setProperty("--template-rule",RULE);
 paper.style.setProperty("--template-accent",INK);
 paper.classList.remove("template-dark");
 let layer=paper.querySelector(".template-layer");
 if(!layer){layer=document.createElement("div");layer.className="template-layer";paper.prepend(layer);}
 layer.replaceChildren();
 const header=document.createElement("div");header.className="template-note-header";
 const pill=document.createElement("span");pill.className="template-note-pill";pill.textContent="NOTES";
 const date=document.createElement("span");date.className="template-note-date";
 const label=document.createElement("span");label.className="template-note-date-label";label.textContent="date";
 const line=document.createElement("span");line.className="template-note-date-line";line.textContent=new Date().toLocaleDateString(undefined,{day:"2-digit",month:"short",year:"numeric"});
 date.append(label,line);header.append(pill,date);layer.append(header);
 return layer;
}
function draw(ctx,w,h,id){
 ctx.save();
 ctx.fillStyle=PAPER;ctx.fillRect(0,0,w,h);
 const left=w*.07,right=w*.93,top=h*.100625;
 ctx.fillStyle=RULE;
 for(let y=top;y<h-h*.065;y+=42){
   for(let x=left;x<=right;x+=3){ctx.beginPath();ctx.arc(x,y,.48,0,Math.PI*2);ctx.fill();}
 }
 const hx=w*.07,hy=h*.044375,hw=w*.322,hh=36,r=18;
 ctx.strokeStyle=INK;ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(hx,hy,hw,hh,r);ctx.stroke();
 ctx.fillStyle=INK;ctx.font="500 24px Arial,sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("N O T E S",hx+hw/2,hy+hh/2+1);
 ctx.font="22px Arial,sans-serif";ctx.textAlign="left";ctx.fillText("date",w*.615,hy+hh/2);
 ctx.setLineDash([1,2]);ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(w*.685,hy+hh/2+8);ctx.lineTo(w*.93,hy+hh/2+8);ctx.stroke();ctx.setLineDash([]);
 ctx.restore();
}
function contentTop(){return 160;}
root.InkPageTemplates={get,apply,draw,contentTop,ids:Object.keys(T)};
if(typeof module==="object"&&module.exports)module.exports=root.InkPageTemplates;
})(typeof window!=="undefined"?window:globalThis);
