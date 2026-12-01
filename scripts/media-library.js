'use strict';
// Secrets live only in the mounted project panel's memory.
class MediaLibrary extends HTMLElement {
  connectedCallback() {
    this.project=this.getAttribute('project');
    this.aborter=new AbortController();
    this.urls=new Set();
    this.innerHTML='<section class="panel"><h2>Private media</h2><p role="status">Checking media service…</p><div class="privateControls"></div><div class="privateItems stack"></div></section>';
    this.setup().catch(()=>this.message('Could not load media settings.'));
  }
  disconnectedCallback() {
    this.lock();
    this.aborter.abort();
  }
  lock() {
    this.key='';
    this.session?.abort();
    this.session=new AbortController();
    this.request?.abort();
    for(const url of this.urls) URL.revokeObjectURL(url);
    this.urls.clear();
    this.querySelector('.privateItems')?.replaceChildren();
  }
  message(value){this.querySelector('[role=status]').textContent=value;}
  async setup() {
    const response=await fetch('content/media-service.json',{signal:this.aborter.signal,cache:'no-cache'});
    if(!response.ok)throw Error('Configuration unavailable');
    const {apiOrigin}=await response.json();
    const local=['127.0.0.1','localhost'].includes(location.hostname);
    if(!apiOrigin && !local){this.message('Private uploads are awaiting hosted storage setup.');return}
    const origin=new URL(apiOrigin || 'http://127.0.0.1:8789');
    if(origin.protocol!=='https:'&&!(local && origin.hostname==='127.0.0.1'))throw Error('Invalid media service');
    this.base=origin.origin+'/v1/projects/'+encodeURIComponent(this.project)+'/media';
    this.login();
  }
  login(){
    this.lock();
    this.message('Use a project access key to open your private library.');
    const controls=this.querySelector('.privateControls');
    controls.innerHTML='<form class="contentActions"><label>Project key <input type="password" autocomplete="off" required></label><button>Unlock library</button></form>';
    controls.querySelector('form').onsubmit=async ev=>{
      ev.preventDefault();const input=controls.querySelector('input');this.key=input.value.trim();input.value='';
      try{const items=await this.api('');this.controls();this.draw(items);this.message('Private library unlocked.')}
      catch(err){this.key='';this.message(err.message)}
    };
  }
  async api(path,method='GET',data){
    const headers={Authorization:'Bearer '+this.key};
    if(data)headers['Content-Type']='application/json';
    const r=await fetch(this.base+path,{method,headers,body:data?JSON.stringify(data):undefined,signal:this.session.signal,credentials:'omit',cache:'no-store'});
    if(!r.ok)throw Error((await r.json()).error || 'Media request failed');
    return r.status===204?null:path.endsWith('/file')?r.blob():r.json();
  }
  controls(){
    const c=this.querySelector('.privateControls');
    c.innerHTML='<form class="mediaDrop"><label>Choose or drop an image or video <input type="file" accept="image/png,image/jpeg,image/webp,video/mp4,video/webm" required></label><div class="localPreview"></div><label>Caption <input name="caption" maxlength="300" required></label><label>Approval <select name="approval"></select></label><div class="contentActions"><button>Upload</button><progress max="100" value="0" aria-label="Upload progress"></progress><button type="button" class="lock">Lock library</button></div></form>';
    const form=c.querySelector('form'),picker=form.querySelector('input[type=file]'),preview=form.querySelector('.localPreview');
    this.options(form.elements.approval,'Review required');
    let selected,previous;
    const select=file=>{
      selected=file;preview.replaceChildren();
      if(previous){URL.revokeObjectURL(previous);this.urls.delete(previous)}
      if(!file)return;
      previous=URL.createObjectURL(file);this.urls.add(previous);
      this.showFile(preview,file.type,previous,file.name);
      form.elements.caption.value=file.name.slice(0,300);
    };
    picker.onchange=()=>select(picker.files[0]);
    form.ondragover=ev=>ev.preventDefault();
    form.ondrop=ev=>{ev.preventDefault();picker.files=ev.dataTransfer.files;select(picker.files[0])};
    form.querySelector('.lock').onclick=()=>this.login();
    form.onsubmit=async ev=>{
      ev.preventDefault();if(!selected)return;
      const button=form.querySelector('button');button.disabled=true;
      const caption=form.elements.caption.value,approval=form.elements.approval.value;
      try{
        await this.upload(selected,form.querySelector('progress'),caption,approval);
        form.reset();select(null);await this.refresh();this.message('Upload saved.');
      }catch(err){this.message(err.message);try{await this.refresh()}catch{}}
      finally{button.disabled=false}
    };
  }
  upload(file,progress,caption,approval){
    return new Promise((resolve,reject)=>{
      const x=new XMLHttpRequest();this.request=x;x.open('POST',this.base);
      x.setRequestHeader('Authorization','Bearer '+this.key);x.setRequestHeader('Content-Type',file.type || 'application/octet-stream');x.responseType='json';
      x.setRequestHeader('X-Nexus-Caption',encodeURIComponent(caption));x.setRequestHeader('X-Nexus-Approval',approval);
      x.upload.onprogress=ev=>{if(ev.lengthComputable)progress.value=100*ev.loaded/ev.total};
      x.onload=()=>x.status===201?resolve(x.response.id):reject(Error(x.response?.error || 'Upload failed'));
      x.onerror=()=>reject(Error('Upload connection failed'));x.onabort=()=>reject(Error('Upload canceled'));x.send(file);
    });
  }
  options(select,selected){
    for(const value of ['Review required','Approved reference','Exploratory','Superseded'])select.add(new Option(value,value,false,value===selected));
  }
  showFile(container,mime,url,title){
    const el=document.createElement(mime.startsWith('video/')?'video':'img');el.className='asset';el.src=url;
    if(el.tagName==='VIDEO'){el.controls=true;el.playsInline=true}else el.alt=title;
    container.replaceChildren(el);
  }
  async refresh(){const signal=this.session.signal;const items=await this.api('');if(!signal.aborted && this.isConnected && this.key)this.draw(items);}
  draw(items){
    const list=this.querySelector('.privateItems');
    for(const el of list.querySelectorAll('[src^="blob:"]')){URL.revokeObjectURL(el.src);this.urls.delete(el.src)}
    list.replaceChildren();
    if(!items.length){list.textContent='No private uploads yet.';return}
    for(const item of items){
      const card=document.createElement('article');card.className='panel';
      card.innerHTML='<h3></h3><p class="meta"></p><div class="mediaPreview"></div><div class="contentActions"><button class="open">View</button><button class="edit">Edit</button><button class="remove">Delete</button></div>';
      card.querySelector('h3').textContent=item.caption;card.querySelector('.meta').textContent=item.approval+' · '+item.mime;
      const run=fn=>async()=>{try{await fn()}catch(err){this.message(err.message)}};
      card.querySelector('.open').onclick=run(async()=>{
        const blob=await this.api('/'+item.id+'/file');if(!card.isConnected||!this.key)return;
        const url=URL.createObjectURL(blob);this.urls.add(url);const preview=card.querySelector('.mediaPreview');
        this.showFile(preview,item.mime,url,item.caption);
        const dl=document.createElement('a');dl.href=url;dl.download=item.caption;dl.textContent='Download original';preview.append(dl);
        card.querySelector('.open').hidden=true;
      });
      card.querySelector('.remove').onclick=run(async()=>{
        if(!confirm('Delete this private media file?'))return;
        await this.api('/'+item.id,'DELETE');await this.refresh();this.message('File deleted.');
      });
      card.querySelector('.edit').onclick=()=>{
        if(card.querySelector('form'))return;
        const f=document.createElement('form');f.className='contentActions';
        f.innerHTML='<label>Caption <input required maxlength="300"></label><label>Approval <select></select></label><button>Save</button>';
        f.querySelector('input').value=item.caption;this.options(f.querySelector('select'),item.approval);card.append(f);
        f.onsubmit=ev=>{ev.preventDefault();run(async()=>{await this.api('/'+item.id,'PATCH',{caption:f.querySelector('input').value,approval:f.querySelector('select').value});await this.refresh();this.message('Changes saved.')})()};
      };list.append(card);
    }
  }
}
customElements.define('private-media',MediaLibrary);
