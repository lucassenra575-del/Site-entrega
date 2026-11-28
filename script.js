const KEY="loom_data_v1";
let data=readData(), activeDocumentId=null, activeFolderId=null;
const $=id=>document.getElementById(id);
const editor=$("editor"), titleInput=$("documentTitle"), folderSelect=$("documentFolder"), search=$("searchInput");
function readData(){try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&Array.isArray(x.folders)&&Array.isArray(x.documents))return x}catch(e){}return{folders:[],documents:[]}}
function saveData(){localStorage.setItem(KEY,JSON.stringify(data))}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]))}
function folderById(id){return data.folders.find(x=>String(x.id)===String(id))}
function docById(id){return data.documents.find(x=>String(x.id)===String(id))}
function status(s){$("saveStatus").textContent=s}

/* Login demonstrativo */
$("loginForm").addEventListener("submit",e=>{e.preventDefault();const email=$("loginEmail").value.trim(),pass=$("loginPassword").value;if(!email||pass.length<4){alert("Use um email válido e senha com pelo menos 4 caracteres.");return}localStorage.setItem("loom_user",email);openApp()});
function openApp(){const user=localStorage.getItem("loom_user");if(!user)return;$("loginScreen").classList.add("hidden");$("appScreen").classList.remove("hidden");$("userEmail").textContent=user;renderAll();showView("home")}
$("logoutBtn").addEventListener("click",()=>{localStorage.removeItem("loom_user");$("appScreen").classList.add("hidden");$("loginScreen").classList.remove("hidden")});
if(localStorage.getItem("loom_user"))openApp();

/* Navegação */
function showView(name){document.querySelectorAll(".view").forEach(v=>v.classList.add("hidden"));$(name+"View").classList.remove("hidden");$("pageTitle").textContent=({home:"Início",documents:"Documentos",folders:"Pastas",editor:"Editor",converter:"Converter"})[name]||"Loom";document.querySelectorAll(".nav[data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===name))}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",e=>{e.preventDefault();activeFolderId=null;showView(b.dataset.view);if(b.dataset.view==="documents")renderDocuments()}));

/* Pastas */
function createFolder(){const name=prompt("Nome da nova pasta:");if(!name?.trim())return;data.folders.push({id:Date.now(),name:name.trim(),createdAt:Date.now()});saveData();renderAll()}
$("newFolderBtn").addEventListener("click",createFolder);$("foldersNewBtn").addEventListener("click",createFolder);
function folderCard(f){const el=document.createElement("article");el.className="card";const count=data.documents.filter(d=>String(d.folderId)===String(f.id)).length;el.innerHTML=`<button class="delete" title="Excluir">×</button><div>▣</div><h3>${esc(f.name)}</h3><p>${count} documento(s)</p>`;el.addEventListener("click",e=>{if(e.target.closest(".delete"))return;activeFolderId=f.id;showView("documents");$("pageTitle").textContent=f.name;renderDocuments()});el.querySelector(".delete").addEventListener("click",e=>{e.stopPropagation();if(!confirm("Excluir pasta? Os documentos serão mantidos sem pasta."))return;data.folders=data.folders.filter(x=>x.id!==f.id);data.documents.forEach(d=>{if(String(d.folderId)===String(f.id))d.folderId=null});if(String(activeFolderId)===String(f.id))activeFolderId=null;saveData();renderAll()});return el}
function renderFolders(){const q=search.value.toLowerCase().trim(),list=data.folders.filter(f=>f.name.toLowerCase().includes(q));$("homeFolders").innerHTML="";$("foldersGrid").innerHTML="";data.folders.slice(0,4).forEach(f=>$("homeFolders").append(folderCard(f)));if(!list.length)$("foldersGrid").innerHTML='<div class="empty">Nenhuma pasta encontrada.</div>';list.forEach(f=>$("foldersGrid").append(folderCard(f)))}

/* Documentos */
function createDocument(){const d={id:Date.now()+Math.floor(Math.random()*999),title:"Novo Documento",content:"",folderId:activeFolderId,createdAt:Date.now(),updatedAt:Date.now()};data.documents.push(d);saveData();renderAll();openDocument(d.id)}
$("newDocBtn").addEventListener("click",createDocument);$("documentsNewBtn").addEventListener("click",createDocument);
function documentCard(d){const el=document.createElement("article");el.className="card";const f=folderById(d.folderId);el.innerHTML=`<button class="delete" title="Excluir">×</button><div>▤</div><h3>${esc(d.title||"Sem título")}</h3><p>${f?esc(f.name):"Sem pasta"}</p>`;el.addEventListener("click",e=>{if(e.target.closest(".delete"))return;openDocument(d.id)});el.querySelector(".delete").addEventListener("click",e=>{e.stopPropagation();if(!confirm("Excluir documento?"))return;data.documents=data.documents.filter(x=>x.id!==d.id);saveData();renderAll()});return el}
function renderDocuments(){const q=search.value.toLowerCase().trim();let list=data.documents;if(activeFolderId!==null)list=list.filter(d=>String(d.folderId)===String(activeFolderId));list=list.filter(d=>(d.title||"").toLowerCase().includes(q));$("documentsGrid").innerHTML="";if(!list.length)$("documentsGrid").innerHTML='<div class="empty">Nenhum documento encontrado.</div>';list.forEach(d=>$("documentsGrid").append(documentCard(d)));$("homeDocuments").innerHTML="";[...data.documents].sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0)).slice(0,4).forEach(d=>$("homeDocuments").append(documentCard(d)));updateConverter()}

