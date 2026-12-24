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
  let activeNoteId = pages.find(p => p.id === activeId)?.noteId || null;
  let tool = "pen", drawing = false, currentStroke = null;
  let penSize = 3, eraserSize = 20, activeTextId = null;
  let selectedStrokeIndex = -1, selectedObject = null, dragState = null;
  let undoStack = [], redoStack = [], saveTimer = null;

  function id(){ return "p_" + Date.now().toString(36) + Math.random().toString(36).slice(2,7); }
  function loadPages(){ try { const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); return Array.isArray(value) ? value : []; } catch { return []; } }
  function activePage(){ return pages.find(p => p.id === activeId) || null; }
  function blankPage(title){ return {id:id(),title:title || "Untitled page",paper:"plain",templateId:"basic-paper",pageSize:"fit",strokes:[],texts:[],updatedAt:Date.now()}; }
  function migrateLegacyPages(){
    const pending=pages.filter(p=>!p.noteId),groups=new Map();
    pending.forEach(p=>{const raw=String(p.title||"Untitled note");const m=raw.match(/^(.*?)(?:\s*[·-]\s*|\s+)(0?[1-9]|10)$/);const title=m?m[1].trim():raw;const key=m?"group:"+title:"single:"+p.id;if(!groups.has(key))groups.set(key,{id:"n_"+Math.random().toString(36).slice(2,9),title,items:[]});groups.get(key).items.push({p,index:m?Number(m[2]):1});});
    groups.forEach(g=>{g.items.sort((a,b)=>a.index-b.index);g.items.forEach((entry,i)=>{entry.p.noteId=g.id;entry.p.noteTitle=g.title;entry.p.pageNumber=i+1;entry.p.title="Page "+(i+1);});for(let i=g.items.length+1;i<=10;i++){const p=blankPage("Page "+i);p.noteId=g.id;p.noteTitle=g.title;p.pageNumber=i;pages.push(p);}});
    if(pages.length){activeNoteId=pages[0].noteId;activeId=pages[0].id;}
    if(pending.length)persist();
  }
  migrateLegacyPages();
  // Repair placeholder names left by the original single-page starter data.
  (() => {
    const groups = noteGroups();
    groups.forEach((note, index) => {
      if (["My first page", "Page"].includes(String(note.title || "").trim())) {
        const title = "Untitled note · " + String(index + 1).padStart(2, "0");
        note.pages.forEach(p => { p.noteTitle = title; });
      }
    });
    if (groups.some(n => ["My first page", "Page"].includes(String(n.title || "").trim()))) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(pages)); } catch {}
    }
  })();
  function persist(){ try { localStorage.setItem(STORAGE_KEY, JSON.stringify(pages)); status.textContent = "All changes saved"; } catch { status.textContent = "Storage full — export your page"; } }
  function scheduleSave(){ status.textContent = "Saving…"; clearTimeout(saveTimer); saveTimer = setTimeout(() => { const p=activePage(); if(p) p.updatedAt=Date.now(); persist(); renderList(); }, 450); }
  function snapshot(){ const p=activePage(); if(!p)return; undoStack.push(JSON.stringify({strokes:p.strokes,texts:p.texts,paper:p.paper,templateId:p.templateId||"basic-paper",pageSize:p.pageSize||"fit"})); if(undoStack.length>60)undoStack.shift(); redoStack=[]; updateHistoryButtons(); }
  function updateHistoryButtons(){ document.getElementById("undo").disabled=!undoStack.length; document.getElementById("redo").disabled=!redoStack.length; }
  function noteGroups(){const map=new Map();pages.forEach(p=>{const key=p.noteId||"legacy";if(!map.has(key))map.set(key,{id:key,title:p.noteTitle||"Untitled note",pages:[]});map.get(key).pages.push(p);});return [...map.values()];}
  function renderList(){
    pageList.replaceChildren();
    noteGroups().forEach(note=>{
      const group=document.createElement("section");group.className="note-tree-group";
      const head=document.createElement("div");head.className="note-tree-parent"+(note.id===activeNoteId?" active":"");
      const toggle=document.createElement("button");toggle.className="tree-toggle";toggle.type="button";toggle.textContent=note.id===activeNoteId?"▾":"▸";
      const name=document.createElement("button");name.className="tree-note-name";name.type="button";name.textContent=note.title;
      const stamp=document.createElement("small");stamp.textContent=new Date(Math.max(...note.pages.map(p=>p.updatedAt||Date.now()))).toLocaleDateString();
      const children=document.createElement("div");children.className="note-tree-children";children.hidden=note.id!==activeNoteId;
      const selectNote=()=>{activeNoteId=note.id;if(!note.pages.some(p=>p.id===activeId))activeId=note.pages[0].id;renderList();renderPage();};
      toggle.addEventListener("click",()=>{if(note.id!==activeNoteId)selectNote();else{children.hidden=!children.hidden;toggle.textContent=children.hidden?"▸":"▾";}});name.addEventListener("click",selectNote);
      head.append(toggle,name,stamp);group.append(head);
      const childList=document.createElement("div");childList.className="note-page-list";
      note.pages.slice().sort((a,b)=>(a.pageNumber||1)-(b.pageNumber||1)).forEach((page,index)=>{
        const item=document.createElement("button");item.type="button";item.className="note-page-row"+(page.id===activeId?" active":"");item.textContent=page.title||("Page "+(index+1));item.setAttribute("aria-current",page.id===activeId?"page":"false");item.addEventListener("click",()=>openPage(page.id));childList.append(item);
      });
      children.append(childList);
      const add=document.createElement("button");add.type="button";add.className="tree-add-page";add.textContent="+ New Page";add.setAttribute("aria-label","Add a page to "+note.title);add.addEventListener("click",()=>addPage(note.id));children.append(add);
      const actions=document.createElement("div");actions.className="tree-note-actions";
      const deletePage=document.createElement("button");deletePage.type="button";deletePage.className="tree-delete-action";deletePage.textContent="Delete current page";deletePage.disabled=note.id!==activeNoteId||!note.pages.some(p=>p.id===activeId);deletePage.addEventListener("click",()=>deletePageFromNote(note.id));actions.append(deletePage);
      const deleteNote=document.createElement("button");deleteNote.type="button";deleteNote.className="tree-delete-action danger";deleteNote.textContent="Delete note";deleteNote.addEventListener("click",()=>deleteNoteGroup(note.id));actions.append(deleteNote);
      children.append(actions);group.append(children);pageList.append(group);
    });
  }
  function deletePageFromNote(key){
    const note=noteGroups().find(n=>n.id===key);if(!note||key!==activeNoteId)return;
    const current=activePage();if(!current||current.noteId!==key)return;
    if(!confirm("Delete "+(current.title||"this page")+"? This cannot be undone."))return;
    const ordered=note.pages.slice().sort((a,b)=>(a.pageNumber||1)-(b.pageNumber||1));
    const index=ordered.findIndex(p=>p.id===activeId);
    pages=pages.filter(p=>p.id!==activeId);
    if(!pages.some(p=>p.noteId===key)){activeId=null;activeNoteId=null;}
    else{
      const remaining=ordered.filter(p=>p.id!==current.id);
      const next=remaining[Math.min(index,remaining.length-1)]||remaining[0];
      activeId=next.id;activeNoteId=key;
    }
    persist();openPage(activeId);
  }
  function deleteNoteGroup(key){
    const note=noteGroups().find(n=>n.id===key);if(!note)return;
    if(!confirm('Delete "'+note.title+'" and all '+note.pages.length+' pages? This cannot be undone.'))return;
    pages=pages.filter(p=>p.noteId!==key);
    if(activeNoteId===key){const next=noteGroups()[0];activeNoteId=next?.id||null;activeId=next?.pages.slice().sort((a,b)=>(a.pageNumber||1)-(b.pageNumber||1))[0]?.id||null;}
    persist();openPage(activeId);
  }
  function addPage(key){const note=noteGroups().find(n=>n.id===key);if(!note)return;const number=Math.max(0,...note.pages.map(p=>p.pageNumber||0))+1;const p=blankPage("Page "+number);p.noteId=key;p.noteTitle=note.title;p.pageNumber=number;pages.push(p);activeNoteId=key;openPage(p.id);persist();}
  function openPage(nextId){activeId=nextId;activeNoteId=activePage()?.noteId||activeNoteId;undoStack=[];redoStack=[];renderList();renderPage();updateHistoryButtons();}
  function renderPage(){const p=activePage();if(!p){titleHeading.textContent="A fresh page.";ctx.clearRect(0,0,canvas.width,canvas.height);textLayer.innerHTML="";return;}activeNoteId=p.noteId||activeNoteId;const siblingPages=pages.filter(x=>x.noteId===activeNoteId).sort((a,b)=>(a.pageNumber||1)-(b.pageNumber||1));const pageIndex=Math.max(0,siblingPages.findIndex(x=>x.id===p.id));titleHeading.textContent=p.noteTitle||"Untitled note";titleHeading.contentEditable="true";titleHeading.spellcheck=false;titleHeading.setAttribute("role","textbox");titleHeading.setAttribute("aria-label","Edit note title");titleHeading.setAttribute("data-note-id",activeNoteId);document.getElementById("page-subheading").textContent=(p.title||("Page "+(pageIndex+1)))+" · Write a little. Make it yours.";paper.className="paper "+p.paper+" size-"+(p.pageSize||"fit");p.templateId=templates.normalize(p.templateId);templates.apply(paper,p.templateId);document.getElementById("page-template").value=p.templateId;document.getElementById("paper-style").value=p.paper;document.getElementById("page-size").value=p.pageSize||"fit";resizeCanvas();renderTexts();updateHistoryButtons();}
  titleHeading.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();titleHeading.blur();}});
  titleHeading.addEventListener("input",()=>{const key=titleHeading.dataset.noteId;const value=titleHeading.innerText.replace(/[\\r\\n]+/g," ").trim().slice(0,80);if(!key)return;pages.filter(p=>p.noteId===key).forEach(p=>{p.noteTitle=value||"Untitled note";});status.textContent="Saving…";clearTimeout(saveTimer);saveTimer=setTimeout(()=>{persist();renderList();},350);});
  titleHeading.addEventListener("blur",()=>{const key=titleHeading.dataset.noteId;const note=noteGroups().find(n=>n.id===key);if(note){const value=titleHeading.innerText.replace(/[\\r\\n]+/g," ").trim().slice(0,80)||"Untitled note";note.pages.forEach(p=>p.noteTitle=value);titleHeading.textContent=value;persist();renderList();}});
  function resizeCanvas(){const rect=paper.getBoundingClientRect();const ratio=window.devicePixelRatio||1;const old=activePage();canvas.width=Math.round(rect.width*ratio);canvas.height=Math.round(rect.height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);if(old)drawAll();}
  function drawStroke(stroke){if(!stroke.points.length)return;ctx.save();ctx.lineCap="round";ctx.lineJoin="round";ctx.strokeStyle=stroke.color;ctx.lineWidth=stroke.size;ctx.globalCompositeOperation=stroke.erase?"destination-out":"source-over";ctx.beginPath();ctx.moveTo(stroke.points[0].x,stroke.points[0].y);if(stroke.points.length===1){ctx.lineTo(stroke.points[0].x+.1,stroke.points[0].y+.1);}else{for(let i=1;i<stroke.points.length;i++)ctx.lineTo(stroke.points[i].x,stroke.points[i].y);}ctx.stroke();ctx.restore();}
  function drawAll(){const p=activePage();if(!p)return;ctx.clearRect(0,0,canvas.width,canvas.height);p.strokes.forEach(drawStroke);}
  const handwriting=window.InkPageHandwriting;
  const textLayout=window.InkPageTextLayout;
  const templates=window.InkPageTemplates;
  function textLineHeight(p,t){return textLayout.metrics(p.paper||"plain",t.size||20).lineHeight+"px";}
  function snapTextPosition(pt,p,size){return textLayout.place(p.paper||"plain",pt.x,pt.y,size);}
  function renderTexts(){
    textLayer.replaceChildren();
    const p=activePage(); if(!p)return;
    let repaired=false;
    const placed=[];
    const blocks=Array.isArray(p.texts)?p.texts:[];
    blocks.forEach((t,index)=>{
      if(!t||typeof t!=="object")return;
      t.text=String(t.text??"").replace(/\\r\\n?/g,"\\n");
      t.x=Number.isFinite(Number(t.x))?Math.max(0,Number(t.x)):24;
      t.y=Number.isFinite(Number(t.y))?Math.max(0,Number(t.y)):178;
      t.size=Math.min(72,Math.max(10,Number(t.size)||20));
      t.width=Math.min(Math.max(100,Number(t.width)||paper.clientWidth-t.x-24),Math.max(100,paper.clientWidth-t.x-12));
      const el=document.createElement("div");
      el.className="text-block";
      el.contentEditable="true";
      el.spellcheck=false;
      el.setAttribute("role","textbox");
      el.setAttribute("aria-multiline","true");
      el.textContent=t.text;
      el.style.left=t.x+"px";
      el.style.top=t.y+"px";
      el.style.width=t.width+"px";
      el.style.fontSize=t.size+"px";
      el.style.fontFamily=t.fontFamily||"Georgia, serif";
      el.style.textAlign=t.textAlign||"left";
      el.style.fontWeight=t.bold?"700":"400";
      el.style.fontStyle=t.italic?"italic":"normal";
      el.style.textDecoration=t.underline?"underline":"none";
      el.style.lineHeight=textLineHeight(p,t);
      el.dataset.id=t.id;
      if(selectedObject?.type==="text"&&selectedObject.id===t.id)el.classList.add("ink-selected");
      el.setAttribute("aria-label",t.recognized?"Recognised handwriting text":"Typed text");
      el.addEventListener("focus",()=>{
        activeTextId=t.id;
        document.getElementById("text-font").value=t.fontFamily||"Georgia, serif";
        document.getElementById("text-size").value=t.size||20;
        document.getElementById("text-size-value").textContent=t.size||20;
        document.getElementById("text-align").value=t.textAlign||"left";
        syncFormatButtons(t);
      });
      el.addEventListener("input",()=>{
        const value=(el.innerText??el.textContent??"").replace(/\\u00a0/g," ").replace(/\\r\\n?/g,"\\n").replace(/\\n+$/,"");
        t.text=value;
        t.width=el.getBoundingClientRect().width;
        scheduleSave();
      });
      el.addEventListener("blur",()=>scheduleSave());
      el.addEventListener("pointerdown",e=>{
        activeTextId=t.id;
        if(tool!=="select")return;
        e.stopPropagation();
        textLayer.querySelectorAll(".text-block.ink-selected").forEach(node=>node.classList.remove("ink-selected"));
        selectedObject={type:"text",id:t.id};selectedStrokeIndex=-1;
        el.classList.add("ink-selected");
        status.textContent=t.recognized?"Recognised text focused — select words normally and type to correct.":"Text focused — select, copy, paste or edit normally.";
      });
      textLayer.append(el);
      // Repair legacy saved blocks that occupy the same visual area. Keep their
      // content and ordering, but move later colliding blocks below earlier ones.
      if(t.text.trim()){
        let box=el.getBoundingClientRect();
        for(const prior of placed){
          const prev=prior.el.getBoundingClientRect();
          const overlaps=box.left<prev.right-2&&box.right>prev.left+2&&box.top<prev.bottom-2&&box.bottom>prev.top+2;
          if(overlaps){
            const nextY=prior.t.y+prior.el.offsetHeight+8;
            if(t.y<nextY){t.y=nextY;el.style.top=t.y+"px";repaired=true;box=el.getBoundingClientRect();}
          }
        }
        placed.push({t,el});
      }
    });
    if(repaired){status.textContent="Repaired overlapping saved text blocks";scheduleSave();}
  }
  function point(e){const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};}
  function strokeBounds(stroke){const xs=stroke.points.map(p=>p.x),ys=stroke.points.map(p=>p.y);return{x:Math.min(...xs),y:Math.min(...ys),right:Math.max(...xs),bottom:Math.max(...ys)};}
  function hitStroke(pt){const p=activePage();if(!p)return -1;let best=-1,bestDistance=Infinity;p.strokes.forEach((s,i)=>{if(s.erase||!s.points.length)return;const b=strokeBounds(s);const pad=Math.max(14,(s.size||2)*2);if(pt.x<b.x-pad||pt.x>b.right+pad||pt.y<b.y-pad||pt.y>b.bottom+pad)return;let d=Infinity;s.points.forEach(q=>{d=Math.min(d,Math.hypot(pt.x-q.x,pt.y-q.y));});if(d<bestDistance){bestDistance=d;best=i;}});return best;}
  canvas.addEventListener("pointerdown",e=>{if(tool==="text"){insertTextAt(point(e));return;}if(tool==="select"){const pt=point(e),idx=hitStroke(pt);textLayer.querySelectorAll(".text-block.ink-selected").forEach(node=>node.classList.remove("ink-selected"));selectedStrokeIndex=idx;selectedObject=idx>=0?{type:"stroke",index:idx}:null;if(idx>=0){snapshot();const s=activePage().strokes[idx];dragState={type:"stroke",index:idx,startX:pt.x,startY:pt.y,origin:s.points.map(q=>({...q}))};canvas.setPointerCapture(e.pointerId);status.textContent="Handwritten strokes selected — drag to move."; }else{status.textContent="Click typed or recognised text to select it, or click a handwritten stroke."; }drawAll();return;}drawing=true;canvas.setPointerCapture(e.pointerId);snapshot();currentStroke={points:[point(e)],color:document.getElementById("ink-color").value,size:tool==="eraser"?eraserSize:penSize,erase:tool==="eraser"};activePage().strokes.push(currentStroke);drawStroke(currentStroke);});
  canvas.addEventListener("pointermove",e=>{if(tool==="select"&&dragState&&dragState.type==="stroke"){const pt=point(e),dx=pt.x-dragState.startX,dy=pt.y-dragState.startY;const s=activePage().strokes[dragState.index];s.points=dragState.origin.map(q=>({x:q.x+dx,y:q.y+dy}));drawAll();return;}if(!drawing||!currentStroke)return;currentStroke.points.push(point(e));drawAll();});
  function stopDrawing(){if(dragState&&dragState.type==="stroke"){dragState=null;scheduleSave();}if(!drawing)return;drawing=false;currentStroke=null;scheduleSave();}
  canvas.addEventListener("pointerup",stopDrawing);canvas.addEventListener("pointercancel",stopDrawing);canvas.addEventListener("lostpointercapture",stopDrawing);
  function syncSizeControl(){const slider=document.getElementById("ink-size");const label=document.getElementById("size-label");const value=document.getElementById("size-value");const isEraser=tool==="eraser";slider.max=isEraser?48:12;slider.value=isEraser?eraserSize:penSize;slider.setAttribute("aria-label",isEraser?"Eraser size":"Pen size");label.textContent=isEraser?"Eraser size":"Pen size";value.textContent=slider.value;}
  document.querySelectorAll("[data-tool]").forEach(b=>b.addEventListener("click",()=>{tool=b.dataset.tool;document.querySelectorAll("[data-tool]").forEach(x=>x.classList.toggle("active",x===b));document.body.classList.toggle("tool-select",tool==="select");canvas.style.cursor=tool==="eraser"?"cell":tool==="select"?"grab":tool==="text"?"text":"crosshair";selectedObject=null;selectedStrokeIndex=-1;syncSizeControl();}));
  function insertTextAt(pt){
    const p=activePage();if(!p)return;
    snapshot();
    const size=Number(document.getElementById("text-size").value)||20;
    const position=snapTextPosition({x:pt.x,y:Math.max(pt.y,178)},p,size);
    const t={id:id(),x:position.x,y:position.y,width:Math.max(100,paper.clientWidth-position.x-24),text:"",size,fontFamily:document.getElementById("text-font").value,textAlign:document.getElementById("text-align").value,lineHeight:position.lineHeight};
    p.texts.push(t);activeTextId=t.id;tool="text";
    document.querySelectorAll("[data-tool]").forEach(b=>b.classList.toggle("active",b.dataset.tool==="text"));
    document.body.classList.remove("tool-select");
    renderTexts();
    const el=textLayer.querySelector('[data-id="'+t.id+'"]');
    el.focus();
    const range=document.createRange();range.selectNodeContents(el);range.collapse(true);
    const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);
    el.scrollIntoView({block:"nearest",inline:"nearest"});
    scheduleSave();
  }
  async function runHandwritingRecognition(){
    const p=activePage();if(!p)return;
    const button=document.getElementById("recognize-handwriting");
    button.disabled=true;
    try{
      const result=await handwriting.recognize(p.strokes,message=>{status.textContent=message;});
      if(!result){status.textContent="No readable handwriting found. Try a clearer, larger sample.";return;}
      snapshot();
      const size=Number(document.getElementById("text-size").value)||20;
      const position=snapTextPosition({x:24,y:186},p,size);
      const text={id:id(),x:position.x,y:position.y,width:Math.max(100,paper.clientWidth-position.x-24),text:result,size,fontFamily:"Segoe Script, Comic Sans MS, cursive",textAlign:"left",lineHeight:position.lineHeight,recognized:true};
      p.texts.push(text);activeTextId=text.id;renderTexts();
      const el=textLayer.querySelector('[data-id="'+text.id+'"]');
      el?.focus();scheduleSave();
      status.textContent="Recognition complete — review and correct the editable text.";
    }catch(error){
      console.error("InkPage handwriting recognition failed",error);
      status.textContent=error?.message||"Handwriting recognition failed. Check your connection and try again.";
    }finally{button.disabled=false;}
  }
  document.getElementById("recognize-handwriting").addEventListener("click",runHandwritingRecognition);
  document.getElementById("add-text").addEventListener("click",()=>{
    tool="text";
    document.querySelectorAll("[data-tool]").forEach(b=>b.classList.toggle("active",b.dataset.tool==="text"));
    document.body.classList.remove("tool-select");
    canvas.style.cursor="text";
    status.textContent="Click anywhere on the page to start typing";
  });
  function alignSelected(mode){const p=activePage();if(!p||!selectedObject)return;snapshot();const width=paper.clientWidth;if(selectedObject.type==="text"){const t=p.texts.find(x=>x.id===selectedObject.id);if(!t)return;const el=textLayer.querySelector('[data-id="'+t.id+'"]');const box=el?el.getBoundingClientRect().width:120;t.x=mode==="left"?24:mode==="center"?(width-box)/2:width-box-24;if(el)el.style.left=t.x+"px";}else if(selectedObject.type==="stroke"){const s=p.strokes[selectedObject.index];if(!s||!s.points.length)return;const b=strokeBounds(s),dx=mode==="left"?24-b.x:mode==="center"?(width-(b.right-b.x))/2-b.x:width-24-b.right;s.points=s.points.map(q=>({x:q.x+dx,y:q.y}));drawAll();}scheduleSave();}
  document.getElementById("align-left").addEventListener("click",()=>alignSelected("left"));document.getElementById("align-center").addEventListener("click",()=>alignSelected("center"));document.getElementById("align-right").addEventListener("click",()=>alignSelected("right"));
  function syncFormatButtons(t){document.getElementById("format-bold").classList.toggle("active",!!t?.bold);document.getElementById("format-italic").classList.toggle("active",!!t?.italic);document.getElementById("format-underline").classList.toggle("active",!!t?.underline);}
  function toggleTextFormat(field){const p=activePage();if(!p||!activeTextId)return;const t=p.texts.find(x=>x.id===activeTextId);if(!t)return;snapshot();t[field]=!t[field];const el=textLayer.querySelector('[data-id="'+activeTextId+'"]');if(el){if(field==="bold")el.style.fontWeight=t.bold?"700":"400";if(field==="italic")el.style.fontStyle=t.italic?"italic":"normal";if(field==="underline")el.style.textDecoration=t.underline?"underline":"none";}syncFormatButtons(t);scheduleSave();}
  document.getElementById("format-bold").addEventListener("click",()=>toggleTextFormat("bold"));document.getElementById("format-italic").addEventListener("click",()=>toggleTextFormat("italic"));document.getElementById("format-underline").addEventListener("click",()=>toggleTextFormat("underline"));
  document.getElementById("paper-style").addEventListener("change",e=>{snapshot();activePage().paper=e.target.value;paper.className="paper "+e.target.value+" size-"+(activePage().pageSize||"fit");templates.apply(paper,activePage().templateId||"basic-paper");scheduleSave();});
  document.getElementById("page-template").addEventListener("change",e=>{
    const p=activePage();if(!p)return;snapshot();p.templateId=e.target.value;
    
    paper.className="paper "+p.paper+" size-"+(p.pageSize||"fit");
    templates.apply(paper,p.templateId);requestAnimationFrame(()=>{resizeCanvas();renderTexts();});
    scheduleSave();
  });
  document.getElementById("page-size").addEventListener("change",e=>{const p=activePage();if(!p)return;snapshot();p.pageSize=e.target.value;paper.className="paper "+p.paper+" size-"+p.pageSize;requestAnimationFrame(()=>{resizeCanvas();renderTexts();});scheduleSave();});
  function updateSelectedText(field,value){const p=activePage();if(!p||!activeTextId)return;const t=p.texts.find(x=>x.id===activeTextId);if(!t)return;snapshot();t[field]=value;const el=textLayer.querySelector('[data-id="'+activeTextId+'"]');if(el){if(field==="size")el.style.fontSize=value+"px";else if(field==="fontFamily")el.style.fontFamily=value;else if(field==="textAlign")el.style.textAlign=value;}scheduleSave();}
  document.getElementById("text-font").addEventListener("change",e=>updateSelectedText("fontFamily",e.target.value));
  document.getElementById("text-size").addEventListener("input",e=>{document.getElementById("text-size-value").textContent=e.target.value;updateSelectedText("size",Number(e.target.value));});
  document.getElementById("text-align").addEventListener("change",e=>updateSelectedText("textAlign",e.target.value));
  document.getElementById("ink-color").addEventListener("input",()=>{});document.getElementById("ink-size").addEventListener("input",e=>{if(tool==="eraser")eraserSize=Number(e.target.value);else penSize=Number(e.target.value);document.getElementById("size-value").textContent=e.target.value;});
  document.getElementById("undo").addEventListener("click",()=>{if(!undoStack.length)return;const p=activePage();redoStack.push(JSON.stringify({strokes:p.strokes,texts:p.texts,paper:p.paper,templateId:p.templateId||"basic-paper",pageSize:p.pageSize||"fit"}));restore(undoStack.pop());});
  document.getElementById("redo").addEventListener("click",()=>{if(!redoStack.length)return;const p=activePage();undoStack.push(JSON.stringify({strokes:p.strokes,texts:p.texts,paper:p.paper,templateId:p.templateId||"basic-paper",pageSize:p.pageSize||"fit"}));restore(redoStack.pop());});
  function restore(raw){const state=JSON.parse(raw),p=activePage();p.strokes=state.strokes;p.texts=state.texts;p.paper=state.paper;p.templateId=state.templateId||"basic-paper";p.pageSize=state.pageSize||"fit";paper.className="paper "+p.paper+" size-"+p.pageSize;templates.apply(paper,p.templateId);document.getElementById("page-template").value=p.templateId;document.getElementById("paper-style").value=p.paper;document.getElementById("page-size").value=p.pageSize;resizeCanvas();renderTexts();scheduleSave();updateHistoryButtons();}
  function createPage(){titleInput.value="";dialog.showModal();titleInput.focus();}
  function confirmCreate(e){if(e)e.preventDefault();const base=titleInput.value.trim()||"Untitled note";const key="n_"+Date.now().toString(36);const batch=Array.from({length:10},(_,i)=>{const p=blankPage("Page "+(i+1));p.noteId=key;p.noteTitle=base;p.pageNumber=i+1;return p;});pages.push(...batch);activeNoteId=key;persist();dialog.close();openPage(batch[0].id);}
  document.getElementById("new-page").addEventListener("click",createPage);document.getElementById("sidebar-new").addEventListener("click",createPage);document.getElementById("page-form").addEventListener("submit",e=>{if(e.submitter?.value==="create")confirmCreate(e);});
  document.getElementById("delete-page").addEventListener("click",()=>{if(!activePage())return;if(!confirm("Delete this page? This cannot be undone."))return;pages=pages.filter(p=>p.id!==activeId);activeId=pages[0]?.id||null;persist();openPage(activeId);});
  document.getElementById("export-page").addEventListener("click",exportPng);
  function exportPng(){const p=activePage();if(!p)return;const scale=2,w=paper.clientWidth,h=paper.clientHeight,out=document.createElement("canvas");out.width=w*scale;out.height=h*scale;const c=out.getContext("2d");c.scale(scale,scale);const themeStyles=getComputedStyle(paper);templates.draw(c,w,h,p.templateId||"basic-paper",p.paper||"plain",document.body.classList.contains("theme-dark"));if(false&&(!p.templateId||p.templateId==="basic-paper")&&p.paper==="lined"){c.strokeStyle=themeStyles.getPropertyValue("--rule").trim()||"#d9e0df";for(let y=40;y<h;y+=40){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}}else if(false&&(!p.templateId||p.templateId==="basic-paper")&&p.paper==="grid"){c.strokeStyle=themeStyles.getPropertyValue("--rule").trim()||"#dfe2dc";for(let y=24;y<h;y+=24){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}for(let x=24;x<w;x+=24){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke();}}else if(false&&(!p.templateId||p.templateId==="basic-paper")&&p.paper==="dotted"){c.fillStyle=themeStyles.getPropertyValue("--rule").trim()||"#c9cec7";for(let y=10;y<h;y+=20)for(let x=10;x<w;x+=20)c.fillRect(x,y,1,1);}const inkLayer=document.createElement("canvas");inkLayer.width=w*scale;inkLayer.height=h*scale;const ink=inkLayer.getContext("2d");ink.scale(scale,scale);p.strokes.forEach(s=>{if(!s.points.length)return;ink.save();ink.lineCap="round";ink.lineJoin="round";ink.strokeStyle=s.color;ink.lineWidth=s.size;ink.globalCompositeOperation=s.erase?"destination-out":"source-over";ink.beginPath();s.points.forEach((pt,i)=>i?ink.lineTo(pt.x,pt.y):ink.moveTo(pt.x,pt.y));if(s.points.length===1)ink.lineTo(s.points[0].x+.1,s.points[0].y+.1);ink.stroke();ink.restore();});c.save();c.beginPath();c.rect(0,160,w,Math.max(0,h-160));c.clip();c.drawImage(inkLayer,0,0,w,h);c.restore();p.texts.forEach(t=>{
    const size=t.size||20,guide=textLayout.metrics("template",size),step=guide.step,lineHeight=guide.lineHeight;
    const boxWidth=Math.max(80,w-(t.x||0)-24);
    c.save();c.fillStyle="#171717";
    c.font=(t.italic?"italic ":"")+(t.bold?"700 ":"")+size+"px "+(t.fontFamily||"Georgia, serif");
    c.textAlign=t.textAlign||"left";c.textBaseline="alphabetic";
    const words=String(t.text||"").split(/\\s+/),lines=[];let line="";
    words.forEach(word=>{const candidate=line?line+" "+word:word;if(line&&c.measureText(candidate).width>boxWidth){lines.push(line);line=word;}else line=candidate;});
    if(line)lines.push(line);
    const baselineOffset=guide.baselineOffset;
    lines.forEach((lineText,index)=>{
      const baseline=(t.y||0)+baselineOffset+index*lineHeight;
      c.fillText(lineText,t.x,baseline);
      if(t.underline){const metrics=c.measureText(lineText);let ux=t.x;if(t.textAlign==="center")ux-=metrics.width/2;else if(t.textAlign==="right")ux-=metrics.width;c.beginPath();c.moveTo(ux,baseline+2);c.lineTo(ux+metrics.width,baseline+2);c.strokeStyle=themeStyles.getPropertyValue("--ink").trim()||"#30352f";c.lineWidth=1;c.stroke();}
    });
    c.restore();
  });const a=document.createElement("a");a.download=(p.title.replace(/[^a-z0-9-_]+/gi,"-").toLowerCase()||"inkpage")+".png";a.href=out.toDataURL("image/png");a.click();}
  window.addEventListener("resize",()=>{if(activePage())resizeCanvas();});
  if(!pages.length){const key="n_"+Date.now().toString(36);for(let i=1;i<=10;i++){const p=blankPage("Page "+i);p.noteId=key;p.noteTitle="Untitled note · 01";p.pageNumber=i;pages.push(p);}activeId=pages[0].id;activeNoteId=key;persist();} else {pages.forEach(p=>{if(!p.paper)p.paper="plain";if(!p.templateId)p.templateId="basic-paper";});if(pages.length<10){const missing=10-pages.length;for(let i=0;i<missing;i++)pages.push(blankPage("Page "+(pages.length+1)));persist();}}
  function applyTheme(theme){const allowed=["modern","dark"];const selected=allowed.includes(theme)?theme:"modern";document.body.classList.remove("theme-modern","theme-dark","theme-creative");document.body.classList.add("theme-"+selected);document.getElementById("theme-style").value=selected;try{localStorage.setItem(THEME_KEY,selected);}catch{}if(selected==="dark")document.getElementById("ink-color").value="#f8fafc";else if(document.getElementById("ink-color").value==="#f8fafc")document.getElementById("ink-color").value="#30352f";}
  document.getElementById("theme-style").addEventListener("change",e=>applyTheme(e.target.value));
  let savedTheme="modern";try{savedTheme=localStorage.getItem(THEME_KEY)||"modern";}catch{}if(savedTheme==="creative")savedTheme="modern";applyTheme(savedTheme);syncSizeControl();
  renderList();renderPage();
})();