const subjects = [
  {name:"IIT",icon:"⌘",desc:"IIT course notes and concepts"},
  {name:"Maths",icon:"∑",desc:"Formulas, problems and solutions"},
  {name:"Digital Logic",icon:"▦",desc:"Gates, circuits and Boolean algebra"},
  {name:"C Programming",icon:"C",desc:"Programs, syntax and explanations"},
  {name:"Physics",icon:"⚛",desc:"Laws, derivations and numericals"}
];
let notes=[], currentSubject="IIT", activeId=null, attachment=null;
const $=id=>document.getElementById(id);
const esc=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function api(url,opts={}){const r=await fetch(url,{...opts,headers:{...(opts.body instanceof FormData?{}:{"Content-Type":"application/json"}),...(opts.headers||{})}});if(!r.ok){let d={};try{d=await r.json()}catch{}throw Error(d.error||"Something went wrong");}return r.json();}
async function boot(){try{const s=await api("/api/session");if(s.loggedIn)showApp();}catch{}}
function showApp(){ $("loginView").hidden=true;$("appView").hidden=false;renderNav();loadNotes();}
$("loginForm").addEventListener("submit",async e=>{e.preventDefault();$("loginError").textContent="";try{await api("/api/login",{method:"POST",body:JSON.stringify({password:$("password").value})});showApp();}catch(err){$("loginError").textContent=err.message;}});
$("logoutBtn").onclick=async()=>{await api("/api/logout",{method:"POST"});location.reload();};
function renderNav(){$("subjectNav").innerHTML=subjects.map(s=>`<button class="subject-link ${s.name===currentSubject?"active":""}" data-subject="${esc(s.name)}"><span class="subject-icon">${s.icon}</span>${esc(s.name)}</button>`).join("");document.querySelectorAll("[data-subject]").forEach(b=>b.onclick=()=>{currentSubject=b.dataset.subject;activeId=null;renderNav();showList();renderNotes();});}
async function loadNotes(){try{notes=await api("/api/notes");renderNotes();}catch(e){alert(e.message);}}
function currentNotes(){const q=$("searchInput").value.trim().toLowerCase();return notes.filter(n=>n.subject===currentSubject&&(!q||[n.title,n.question,n.answer].some(v=>String(v||"").toLowerCase().includes(q))));}
function renderNotes(){const list=currentNotes();$("subjectTitle").textContent=currentSubject;$("subjectSub").textContent=subjects.find(s=>s.name===currentSubject).desc;$("noteCount").textContent=`${list.length} ${list.length===1?"note":"notes"}`;$("notesGrid").innerHTML=list.map(n=>`<button class="note-card" data-note="${esc(n.id)}"><span class="note-chip">${esc(n.subject)}</span><h3>${esc(n.title)}</h3><p>${esc(strip(n.question)||strip(n.answer)||"No preview text")}</p><small class="note-date">Updated ${new Date(n.updatedAt).toLocaleDateString()}</small></button>`).join("");$("emptyState").hidden=list.length>0;$("notesGrid").hidden=list.length===0;document.querySelectorAll("[data-note]").forEach(b=>b.onclick=()=>openNote(b.dataset.note));}
function strip(s){return String(s||"").replace(/<[^>]*>/g," ").replace(/\\s+/g," ").trim();}
function showList(){$("listView").hidden=false;$("editorView").hidden=true;renderNotes();}
function openNote(id){const n=notes.find(x=>x.id===id);if(!n)return;activeId=id;attachment=n.attachment||null;$("noteTitle").value=n.title;$("questionBox").innerHTML=n.question;$("answerBox").innerHTML=n.answer;$("attachmentName").textContent=attachment?`Attached: ${attachment.originalName}`:"";$("saveStatus").textContent="Saved";$("listView").hidden=true;$("editorView").hidden=false;typeset();}
function newNote(){activeId=null;attachment=null;$("noteTitle").value="";$("questionBox").innerHTML="";$("answerBox").innerHTML="";$("attachmentName").textContent="";$("saveStatus").textContent="Unsaved note";$("listView").hidden=true;$("editorView").hidden=false;$("noteTitle").focus();}
async function saveNote(){const title=$("noteTitle").value.trim()||"Untitled";const item={id:activeId||crypto.randomUUID(),subject:currentSubject,title,question:$("questionBox").innerHTML,answer:$("answerBox").innerHTML,attachment,updatedAt:new Date().toISOString()};const idx=notes.findIndex(n=>n.id===item.id);if(idx>=0)notes[idx]=item;else notes.unshift(item);try{await api("/api/notes",{method:"PUT",body:JSON.stringify(notes)});activeId=item.id;$("saveStatus").textContent="✓ Saved";renderNotes();}catch(e){alert(e.message);}}
$("newNoteBtn").onclick=newNote;$("emptyNewBtn").onclick=newNote;$("saveBtn").onclick=saveNote;$("backBtn").onclick=()=>{showList();};$("searchInput").addEventListener("input",renderNotes);
$("deleteBtn").onclick=async()=>{if(!activeId)return showList();if(!confirm("Delete this note permanently?"))return;notes=notes.filter(n=>n.id!==activeId);await api("/api/notes",{method:"PUT",body:JSON.stringify(notes)});activeId=null;showList();};
$("pdfInput").onchange=async e=>{const file=e.target.files[0];if(!file)return;const fd=new FormData();fd.append("pdf",file);try{attachment=await api("/api/upload",{method:"POST",body:fd});$("attachmentName").textContent=`Attached: ${attachment.originalName}`;}catch(err){alert(err.message);}};
document.querySelectorAll("[data-cmd]").forEach(b=>b.onclick=()=>{document.execCommand(b.dataset.cmd,false,null);$("answerBox").focus();});
$("fractionBtn").onclick=()=>insertAtCursor("\\(\\\\frac{a}{b}\\)");function insertAtCursor(t){document.execCommand("insertText",false,t);$("answerBox").focus();}
$("mathBtn").onclick=()=>{$("mathModal").hidden=false;$("mathInput").focus();};$("cancelMath").onclick=()=>$("mathModal").hidden=true;$("insertMath").onclick=()=>{insertAtCursor("\\("+$("mathInput").value+"\\)");$("mathModal").hidden=true;typeset();};
function typeset(){if(window.MathJax?.typesetPromise)window.MathJax.typesetPromise([$("questionBox"),$("answerBox")]);}
$("themeBtn").onclick=()=>{document.body.classList.toggle("dark");localStorage.setItem("sv-theme",document.body.classList.contains("dark")?"dark":"light");};if(localStorage.getItem("sv-theme")==="dark")document.body.classList.add("dark");

