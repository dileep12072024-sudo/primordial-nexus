'use strict';
const repo='https://github.com/dileep12072024-sudo/primordial-nexus';
const pages={
 dashboard:['Dashboard','An overview of your development workspace.','M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z'],
 plans:['Master Plan','Architecture, design decisions, and development roadmaps.','M4 4h6l2 2 2-2h6v15h-6l-2 2-2-2H4z M12 6v15'],
 prompts:['Codex Prompts','Review instructions and copy a prompt into Codex.','m8 7-5 5 5 5m8-10 5 5-5 5m-3-13-2 16'],
 assets:['Asset Library','Browse and download published project materials.','M3 4h18v16H3z m0 12 5-5 4 4 3-3 6 6 M16 8h1'],
 storyboard:['Cinematic Storyboard','Sequential frames, camera directions, and animation notes.','M3 4h18v16H3z M7 4v16m10-16v16M3 9h4m10 0h4M3 15h4m10 0h4'],
 tasks:['Development Tracker','Follow project tasks from assignment through review.','M3 4h18v16H3z M9 4v16m6-16v16'],
 communication:['Communication','Project discussions and published implementation reports.','M3 4h18v12H9l-6 5z'],
 projects:['Project stack','Open a project or create a workspace for a new one.','m12 3 10 5-10 5L2 8z m-10 9 10 5 10-5']
};
const states=['Pending','In progress','Review required','Completed'];
const $=s=>document.querySelector(s);
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=k=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="'+pages[k][2]+'"/></svg>';
function path(p) {
 if(typeof p!=='string'||! /^(content|assets)\/(?:[\w.-]+\/)*[\w.-]+$/.test(p)||p.split('/').some(x=>['.','..'].includes(x))) throw Error('Invalid repository file path');
 return p;
}
async function file(p,json=true){
 const r=await fetch(path(p),{cache:'no-cache'});
 if(!r.ok) throw Error('Could not load '+p);
 return json?r.json():r.text();
}
let projects=[], data, epoch=0;
const navLink=(p,title,cls='')=>'<a class="'+cls+'" href="'+link(p)+'">'+e(title)+'</a>';
function link(section,id=$('#project').value){return '#'+encodeURIComponent(id)+'/'+section}
const empty=msg=>'<p class="empty">'+e(msg)+'</p>';
const panel=(title,body)=>'<section class="panel"><h2>'+e(title)+'</h2>'+body+'</section>';
const pill=v=>'<span class="pill">'+e(v)+'</span>';
function row(k,title,detail,target){return '<div class="row"><span class="tile">'+icon(k)+'</span><div><a href="'+e(target)+'">'+e(title)+'</a><div class="meta">'+e(detail)+'</div></div></div>'}
function dashboard(){
 const {phase,tasks,prompts,reports,plans}=data, done=tasks.filter(t=>t.status==='Completed').length;
 const pct=tasks.length?Math.round(done/tasks.length*100):0;
 const pending=tasks.filter(t=>t.status==='Pending');
 const updates=[...reports.map(v=>({...v,k:'communication',type:'Implementation report'})),...prompts.map(v=>({...v,k:'prompts',type:'Codex prompt'})),...plans.map(v=>({...v,k:'plans',type:'Master plan'}))].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,4);
 const stat=(k,label,n,extra='')=>'<a class="stat" href="'+link(k)+'">'+icon(k)+'<span>'+label+'</span><b>'+n+'</b>'+extra+'</a>';
 return '<section class="hero"><canvas aria-hidden="true"></canvas><span class="eyebrow">CURRENT PHASE &nbsp;/&nbsp; '+e(phase.number)+'</span><h2>'+e(phase.title)+'</h2><p>'+e(phase.description)+'</p>'+navLink('plans','Open master plan','button')+'</section><div class="cards">'+stat('tasks','Project progress',pct+'%','<progress aria-label="Task completion" value="'+pct+'" max="100"></progress>')+stat('tasks','Pending tasks',pending.length)+stat('prompts','Published prompts',prompts.length)+'</div><div class="columns">'+panel('Latest updates',updates.map(x=>row(x.k,x.title,x.type+' · '+x.date,link(x.k))).join('')||empty('No updates published.'))+panel('Pending tasks',(pending.slice(0,4).map(x=>row('tasks',x.title,x.owner,link('tasks'))).join('')||empty('No pending tasks.'))+navLink('tasks','View tracker'))+'</div>';
}
// Static wireframe relief for the workspace header.
function relief(){
 const c=$('.hero canvas'); if(!c)return;
 const w=c.clientWidth,h=c.clientHeight,r=Math.min(devicePixelRatio,2);c.width=w*r;c.height=h*r;
 const ctx=c.getContext('2d');ctx.scale(r,r);
 const g=ctx.createLinearGradient(w*.43,0,w,0);g.addColorStop(0,'transparent');g.addColorStop(.27,'#77797c80');g.addColorStop(.7,'#d4d5d7b5');g.addColorStop(1,'#999a9c85');ctx.strokeStyle=g;ctx.lineWidth=.85;
 for(let j=0;j<72;j++){ctx.beginPath();for(let x=w*.42;x<=w+4;x+=3){
 const u=(x-w*.42)/(w*.58),v=j/71,peak=Math.exp(-Math.pow((u-.53-.16*Math.sin(v*4.4))/.25,2));
 const y=h*(.32+v*.91-peak*(.56+.13*Math.sin(v*3))+.09*Math.sin(8*u-3*v));if(x===w*.42)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.stroke()}
}
function markdown(s){
 return DOMPurify.sanitize(marked.parse(s),{ALLOWED_TAGS:['h1','h2','h3','h4','h5','h6','p','ul','ol','li','strong','em','code','pre','blockquote','a','hr','br','table','thead','tbody','tr','td','th','del'],ALLOWED_ATTR:['href','title','start'],ALLOWED_URI_REGEXP:/^(?:https?:\/\/|#|(?:content|assets)\/)/i});
}
async function docs(items){
 const docs=await Promise.all(items.map(async v=>panel(v.title,'<p class="meta">'+e(v.date)+'</p><div class="doc">'+markdown(await file(v.file,false))+'</div>')));
 return docs.join('')||empty('No documents published.');
}
function media(a){
 const src=e(path(a.file));
 const preview=a.type==='image'?'<button class="mediaBtn" data-image="'+src+'" data-title="'+e(a.title)+'" aria-label="View '+e(a.title)+' fullscreen"><img class="asset" loading="lazy" src="'+src+'" alt="'+e(a.title)+'"></button>':a.type==='audio'?'<audio controls preload="none" src="'+src+'"></audio>':'';
 return preview+'<div class="contentActions"><a class="button" href="'+src+'" download>Download file</a></div>';
}
function assetList(category=''){
 return data.assets.filter(x=>!category||x.category===category).map(x=>panel(x.title,pill(x.category)+'<p>'+e(x.description)+'</p>'+media(x))).join('')||empty('No assets published.');
}
async function view(k){
 if(k==='dashboard')return dashboard();
 if(k==='plans')return docs(data.plans);
 if(k==='projects')return panel('Projects',projects.map(p=>row('projects',p.name,'Project workspace',link('dashboard',p.id))).join('')+'<a class="button" href="'+repo+'/actions/workflows/create-project.yml">Create project on GitHub</a>');
 if(k==='assets')return '<private-media project="'+e($('#project').value)+'"></private-media><label>Category &nbsp;<select id="filter"><option value="">All categories</option>'+[...new Set(data.assets.map(a=>a.category))].map(c=>'<option>'+e(c)+'</option>').join('')+'</select></label><div id="library" class="stack">'+assetList()+'</div>';
 if(k==='storyboard')return data.storyboard.map((f,i)=>panel((i+1)+'. '+f.title,'<p>'+e(f.description)+'</p>'+media({...f,type:'image'})+'<dl><dt>CAMERA</dt><dd>'+e(f.camera)+'</dd><dt>ANIMATION</dt><dd>'+e(f.animation)+'</dd></dl>')).join('')||empty('No storyboard frames published.');
 if(k==='tasks')return '<div class="board">'+states.map(status=>panel(status,data.tasks.filter(t=>t.status===status).map(t=>'<article><strong>'+e(t.title)+'</strong><p class="meta">'+e(t.owner)+'</p></article>').join('')||empty('No tasks.'))).join('')+'</div>';
 if(k==='prompts')return data.prompts.map((p,i)=>panel(p.title,'<p class="meta">Phase '+e(p.phase)+' · '+e(p.date)+'</p><p>'+e(p.description)+'</p><pre>'+e(p.prompt)+'</pre><div class="contentActions"><button data-copy="'+i+'">Copy prompt</button>'+pill(p.status)+'</div>')).join('')||empty('No prompts published.');
 return panel('GitHub discussions',data.discussions.map(d=>row('communication',d.title,'Issue #'+Number(d.issue),repo+'/issues/'+Number(d.issue))).join('')+'<a class="button" href="'+repo+'/issues">Open GitHub Issues</a>')+'<h2>Implementation reports</h2>'+await docs(data.reports);
}
async function render(){
 const turn=++epoch;
 try{
 $('#app').innerHTML='<p role="status">Loading workspace…</p>';
 if(!projects.length)projects=await file('content/projects.json');
 if(!projects.length){$('#app').innerHTML=empty('No projects registered.');return}
 const [id,section]=location.hash.slice(1).split('/');
 const project=projects.find(p=>p.id===id)||projects[0], k=Object.hasOwn(pages,section)?section:(id==='projects'?'projects':'dashboard');
 $('#project').innerHTML=projects.map(p=>'<option value="'+e(p.id)+'">'+e(p.name)+'</option>').join('');$('#project').value=project.id;
 $('.addProject').href=link('projects');
 $('nav').innerHTML=Object.keys(pages).filter(v=>v!=='projects').map(v=>'<a '+(v===k?'aria-current="page" class="active"':'')+' href="'+link(v)+'">'+icon(v)+e(pages[v][0])+'</a>').join('');
 $('#crumb').textContent=pages[k][0];document.title=pages[k][0]+' · Primordial Nexus';
 const m=await file(project.manifest);
 const [prompts,taskFiles,storyboard]=await Promise.all(['prompts','tasks','storyboard'].map(group=>Promise.all(m[group].map(p=>file(p)))));
 if(turn!==epoch)return;
 data={...m,prompts,tasks:taskFiles.flat(),storyboard};
 const body=await view(k);if(turn!==epoch)return;
 $('#app').innerHTML='<h1>'+e(pages[k][0])+'</h1><p class="sub">'+e(pages[k][1])+'</p><div class="stack">'+body+'</div>';
 relief();window.scrollTo(0,0);
 }catch(err){if(turn===epoch)$('#app').innerHTML='<h1>Workspace unavailable</h1><p>'+e(err.message)+'</p><button id="retry">Retry</button>'}
}
function sidebar(){const mobile=matchMedia('(max-width:700px)').matches;$('#toggle').setAttribute('aria-expanded',String(mobile?document.body.classList.contains('mobileOpen'):!document.body.classList.contains('collapsed')))}
$('#toggle').onclick=()=>{document.body.classList.toggle(matchMedia('(max-width:700px)').matches?'mobileOpen':'collapsed');sidebar();relief()};
$('#project').onchange=ev=>{location.hash=link('dashboard',ev.target.value)};
$('#app').onchange=ev=>{if(ev.target.id==='filter')$('#library').innerHTML=assetList(ev.target.value)};
$('#app').onclick=async ev=>{
 const b=ev.target.closest('button');if(!b)return;
 if(b.id==='retry')return render();
 if(b.hasAttribute('data-copy')){try{await navigator.clipboard.writeText(data.prompts[Number(b.dataset.copy)].prompt);$('#toast').textContent='Prompt copied'}catch{$('#toast').textContent='Select the prompt text and copy it manually.'}setTimeout(()=>$('#toast').textContent='',2500)}
 if(b.dataset.image){$('#large').src=b.dataset.image;$('#large').alt=b.dataset.title;$('#viewer').showModal()}
};
$('#close').onclick=()=>$('#viewer').close();
addEventListener('resize',()=>{sidebar();relief()});addEventListener('hashchange',()=>{document.body.classList.remove('mobileOpen');sidebar();render()});sidebar();render();