/* Correção central: o seletor de pasta existe no HTML, é preenchido ao abrir o editor e grava folderId no documento. */
function updateFolderSelect(selectedId=null){const value=selectedId==null?"":String(selectedId);folderSelect.innerHTML='<option value="">Sem pasta</option>';data.folders.forEach(f=>{const op=document.createElement("option");op.value=String(f.id);op.textContent=f.name;folderSelect.append(op)});folderSelect.value=[...folderSelect.options].some(o=>o.value===value)?value:""}
function openDocument(id){const d=docById(id);if(!d)return;activeDocumentId=d.id;titleInput.value=d.title||"";editor.innerHTML=d.content||"";updateFolderSelect(d.folderId);showView("editor");status("Salvo automaticamente")}
function saveEditor(){const d=docById(activeDocumentId);if(!d)return;d.title=titleInput.value.trim()||"Sem título";d.content=editor.innerHTML;d.folderId=folderSelect.value||null;d.updatedAt=Date.now();saveData();status("Salvo automaticamente");renderFolders();renderDocuments()}
$("backBtn").addEventListener("click",()=>{saveEditor();activeDocumentId=null;activeFolderId=null;showView("documents");renderAll()});
titleInput.addEventListener("input",()=>{status("Salvando...");saveEditor()});editor.addEventListener("input",()=>{status("Salvando...");saveEditor()});folderSelect.addEventListener("change",()=>{saveEditor();const f=folderById(folderSelect.value);status(f?"Salvo em: "+f.name:"Salvo sem pasta")});
document.querySelectorAll(".toolbar [data-command]").forEach(b=>b.addEventListener("click",()=>{editor.focus();if(b.dataset.command==="formatBlock")document.execCommand("formatBlock",false,b.dataset.value||"h2");else document.execCommand(b.dataset.command,false,null);saveEditor()}));
$("showAllDocumentsBtn").addEventListener("click",()=>{activeFolderId=null;showView("documents");renderDocuments()});

/* Exportação */
function exportDoc(id){const d=docById(id);if(!d){alert("Selecione um documento.");return null}return d}
function filename(s){return(s||"documento").replace(/[\\/:*?"<>|]/g,"_")}
function download(content,name,type){const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function exportTXT(id){const d=exportDoc(id);if(!d)return;const tmp=document.createElement("div");tmp.innerHTML=d.content||"";download(d.title+"\n\n"+tmp.innerText,filename(d.title)+".txt","text/plain;charset=utf-8")}
function exportDOC(id){const d=exportDoc(id);if(!d)return;const h=`<!doctype html><html><head><meta charset="UTF-8"></head><body><h1>${esc(d.title)}</h1>${d.content||""}</body></html>`;download("\ufeff"+h,filename(d.title)+".doc","application/msword")}
function exportPDF(id){const d=exportDoc(id);if(!d)return;const w=window.open("","_blank");if(!w){alert("Permita pop-ups para gerar o PDF.");return}w.document.write(`<!doctype html><html><head><meta charset="UTF-8"><title>${esc(d.title)}</title><style>body{font:16px/1.6 Arial;padding:40px;color:#222}</style></head><body><h1>${esc(d.title)}</h1>${d.content||""}</body></html>`);w.document.close();w.onload=()=>{w.focus();w.print()}}
$("exportTxtBtn").addEventListener("click",()=>exportTXT(activeDocumentId));$("exportDocBtn").addEventListener("click",()=>exportDOC(activeDocumentId));$("exportPdfBtn").addEventListener("click",()=>exportPDF(activeDocumentId));
$("exportMenuBtn").addEventListener("click",()=>$("exportMenu").classList.toggle("hidden"));document.addEventListener("click",e=>{if(!e.target.closest(".export-wrap"))$("exportMenu").classList.add("hidden")});

/* Conversor */
function updateConverter(){const s=$("converterDocument"),old=s.value;s.innerHTML='<option value="">Selecione um documento</option>';data.documents.forEach(d=>{const o=document.createElement("option");o.value=d.id;o.textContent=d.title||"Sem título";s.append(o)});if([...s.options].some(o=>o.value===old))s.value=old}
const selected=()=>$("converterDocument").value;$("converterTxtBtn").addEventListener("click",()=>exportTXT(selected()));$("converterDocBtn").addEventListener("click",()=>exportDOC(selected()));$("converterPdfBtn").addEventListener("click",()=>exportPDF(selected()));
search.addEventListener("input",()=>{if(!$("foldersView").classList.contains("hidden"))renderFolders();else if(!$("documentsView").classList.contains("hidden"))renderDocuments();else renderAll()});
function renderAll(){renderFolders();renderDocuments();updateFolderSelect(activeDocumentId?docById(activeDocumentId)?.folderId:null);updateConverter()}
renderAll();
