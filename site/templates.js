(function(root){
"use strict";
const T={
 "basic-paper":{name:"Basic"},
 "daily-planner":{name:"Daily"},
 "meeting-notes":{name:"Meeting"}
};
const PAPER="#ffffff",INK="#171717",RULE="#555555";
function normalize(id){return T[id]?id:({"minimal-journal":"basic-paper","pastel-journal":"basic-paper","vintage-paper":"basic-paper","bullet-journal":"basic-paper","dark-notebook":"basic-paper","luxury-ivory":"basic-paper","classic-leather":"basic-paper"}[id]||"basic-paper");}
function get(id){const key=normalize(id);return T[key];}
function node(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;}
function line(cls){return node("span",cls||"template-line");}
function section(title,cls){const wrap=node("section","template-section "+(cls||""));wrap.append(node("div","template-section-title",title));return wrap;}
function checklist(count){const list=node("div","template-checklist");for(let i=0;i<count;i++){const row=node("div","template-check-row");row.append(node("span","template-checkbox"),line());list.append(row);}return list;}
function addHeader(layer,key){
 const header=node("div","template-note-header"),pill=node("span","template-note-pill",key==="daily-planner"?"DAILY":"NOTES"),date=node("span","template-note-date"),label=node("span","template-note-date-label","date"),dateLine=node("span","template-note-date-line",new Date().toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"}));
 date.append(label,dateLine);header.append(pill,date);layer.append(header);
}
function bar(text){return node("div","ref-bar",text);}
function checkRows(n){const w=node("div","ref-checks");for(let i=0;i<n;i++){const r=node("div","ref-check-row");const t=node("span","ref-write");t.contentEditable="true";r.append(node("span","ref-box"),t);w.append(r);}return w;}
function apply(paper,id){
 const key=normalize(id);paper.dataset.template=key;
 paper.style.setProperty("--template-paper",PAPER);paper.style.setProperty("--template-ink",INK);paper.style.setProperty("--template-rule",RULE);
 let layer=paper.querySelector(".template-layer");if(!layer){layer=node("div","template-layer");paper.prepend(layer);}layer.replaceChildren();
 const body=node("div","ref-body");
 const head=node("div","ref-head");
 const pill=node("span","ref-pill",key==="daily-planner"?"DAILY":key==="meeting-notes"?"MEETING":"NOTES");
 const date=node("span","ref-date");date.append(node("span","","date"),node("span","ref-date-line",new Date().toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"})));
 head.append(pill,date);body.append(head);
 if(key==="daily-planner"){
  const cols=node("div","ref-daily-cols");
  const left=node("div","ref-col");left.append(bar("Priorities"),checkRows(3),bar("To Do"),checkRows(8));
  const right=node("div","ref-col ref-schedule");right.append(bar("Schedule"));
  for(let h=7;h<=21;h++){const r=node("div","ref-time-row");const t=node("span","ref-write");t.contentEditable="true";r.append(node("span","ref-time",String(h).padStart(2,"0")+":00"),t);right.append(r);}
  cols.append(left,right);body.append(cols,bar("Notes"));
 }
 if(key==="meeting-notes"){
  const fields=node("div","ref-fields");
  [["Meeting Title:","Time:"],["Attendees:","Location:"]].forEach(pair=>{pair.forEach(label=>{const f=node("div","ref-field");const t=node("span","ref-write");t.contentEditable="true";f.append(node("span","",label),t);fields.append(f);});});
  body.append(fields,bar("Agenda"),checkRows(3),bar("Discussion / Notes"),node("div","ref-discussion-space"));
  const actions=node("div","ref-actions-head");actions.append(bar("Action Items"),bar("Owner"),bar("Due Date"));body.append(actions);
  const rows=node("div","ref-actions");
  for(let i=0;i<4;i++){const r=node("div","ref-action-row");const a=node("span","ref-write");a.contentEditable="true";const o=node("span","ref-write");o.contentEditable="true";const d=node("span","ref-write");d.contentEditable="true";r.append(node("span","ref-box"),a,o,d);rows.append(r);}
  body.append(rows);
 }
 layer.append(body);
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
