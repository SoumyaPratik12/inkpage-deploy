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
 let layer=paper.querySelector(".template-layer");if(!layer){layer=node("div","template-layer");paper.prepend(layer);}layer.replaceChildren();addHeader(layer,key);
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
 const key=normalize(id);const paperColor=dark?"#202833":PAPER,inkColor=dark?"#f8fafc":INK,ruleColor=dark?"#64748b":RULE;
 ctx.save();ctx.fillStyle=paperColor;ctx.fillRect(0,0,w,h);
 const left=w*.07,right=w*.93,top=160;ctx.fillStyle=ruleColor;ctx.strokeStyle=ruleColor;
 if(paperStyle==="lined"){for(let y=top;y<h-h*.065;y+=40){ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke();}}
 else if(paperStyle==="dotted"){for(let y=top;y<h-h*.065;y+=20)for(let x=left;x<=right;x+=20){ctx.beginPath();ctx.arc(x,y,.75,0,Math.PI*2);ctx.fill();}}
 else if(paperStyle==="grid"){for(let y=top;y<h-h*.065;y+=24){ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke();}for(let x=left;x<=right;x+=24){ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x,h-h*.065);ctx.stroke();}}
 const hx=w*.07,hy=71,hw=w*.322,hh=36;ctx.strokeStyle=inkColor;ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(hx,hy,hw,hh,18);ctx.stroke();
 ctx.fillStyle=inkColor;ctx.font="500 24px Arial,sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(key==="daily-planner"?"D A I L Y":key==="meeting-notes"?"M E E T I N G":"N O T E S",hx+hw/2,hy+hh/2+1);
 ctx.font="22px Arial,sans-serif";ctx.textAlign="left";ctx.fillText("date",w*.615,hy+hh/2);ctx.setLineDash([1,2]);ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(w*.685,hy+hh/2+8);ctx.lineTo(w*.93,hy+hh/2+8);ctx.stroke();ctx.setLineDash([]);
 if(key==="daily-planner"||key==="meeting-notes"){
  const sx=w*.07,ex=w*.93,contentW=ex-sx,scale=w/720;
  function label(x,y,width,text){ctx.fillStyle=dark?"#303b49":"#eeeae3";ctx.beginPath();ctx.roundRect(x,y,width,25*scale,7*scale);ctx.fill();ctx.fillStyle=inkColor;ctx.font=(14*scale)+"px Arial";ctx.textAlign="left";ctx.fillText(text,x+9*scale,y+17*scale);}
  function checks(x,y,width,n,gap){ctx.strokeStyle=INK;ctx.lineWidth=1;for(let i=0;i<n;i++){ctx.beginPath();ctx.roundRect(x,y+i*gap,11*scale,11*scale,2*scale);ctx.stroke();ctx.setLineDash([1,2]);ctx.beginPath();ctx.moveTo(x+20*scale,y+9*scale+i*gap);ctx.lineTo(x+width,y+9*scale+i*gap);ctx.stroke();ctx.setLineDash([]);}}
  if(key==="daily-planner"){
   const gap=22*scale,mid=sx+contentW*.49;label(sx,181*scale,contentW*.45,"Priorities");checks(sx+5*scale,216*scale,mid-sx-12*scale,3,gap);label(sx,300*scale,contentW*.45,"To Do");checks(sx+5*scale,335*scale,mid-sx-12*scale,4,gap);
   ctx.strokeStyle=dark?"#64748b":"#b8b0a4";ctx.beginPath();ctx.moveTo(mid,181*scale);ctx.lineTo(mid,640*scale);ctx.stroke();label(mid+10*scale,181*scale,ex-mid-10*scale,"Schedule");
   for(let hr=7;hr<=21;hr++){const y=(216+(hr-7)*25)*scale;ctx.fillStyle=INK;ctx.font=(12*scale)+"px Arial";ctx.textAlign="left";ctx.fillText(String(hr).padStart(2,"0")+":00",mid+12*scale,y+8*scale);ctx.setLineDash([1,2]);ctx.beginPath();ctx.moveTo(mid+58*scale,y+9*scale);ctx.lineTo(ex-5*scale,y+9*scale);ctx.stroke();ctx.setLineDash([]);}
   label(sx,650*scale,contentW,"Notes");ctx.setLineDash([1,2]);for(let y=690*scale;y<h-h*.065;y+=42*scale){ctx.beginPath();ctx.moveTo(sx,y);ctx.lineTo(ex,y);ctx.stroke();}ctx.setLineDash([]);
  }else{
   const y=181*scale;ctx.strokeStyle="#c9c2b8";ctx.beginPath();ctx.roundRect(sx,y,contentW,60*scale,8*scale);ctx.stroke();ctx.beginPath();ctx.moveTo(sx+contentW*.62,y);ctx.lineTo(sx+contentW*.62,y+60*scale);ctx.stroke();
   [["Meeting Title","Attendees"],["Time","Location"]].forEach((group,col)=>group.forEach((v,row)=>{const x=sx+col*contentW*.62+(col?8:8)*scale,yy=y+(row?39:18)*scale;ctx.fillStyle=INK;ctx.font=(11*scale)+"px Arial";ctx.textAlign="left";ctx.fillText(v+":",x,yy);ctx.setLineDash([1,2]);ctx.beginPath();ctx.moveTo(x+75*scale,yy+2*scale);ctx.lineTo(col?ex-8*scale:sx+contentW*.6,yy+2*scale);ctx.stroke();ctx.setLineDash([]);}));
   label(sx,260*scale,contentW,"Agenda");checks(sx+6*scale,296*scale,contentW-8*scale,3,24*scale);
   label(sx,390*scale,contentW,"Discussion / Notes");ctx.setLineDash([1,2]);for(let y=430*scale;y<570*scale;y+=32*scale){ctx.beginPath();ctx.moveTo(sx,y);ctx.lineTo(ex,y);ctx.stroke();}ctx.setLineDash([]);
   label(sx,590*scale,contentW,"Action Items");ctx.fillStyle=INK;ctx.font=(11*scale)+"px Arial";ctx.fillText("Action",sx+8*scale,630*scale);ctx.fillText("Owner",sx+contentW*.67,630*scale);ctx.fillText("Due Date",sx+contentW*.84,630*scale);
   ctx.setLineDash([1,2]);for(let y=650*scale;y<790*scale;y+=30*scale){ctx.beginPath();ctx.moveTo(sx,y);ctx.lineTo(ex,y);ctx.stroke();}ctx.setLineDash([]);
  }
 }
 ctx.restore();
}
function contentTop(){return 160;}
root.InkPageTemplates={get,apply,draw,contentTop,normalize,ids:Object.keys(T)};
if(typeof module==="object"&&module.exports)module.exports=root.InkPageTemplates;
})(typeof window!=="undefined"?window:globalThis);
