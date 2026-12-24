(function(root){
"use strict";
const T={
 "basic-paper":{name:"Basic"},
 "minimal-journal":{name:"Minimal"},
 "daily-planner":{name:"Daily"},
 "meeting-notes":{name:"Meeting"}
};
const PAPER="#ffffff",INK="#171717",RULE="#555555";
function normalize(id){return T[id]?id:({"pastel-journal":"basic-paper","vintage-paper":"basic-paper","bullet-journal":"basic-paper","dark-notebook":"basic-paper","luxury-ivory":"basic-paper","classic-leather":"basic-paper"}[id]||"basic-paper");}
function get(id){const key=normalize(id);return T[key];}
function node(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;}
function line(cls){return node("span",cls||"template-line");}
function section(title,cls){const wrap=node("section","template-section "+(cls||""));wrap.append(node("div","template-section-title",title));return wrap;}
function checklist(count){const list=node("div","template-checklist");for(let i=0;i<count;i++){const row=node("div","template-check-row");row.append(node("span","template-checkbox"),line());list.append(row);}return list;}
function addHeader(layer,key){
 const header=node("div","template-note-header"),pill=node("span","template-note-pill",key==="daily-planner"?"DAILY":key==="meeting-notes"?"MEETING":"NOTES"),date=node("span","template-note-date"),label=node("span","template-note-date-label","date"),dateLine=node("span","template-note-date-line",new Date().toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"}));
 date.append(label,dateLine);header.append(pill,date);layer.append(header);
}
function apply(paper,id){
 const key=normalize(id);paper.dataset.template=key;
 paper.style.setProperty("--template-paper",PAPER);paper.style.setProperty("--template-ink",INK);paper.style.setProperty("--template-rule",RULE);
 let layer=paper.querySelector(".template-layer");if(!layer){layer=node("div","template-layer");paper.prepend(layer);}layer.replaceChildren();
 if(key==="daily-planner"){
  const body=node("div","template-content template-daily"),columns=node("div","template-daily-columns"),left=node("div","template-daily-left"),right=node("div","template-daily-right");
  const priorities=section("Priorities");priorities.append(checklist(3));
  const todo=section("To Do","template-todo");todo.append(checklist(4));left.append(priorities,todo);
  const schedule=section("Schedule");const times=node("div","template-schedule");
  for(let hour=7;hour<=21;hour++){const row=node("div","template-schedule-row");row.append(node("span","template-time",String(hour).padStart(2,"0")+":00"),line());times.append(row);}schedule.append(times);right.append(schedule);
  columns.append(left,right);body.append(columns);const notes=section("Notes","template-daily-notes");notes.append(node("div","template-writing-lines"));body.append(notes);layer.append(body);
 }
 if(key==="meeting-notes"){
  const body=node("div","template-content template-meeting");
  const meta=node("div","template-meeting-meta");
  [["Meeting Title","Attendees"],["Time","Location"]].forEach((group,index)=>{const col=node("div","template-meta-column");group.forEach(label=>{const row=node("div","template-meta-row");row.append(node("span","template-meta-label",label+":"),line());col.append(row);});meta.append(col);});
  body.append(meta);
  const agenda=section("Agenda");agenda.append(checklist(3));body.append(agenda);
  const notes=section("Discussion / Notes","template-meeting-notes");notes.append(node("div","template-writing-lines"));body.append(notes);
  const actions=section("Action Items","template-action-section"),table=node("div","template-action-table");
  const headers=node("div","template-action-head");["Action Items","Owner","Due Date"].forEach(x=>headers.append(node("span","",x)));table.append(headers);
  for(let i=0;i<4;i++){const row=node("div","template-action-row");row.append(node("span","template-action-task",i===0?node("span","template-checkbox"):node("span","template-checkbox")),line(),line(),line());table.append(row);}actions.append(table);body.append(actions);layer.append(body);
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
 if(key==="daily-planner"||key==="meeting-notes"){
   ctx.font="600 14px Arial,sans-serif";ctx.fillStyle=inkColor;ctx.fillText(key==="daily-planner"?"Priorities":"Agenda",left,190);
 }
 ctx.restore();
}
function contentTop(){return 160;}
root.InkPageTemplates={get,apply,draw,contentTop,normalize,ids:Object.keys(T)};
if(typeof module==="object"&&module.exports)module.exports=root.InkPageTemplates;
})(typeof window!=="undefined"?window:globalThis);
