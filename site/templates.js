(function(root){
"use strict";
const T={
 "basic-paper":{name:"Classic Ruled"},
 "minimal-journal":{name:"Minimal Dotted"},
 "daily-planner":{name:"Daily Planner"}
};
const PAPER="#ffffff",INK="#171717",RULE="#555555";
function normalize(id){return T[id]?id:({"meeting-notes":"basic-paper","pastel-journal":"basic-paper","vintage-paper":"basic-paper","bullet-journal":"basic-paper","dark-notebook":"basic-paper","luxury-ivory":"basic-paper","classic-leather":"basic-paper"}[id]||"basic-paper");}
function get(id){const key=normalize(id);return T[key];}
function node(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;}
function line(cls){return node("span",cls||"template-line");}
function section(title,cls){const wrap=node("section","template-section "+(cls||""));wrap.append(node("div","template-section-title",title));return wrap;}
function checklist(count){const list=node("div","template-checklist");for(let i=0;i<count;i++){const row=node("div","template-check-row");row.append(node("span","template-checkbox"),line());list.append(row);}return list;}
function addHeader(layer,key){
 const header=node("div","template-note-header"),pill=node("span","template-note-pill",key==="daily-planner"?"DAILY":"NOTES"),date=node("span","template-note-date"),label=node("span","template-note-date-label","date"),dateLine=node("span","template-note-date-line",new Date().toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"}));
 date.append(label,dateLine);header.append(pill,date);layer.append(header);
}
function apply(paper,id){
 const key=normalize(id);paper.dataset.template=key;
 paper.style.setProperty("--template-paper",PAPER);paper.style.setProperty("--template-ink",INK);paper.style.setProperty("--template-rule",RULE);
 let layer=paper.querySelector(".template-layer");if(!layer){layer=node("div","template-layer");paper.prepend(layer);}layer.replaceChildren();
 if(key==="daily-planner"){
  const body=node("div","daily-overlay");
  const focus=node("div","daily-focus");const focusText=node("span","daily-focus-text","Write today's main focus…");focusText.contentEditable="true";focus.append(node("span","daily-focus-label","TODAY'S FOCUS"),focusText);
  const tasks=node("div","daily-tasks");
  for(let i=0;i<3;i++){const row=node("div","daily-task");const taskText=node("span","daily-task-text","Add a task…");taskText.contentEditable="true";row.append(node("span","daily-box"),taskText);tasks.append(row);}
  body.append(focus,tasks);layer.append(body);
 }
 return layer;
}
function draw(ctx,w,h,id,paperStyle="dotted",dark=false){
 const key=normalize(id),paperColor=dark?"#202833":"#ffffff",inkColor=dark?"#f8fafc":"#252720";
 const ruleColor=dark?"#778496":"#b7b2a8";
 ctx.save();ctx.fillStyle=paperColor;ctx.fillRect(0,0,w,h);
 const left=w*.07,right=w*.93,top=160,bottom=h-h*.065;
 ctx.strokeStyle=ruleColor;ctx.fillStyle=ruleColor;ctx.lineWidth=1;
 if(paperStyle==="lined"){
   for(let y=top;y<bottom;y+=42){ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke();}
 }else if(paperStyle==="dotted"){
   for(let y=top+21;y<bottom;y+=42)for(let x=left+21;x<right;x+=42){ctx.beginPath();ctx.arc(x,y,1.15,0,Math.PI*2);ctx.fill();}
 }else if(paperStyle==="grid"){
   for(let y=top;y<bottom;y+=42){ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke();}
   for(let x=left;x<right;x+=42){ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x,bottom);ctx.stroke();}
 }
 ctx.fillStyle=inkColor;ctx.font="600 25px Georgia,serif";ctx.textAlign="left";ctx.textBaseline="alphabetic";ctx.fillText("Notes",left,108);
 if(key==="daily-planner"){
   ctx.font="600 14px Arial,sans-serif";ctx.fillStyle=inkColor;ctx.fillText("Today's Focus",left,190);
 }
 ctx.restore();
}
function contentTop(){return 160;}
root.InkPageTemplates={get,apply,draw,contentTop,normalize,ids:Object.keys(T)};
if(typeof module==="object"&&module.exports)module.exports=root.InkPageTemplates;
})(typeof window!=="undefined"?window:globalThis);