function setAnswerFullscreen(expanded){
  const panel=$("answerPanel");
  panel.classList.toggle("answer-fullscreen",expanded);
  document.body.classList.toggle("answer-fullscreen-open",expanded);
  $("expandAnswerBtn").setAttribute("aria-pressed",expanded?"true":"false");
  $("expandAnswerBtn").title=expanded?"Exit full screen":"Open answer full screen";
  $("expandAnswerBtn").querySelector("span").textContent=expanded?"Exit":"Full screen";
  if(expanded)$("answerBox").focus();
}
$("expandAnswerBtn").onclick=()=>setAnswerFullscreen(!$("answerPanel").classList.contains("answer-fullscreen"));
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&$("answerPanel").classList.contains("answer-fullscreen"))setAnswerFullscreen(false);
});
$("copyAnswerBtn").onclick=async()=>{
  const answer=$("answerBox");
  const text=answer.innerText.trim();
  try{
    await navigator.clipboard.writeText(text);
  }catch{
    const range=document.createRange();
    range.selectNodeContents(answer);
    const selection=window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    document.execCommand("copy");
    selection.removeAllRanges();
  }
  const label=$("copyAnswerBtn").querySelector("span");
  label.textContent="Copied!";
  setTimeout(()=>label.textContent="Copy",1400);
};
boot();