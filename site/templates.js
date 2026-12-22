(function(root){
"use strict";
const T={
 "minimal-journal":{name:"Minimal Journal",paper:"#fbfaf6",ink:"#34352f",rule:"#dedbd2",accent:"#8b806e",kind:"lined"},
 "meeting-notes":{name:"Meeting Notes",paper:"#fffefa",ink:"#292b29",rule:"#d8d8d2",accent:"#7d8b83",kind:"lined"},
 "daily-planner":{name:"Daily Planner",paper:"#fffdf8",ink:"#34352f",rule:"#e3ddd0",accent:"#a58b68",kind:"lined"},
 "pastel-journal":{name:"Pastel Journal",paper:"#fff8fb",ink:"#514457",rule:"#e9dce8",accent:"#c58da9",kind:"lined"},
 "vintage-paper":{name:"Vintage Paper",paper:"#f3e8d2",ink:"#51402f",rule:"#d4c1a1",accent:"#a77b4f",kind:"lined"},
 "bullet-journal":{name:"Bullet Journal",paper:"#fffefa",ink:"#34352f",rule:"#d9d9d2",accent:"#8d9b8a",kind:"dotted"},
 "dark-notebook":{name:"Dark Notebook",paper:"#252a31",ink:"#eee9df",rule:"#424b55",accent:"#b4a0ce",kind:"lined"},
 "luxury-ivory":{name:"Luxury Ivory",paper:"#faf5e9",ink:"#4b4030",rule:"#ded2b9",accent:"#b49352",kind:"lined"},
 "classic-leather":{name:"Classic Leather Journal",paper:"#eadcc5",ink:"#443225",rule:"#cdb99a",accent:"#875b3e",kind:"lined"}
};
function get(id){return T[id]||T["minimal-journal"];}
function apply(paper,id){
 if(id==="basic-paper"){paper.dataset.template="basic-paper";["--template-paper","--template-ink","--template-rule","--template-accent"].forEach(k=>paper.style.removeProperty(k));paper.querySelector(".template-layer")?.remove();return;}
 const t=get(id);paper.querySelector(".template-heading")?.remove();paper.querySelector(".template-date")?.remove();paper.dataset.template=id||"minimal-journal";
 paper.style.setProperty("--template-paper",t.paper);paper.style.setProperty("--template-ink",t.ink);
 paper.style.setProperty("--template-rule",t.rule);paper.style.setProperty("--template-accent",t.accent);
 paper.classList.toggle("template-dark",id==="dark-notebook");
 let layer=paper.querySelector(".template-layer");
 if(!layer){layer=document.createElement("div");layer.className="template-layer";paper.prepend(layer);}
 layer.replaceChildren();
 const head=document.createElement("div");head.className="template-note-header";
 const pill=document.createElement("span");pill.className="template-note-pill";pill.textContent="NOTES";
 const dateWrap=document.createElement("span");dateWrap.className="template-note-date";
 const dateLabel=document.createElement("span");dateLabel.textContent="date";
 const dateLine=document.createElement("span");dateLine.className="template-note-date-line";dateLine.textContent=new Date().toLocaleDateString(undefined,{day:"2-digit",month:"short",year:"numeric"});
 dateWrap.append(dateLabel,dateLine);head.append(pill,dateWrap);layer.append(head);
 if(id==="meeting-notes"){
  layer.insertAdjacentHTML("beforeend",'<div class="template-fields"><span>MEETING / TOPIC</span><span>ATTENDEES</span><span>DATE</span></div><div class="template-section-label">AGENDA & DISCUSSION</div><div class="template-footer-label">ACTION ITEMS</div>');
 }else if(id==="daily-planner"){
  layer.insertAdjacentHTML("beforeend",'<div class="template-fields planner-fields"><span>TOP 3 PRIORITIES</span><span>TO DO</span><span>SCHEDULE</span></div><div class="template-section-label">NOTES</div>');
 }else if(id==="bullet-journal"){
  layer.insertAdjacentHTML("beforeend",'<div class="template-fields"><span>FOCUS</span><span>DATE</span></div><div class="template-section-label">TASKS & NOTES</div>');
 }else if(id==="pastel-journal"){
  layer.insertAdjacentHTML("beforeend",'<div class="template-ribbon">a little space for your thoughts</div>');
 }else if(id==="vintage-paper"){
  layer.insertAdjacentHTML("beforeend",'<div class="template-vintage-mark">JOURNAL • PERSONAL NOTES</div>');
 }else if(id==="luxury-ivory"){
  layer.insertAdjacentHTML("beforeend",'<div class="template-luxury-rule"></div><div class="template-vintage-mark">PRIVATE JOURNAL</div>');
 }else if(id==="classic-leather"){
  layer.insertAdjacentHTML("beforeend",'<div class="template-leather-mark">✦  PERSONAL JOURNAL  ✦</div>');
 }
}
function draw(ctx,w,h,id){
 if(id==="basic-paper"){return;}const t=get(id);ctx.save();ctx.fillStyle=t.paper;ctx.fillRect(0,0,w,h);

 if(id==="minimal-journal"){ctx.strokeStyle=t.rule;ctx.lineWidth=1;ctx.strokeRect(18,18,w-36,h-36);ctx.strokeStyle=t.accent;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(w/2-92,42);ctx.lineTo(w/2-12,42);ctx.moveTo(w/2+12,42);ctx.lineTo(w/2+92,42);ctx.stroke();ctx.save();ctx.translate(w/2,42);ctx.rotate(Math.PI/4);ctx.strokeRect(-5,-5,10,10);ctx.restore();ctx.fillStyle=t.accent;ctx.beginPath();ctx.arc(w/2-104,42,2,0,Math.PI*2);ctx.arc(w/2+104,42,2,0,Math.PI*2);ctx.fill();}
 if(id==="meeting-notes"||id==="daily-planner"||id==="bullet-journal"){
  ctx.strokeStyle=t.accent;ctx.lineWidth=1.2;ctx.strokeRect(22,22,w-44,h-44);
  ctx.font="bold 11px Arial";ctx.fillStyle=t.accent;
  if(id==="meeting-notes"){ctx.fillText("MEETING / TOPIC",36,78);ctx.fillText("ATTENDEES",36,112);ctx.fillText("DATE",w-150,78);ctx.fillText("AGENDA & DISCUSSION",36,158);ctx.fillText("ACTION ITEMS",36,h-125);}
  if(id==="daily-planner"){ctx.fillText("TOP 3 PRIORITIES",36,78);ctx.fillText("TO DO",36,132);ctx.fillText("SCHEDULE",w*.53,132);ctx.fillText("NOTES",36,h-145);}
  if(id==="bullet-journal"){ctx.fillText("FOCUS",36,78);ctx.fillText("DATE",w-120,78);ctx.fillText("TASKS & NOTES",36,130);}
 }
 if(id==="pastel-journal"){ctx.fillStyle="#f4dce8";ctx.fillRect(24,24,w-48,12);ctx.fillStyle="#dce9e5";ctx.fillRect(24,42,Math.min(130,w*.28),5);}
 if(id==="vintage-paper"){ctx.strokeStyle="#b99b70";ctx.lineWidth=2;ctx.strokeRect(20,20,w-40,h-40);ctx.strokeStyle="#d4c1a1";ctx.lineWidth=1;ctx.strokeRect(28,28,w-56,h-56);ctx.fillStyle="#b99b70";for(let x=42;x<w-42;x+=18){ctx.beginPath();ctx.arc(x,42,1.1,0,Math.PI*2);ctx.fill();}}
 if(id==="dark-notebook"){ctx.strokeStyle="#59616b";ctx.lineWidth=1;ctx.strokeRect(20,20,w-40,h-40);}
 if(id==="luxury-ivory"){ctx.strokeStyle="#b49352";ctx.lineWidth=1.5;ctx.strokeRect(22,22,w-44,h-44);ctx.strokeRect(29,29,w-58,h-58);ctx.strokeStyle="#b49352";ctx.beginPath();ctx.moveTo(42,48);ctx.lineTo(w-42,48);ctx.moveTo(42,h-48);ctx.lineTo(w-42,h-48);ctx.stroke();ctx.fillStyle="#b49352";ctx.beginPath();ctx.arc(42,48,3,0,Math.PI*2);ctx.arc(w-42,48,3,0,Math.PI*2);ctx.fill();}
 if(id==="classic-leather"){ctx.fillStyle="#d9c4a4";ctx.fillRect(0,0,14,h);ctx.strokeStyle="#a17a56";ctx.lineWidth=3;ctx.strokeRect(18,18,w-36,h-36);ctx.strokeStyle="#c1a47f";ctx.lineWidth=1;ctx.strokeRect(26,26,w-52,h-52);ctx.strokeStyle="#a17a56";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(42,42);ctx.lineTo(42,h-42);ctx.stroke();}
 ctx.strokeStyle=t.rule;ctx.fillStyle=t.rule;ctx.lineWidth=.8;
 for(let y=178;y<h-20;y+=42){for(let x=0;x<w;x+=3){ctx.beginPath();ctx.arc(x,y,.55,0,Math.PI*2);ctx.fill();}}
 ctx.save();ctx.strokeStyle=t.ink;ctx.fillStyle=t.ink;ctx.lineWidth=1.5;
 const hx=w*.07,hy=46,hw=Math.min(230,w*.30),hh=42;
 const radius=id==="meeting-notes"||id==="daily-planner"?7:id==="classic-leather"?7:21;
 ctx.beginPath();ctx.roundRect(hx,hy,hw,hh,radius);ctx.stroke();
 ctx.font="600 18px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("N O T E S",hx+hw/2,hy+hh/2);
 ctx.font="18px Arial";ctx.textAlign="left";ctx.fillText("date",w*.60,hy+hh/2);
 ctx.setLineDash([1,3]);ctx.beginPath();ctx.moveTo(w*.68,hy+hh/2+5);ctx.lineTo(w*.93,hy+hh/2+5);ctx.stroke();ctx.setLineDash([]);
 ctx.restore();ctx.restore();
}
function kindStart(id){return id==="meeting-notes"?190:id==="daily-planner"?190:id==="bullet-journal"?150:id==="vintage-paper"?112: id==="classic-leather"?110: id==="luxury-ivory"?100: id==="pastel-journal"?78:60;}
function contentTop(id){return id==="meeting-notes"||id==="daily-planner"?190:id==="bullet-journal"?150: id==="minimal-journal"||id==="pastel-journal"||id==="vintage-paper"||id==="dark-notebook"||id==="luxury-ivory"||id==="classic-leather"?100:40;}
root.InkPageTemplates={get,apply,draw,contentTop,ids:Object.keys(T)};
if(typeof module==="object"&&module.exports)module.exports=root.InkPageTemplates;
})(typeof window!=="undefined"?window:globalThis);
