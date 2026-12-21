(() => {
  const STORAGE_KEY = "inkpage.slc.pages.v1";
  const THEME_KEY = "inkpage.slc.theme.v1";
  const paper = document.getElementById("paper");
  const canvas = document.getElementById("ink-canvas");
  const ctx = canvas.getContext("2d");
  const textLayer = document.getElementById("text-layer");
  const pageList = document.getElementById("page-list");
  const status = document.getElementById("save-status");
  const titleHeading = document.getElementById("page-heading");
  const dialog = document.getElementById("page-dialog");
  const titleInput = document.getElementById("page-title-input");
  let pages = loadPages();
  let activeId = pages[0]?.id || null;
  let tool = "pen", drawing = false, currentStroke = null;
  let penSize = 3, eraserSize = 20;
  let undoStack = [], redoStack = [], saveTimer = null;

  function id(){ return "p_" + Date.now().toString(36) + Math.random().toString(36).slice(2,7); }
  function loadPages(){ try { const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); return Array.isArray(value) ? value : []; } catch { return []; } }
  function activePage(){ return pages.find(p => p.id === activeId) || null; }
  function blankPage(title){ return {id:id(),title:title || "Untitled page",paper:"lined",strokes:[],texts:[],updatedAt:Date.now()}; }
  function persist(){ try { localStorage.setItem(STORAGE_KEY, JSON.stringify(pages)); status.textContent = "All changes saved"; } catch { status.textContent = "Storage full — export your page"; } }
  function scheduleSave(){ status.textContent = "Saving…"; clearTimeout(saveTimer); saveTimer = setTimeout(() => { const p=activePage(); if(p) p.updatedAt=Date.now(); persist(); renderList(); }, 450); }
  function snapshot(){ const p=activePage(); if(!p)return; undoStack.push(JSON.stringify({strokes:p.strokes,texts:p.texts,paper:p.paper})); if(undoStack.length>60)undoStack.shift(); redoStack=[]; updateHistoryButtons(); }
  function updateHistoryButtons(){ document.getElementById("undo").disabled=!undoStack.length; document.getElementById("redo").disabled=!redoStack.length; }
  function renderList(){ pageList.innerHTML=""; pages.slice().sort((a,b)=>b.updatedAt-a.updatedAt).forEach(p=>{const b=document.createElement("button");b.className="page-item"+(p.id===activeId?" active":"");const strong=document.createElement("strong");strong.textContent=p.title;const small=document.createElement("small");small.textContent=new Date(p.updatedAt).toLocaleDateString();b.append(strong,small);b.addEventListener("click",()=>openPage(p.id));pageList.append(b);}); }
  function openPage(nextId){activeId=nextId;undoStack=[];redoStack=[];renderList();renderPage();updateHistoryButtons();}
  function renderPage(){const p=activePage();if(!p){titleHeading.textContent="A fresh page.";ctx.clearRect(0,0,canvas.width,canvas.height);textLayer.innerHTML="";return;}titleHeading.textContent=p.title;paper.className="paper "+p.paper;document.getElementById("paper-style").value=p.paper;resizeCanvas();renderTexts();updateHistoryButtons();}
  function resizeCanvas(){const rect=paper.getBoundingClientRect();const ratio=window.devicePixelRatio||1;const old=activePage();canvas.width=Math.round(rect.width*ratio);canvas.height=Math.round(rect.height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);if(old)drawAll();}
  function drawStroke(stroke){if(!stroke.points.length)return;ctx.save();ctx.lineCap="round";ctx.lineJoin="round";ctx.strokeStyle=stroke.color;ctx.lineWidth=stroke.size;ctx.globalCompositeOperation=stroke.erase?"destination-out":"source-over";ctx.beginPath();ctx.moveTo(stroke.points[0].x,stroke.points[0].y);if(stroke.points.length===1){ctx.lineTo(stroke.points[0].x+.1,stroke.points[0].y+.1);}else{for(let i=1;i<stroke.points.length;i++)ctx.lineTo(stroke.points[i].x,stroke.points[i].y);}ctx.stroke();ctx.restore();}
  function drawAll(){const p=activePage();if(!p)return;ctx.clearRect(0,0,canvas.width,canvas.height);p.strokes.forEach(drawStroke);}
  function renderTexts(){textLayer.innerHTML="";const p=activePage();if(!p)return;p.texts.forEach(t=>{const el=document.createElement("div");el.className="text-block";el.contentEditable="true";el.spellcheck=true;el.textContent=t.text;el.style.left=t.x+"px";el.style.top=t.y+"px";el.style.fontSize=t.size+"px";el.dataset.id=t.id;el.addEventListener("focus",()=>{snapshot();});el.addEventListener("input",()=>{t.text=el.textContent;scheduleSave();});el.addEventListener("blur",()=>scheduleSave());el.addEventListener("pointerdown",e=>{if(e.target===el && document.activeElement!==el){el.focus();}});textLayer.append(el);});}
  function point(e){const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};}
  canvas.addEventListener("pointerdown",e=>{if(tool==="text")return;drawing=true;canvas.setPointerCapture(e.pointerId);snapshot();currentStroke={points:[point(e)],color:document.getElementById("ink-color").value,size:tool==="eraser"?eraserSize:penSize,erase:tool==="eraser"};activePage().strokes.push(currentStroke);drawStroke(currentStroke);});
  canvas.addEventListener("pointermove",e=>{if(!drawing||!currentStroke)return;currentStroke.points.push(point(e));drawAll();});
  function stopDrawing(){if(!drawing)return;drawing=false;currentStroke=null;scheduleSave();}
  canvas.addEventListener("pointerup",stopDrawing);canvas.addEventListener("pointercancel",stopDrawing);canvas.addEventListener("lostpointercapture",stopDrawing);
  function syncSizeControl(){const slider=document.getElementById("ink-size");const label=document.getElementById("size-label");const value=document.getElementById("size-value");const isEraser=tool==="eraser";slider.max=isEraser?48:12;slider.value=isEraser?eraserSize:penSize;slider.setAttribute("aria-label",isEraser?"Eraser size":"Pen size");label.textContent=isEraser?"Eraser size":"Pen size";value.textContent=slider.value;}
  document.querySelectorAll("[data-tool]").forEach(b=>b.addEventListener("click",()=>{tool=b.dataset.tool;document.querySelectorAll("[data-tool]").forEach(x=>x.classList.toggle("active",x===b));canvas.style.cursor=tool==="eraser"?"cell":"crosshair";syncSizeControl();}));
  document.getElementById("add-text").addEventListener("click",()=>{const p=activePage();if(!p)return;snapshot();const t={id:id(),x:45,y:55,text:"Type here…",size:20};p.texts.push(t);renderTexts();const el=textLayer.querySelector('[data-id="'+t.id+'"]');el.focus();const range=document.createRange();range.selectNodeContents(el);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);scheduleSave();});
  document.getElementById("paper-style").addEventListener("change",e=>{snapshot();activePage().paper=e.target.value;paper.className="paper "+e.target.value;scheduleSave();});
  document.getElementById("ink-color").addEventListener("input",()=>{});document.getElementById("ink-size").addEventListener("input",e=>{if(tool==="eraser")eraserSize=Number(e.target.value);else penSize=Number(e.target.value);document.getElementById("size-value").textContent=e.target.value;});
  document.getElementById("undo").addEventListener("click",()=>{if(!undoStack.length)return;const p=activePage();redoStack.push(JSON.stringify({strokes:p.strokes,texts:p.texts,paper:p.paper}));restore(undoStack.pop());});
  document.getElementById("redo").addEventListener("click",()=>{if(!redoStack.length)return;const p=activePage();undoStack.push(JSON.stringify({strokes:p.strokes,texts:p.texts,paper:p.paper}));restore(redoStack.pop());});
  function restore(raw){const state=JSON.parse(raw),p=activePage();p.strokes=state.strokes;p.texts=state.texts;p.paper=state.paper;paper.className="paper "+p.paper;document.getElementById("paper-style").value=p.paper;drawAll();renderTexts();scheduleSave();updateHistoryButtons();}
  function createPage(){titleInput.value="";dialog.showModal();titleInput.focus();}
  function confirmCreate(e){if(e)e.preventDefault();const p=blankPage(titleInput.value.trim()||"Untitled page");pages.push(p);persist();dialog.close();openPage(p.id);}
  document.getElementById("new-page").addEventListener("click",createPage);document.getElementById("sidebar-new").addEventListener("click",createPage);document.getElementById("page-form").addEventListener("submit",e=>{if(e.submitter?.value==="create")confirmCreate(e);});
  document.getElementById("delete-page").addEventListener("click",()=>{if(!activePage())return;if(!confirm("Delete this page? This cannot be undone."))return;pages=pages.filter(p=>p.id!==activeId);activeId=pages[0]?.id||null;persist();openPage(activeId);});
  document.getElementById("export-page").addEventListener("click",exportPng);
  function exportPng(){const p=activePage();if(!p)return;const scale=2,w=paper.clientWidth,h=paper.clientHeight,out=document.createElement("canvas");out.width=w*scale;out.height=h*scale;const c=out.getContext("2d");c.scale(scale,scale);const themeStyles=getComputedStyle(paper);c.fillStyle=themeStyles.getPropertyValue("--paper").trim()||"#fbfaf6";c.fillRect(0,0,w,h);if(p.paper==="lined"){c.strokeStyle=themeStyles.getPropertyValue("--rule").trim()||"#d9e0df";for(let y=36;y<h;y+=36){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}}else if(p.paper==="grid"){c.strokeStyle=themeStyles.getPropertyValue("--rule").trim()||"#dfe2dc";for(let y=24;y<h;y+=24){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}for(let x=24;x<w;x+=24){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke();}}else if(p.paper==="dotted"){c.fillStyle=themeStyles.getPropertyValue("--rule").trim()||"#c9cec7";for(let y=10;y<h;y+=19)for(let x=10;x<w;x+=19)c.fillRect(x,y,1,1);}const inkLayer=document.createElement("canvas");inkLayer.width=w*scale;inkLayer.height=h*scale;const ink=inkLayer.getContext("2d");ink.scale(scale,scale);p.strokes.forEach(s=>{if(!s.points.length)return;ink.save();ink.lineCap="round";ink.lineJoin="round";ink.strokeStyle=s.color;ink.lineWidth=s.size;ink.globalCompositeOperation=s.erase?"destination-out":"source-over";ink.beginPath();s.points.forEach((pt,i)=>i?ink.lineTo(pt.x,pt.y):ink.moveTo(pt.x,pt.y));if(s.points.length===1)ink.lineTo(s.points[0].x+.1,s.points[0].y+.1);ink.stroke();ink.restore();});c.drawImage(inkLayer,0,0,w,h);p.texts.forEach(t=>{c.fillStyle=themeStyles.getPropertyValue("--ink").trim()||"#30352f";c.font=t.size+'px Georgia';c.fillText(t.text,t.x,t.y+t.size);});const a=document.createElement("a");a.download=(p.title.replace(/[^a-z0-9-_]+/gi,"-").toLowerCase()||"inkpage")+".png";a.href=out.toDataURL("image/png");a.click();}
  window.addEventListener("resize",()=>{if(activePage())resizeCanvas();});
  if(!pages.length){const p=blankPage("My first page");pages.push(p);activeId=p.id;persist();}
  function applyTheme(theme){const allowed=["modern","dark","creative"];const selected=allowed.includes(theme)?theme:"modern";document.body.classList.remove("theme-modern","theme-dark","theme-creative");document.body.classList.add("theme-"+selected);document.getElementById("theme-style").value=selected;try{localStorage.setItem(THEME_KEY,selected);}catch{}if(selected==="dark")document.getElementById("ink-color").value="#f1eee7";else if(document.getElementById("ink-color").value==="#f1eee7")document.getElementById("ink-color").value="#30352f";}
  document.getElementById("theme-style").addEventListener("change",e=>applyTheme(e.target.value));
  let savedTheme="modern";try{savedTheme=localStorage.getItem(THEME_KEY)||"modern";}catch{}applyTheme(savedTheme);syncSizeControl();
  renderList();renderPage();
})();