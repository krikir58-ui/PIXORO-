/* CUTNOW JS v1484 FULL - Instagram back stack da */
function showToast(m){let t=document.getElementById('toast');if(t){t.innerText=m;t.classList.add('show');setTimeout(function(){t.classList.remove('show');},1800);}}
function toast(m){showToast(m);}
let curMode='post';
let homeMuted=true;
let editMuted=false;
let navStack=[],navLock=false;
function pushNav(n){if(navStack[navStack.length-1]!==n)navStack.push(n);}
function showPageEdit(){
  let hp=document.getElementById('pageHome');
  let ep=document.getElementById('pageEdit');
  if(hp)hp.classList.remove('on');
  if(ep){ep.classList.add('on');ep.scrollTop=0;}
}
function showHome(){
  let hp=document.getElementById('pageHome');
  let ep=document.getElementById('pageEdit');
  if(ep)ep.classList.remove('on');
  if(hp)hp.classList.add('on');
}
function stopAllSound(){
  let hv=document.getElementById('pvVid');
  if(hv){hv.pause();hv.muted=true;}
  document.querySelectorAll('audio').forEach(a=>a.pause());
}
function setMode(m){
  if(!m)return;
  if(typeof m!=='string')m=m.dataset.mode||'post';
  curMode=m;
  document.querySelectorAll('.modePill button').forEach(function(b){b.classList.toggle('on',b.dataset.mode===m);});
  let gp=document.getElementById('galPreview');
  if(gp){gp.classList.remove('post','story','reels');gp.classList.add(m);}
  let ind=document.getElementById('modeInd');
  let btn=document.querySelector('.modePill button[data-mode="'+m+'"]');
  if(ind&&btn){ind.style.width=btn.offsetWidth+'px';ind.style.transform='translateX('+btn.offsetLeft+'px)';}
  let t=document.getElementById('homeTitle');
  if(t)t.innerText=m==='post'?'New post':m==='story'?'Story':'Reels';
}
function goBack(){
  stopAllSound();
  let sheet=document.querySelector('.fullPage.sheet.show');
  if(sheet){sheet.classList.remove('show','sheet');sheet.style.display='none';return;}
  let cur=navStack.pop();
  let up=findUploadPage();
  if(cur==='upload'||(up&&up.classList.contains('show'))){
    if(up){up.classList.remove('show');up.style.display='none';}
    navStack=[];pushNav('pageEdit');showPageEdit();return;
  }
  let f=document.getElementById('pageEditVideoFull');
  if(cur==='editFull'||(f&&f.classList.contains('show'))){
    if(typeof closeInnerEdit==='function')closeInnerEdit();
    else{f.classList.remove('show');f.style.display='none';navStack=[];pushNav('pageEdit');showPageEdit();}
    return;
  }
  navStack=[];showHome();
}
function goSelectNext(){
  let hp=document.getElementById('pageHome');
  let ep=document.getElementById('pageEdit');
  let img=document.getElementById('pvImg');
  let vid=document.getElementById('pvVid');
  let eimg=document.getElementById('editImg');
  let evid=document.getElementById('editVid');
  let vsrc=vid?(vid.currentSrc||vid.src||''):'';
  let isrc=img?img.src:'';
  if(vsrc && vid.style.display!=='none'){
    evid.src=vsrc;
    evid.style.display='block';
    if(eimg)eimg.style.display='none';
    evid.muted=editMuted;
    evid.onloadedmetadata=function(){ evid.play().catch(()=>{}); };
    evid.load();
  }else if(isrc){
    if(eimg)eimg.src=isrc;
    if(eimg)eimg.style.display='block';
    evid.style.display='none';
  }else{
    document.getElementById('fileMulti').click();
    return;
  }
  stopAllSound();
  navStack=[];pushNav('pageEdit');
  if(hp)hp.classList.remove('on');
  if(ep)ep.classList.add('on');
  if(ep)ep.scrollTop=0;
}
function onPick(e){
  let files=[...e.target.files];
  if(!files.length)return;
  let grid=document.getElementById('grid');
  let img=document.getElementById('pvImg');
  let vid=document.getElementById('pvVid');
  let empty=document.getElementById('pvEmpty');
  let firstDone=false;
  files.forEach(function(f,i){
    let url=URL.createObjectURL(f);
    let tile=document.createElement('div');
    if(f.type.startsWith('video')){
      let v=document.createElement('video');
      v.src=url;v.muted=true;v.playsinline=true;v.preload='metadata';
      tile.appendChild(v);
      if(i===0){
        vid.src=url;vid.style.display='block';img.style.display='none';vid.muted=true;
        vid.onloadedmetadata=function(){ if(!firstDone){firstDone=true; goSelectNext();} };
        vid.load();
      }
    }else{
      let im=document.createElement('img');
      im.src=url;
      tile.appendChild(im);
      if(i===0){
        img.src=url;img.style.display='block';vid.style.display='none';
        im.onload=function(){ if(!firstDone){firstDone=true; goSelectNext();} };
        setTimeout(function(){ if(!firstDone){firstDone=true; goSelectNext();} },400);
      }
    }
    tile.onclick=function(){
      if(f.type.startsWith('video')){
        vid.src=url;vid.style.display='block';img.style.display='none';
        vid.onloadedmetadata=function(){ goSelectNext(); };
        vid.load();
      }else{
        img.src=url;img.style.display='block';vid.style.display='none';
        goSelectNext();
      }
    };
    if(grid)grid.appendChild(tile);
  });
  if(empty)empty.style.display='none';
  e.target.value='';
}
function toggleSound(e){if(e)e.stopPropagation();homeMuted=!homeMuted;let v=document.getElementById('pvVid');if(v)v.muted=homeMuted;let b=document.getElementById('homeSoundBtn');if(b)b.classList.toggle('on',!homeMuted);}
function togglePreviewPlay(e){if(e)e.stopPropagation();let v=document.getElementById('pvVid');if(!v||!v.src)return;if(v.paused){v.play().catch(()=>{});}else{v.pause();}}
function toggleEditPlay(e){if(e)e.stopPropagation();let v=document.getElementById('editVid');if(!v||!v.src)return;if(v.paused){v.play().catch(()=>{});}else{v.pause();}}
function toggleEditSound(e){if(e)e.stopPropagation();editMuted=!editMuted;let v=document.getElementById('editVid');if(v)v.muted=editMuted;let b=document.getElementById('editSoundBtn');if(b)b.classList.toggle('on',!editMuted);}
function openFull(id){let f=document.getElementById(id);if(f)f.classList.add('show');}
function closeFull(){
  let sheets=document.querySelectorAll('.fullPage.sheet.show');
  if(sheets.length){sheets.forEach(function(p){p.classList.remove('show','sheet');p.style.display='none';});return;}
  let f=document.getElementById('pageEditVideoFull');
  if(f&&f.classList.contains('show')){goBack();return;}
  let up=findUploadPage();
  if(up&&up.classList.contains('show')){goBack();return;}
  document.querySelectorAll('.fullPage.show').forEach(function(p){p.classList.remove('show');p.style.display='';});
}
function goEditPage(){
  if(navLock)return;navLock=true;setTimeout(function(){navLock=false;},700);
  let f=document.getElementById('pageEditVideoFull');
  if(f&&f.classList.contains('show'))return;
  pushNav('editFull');
  if(typeof openInnerEdit==='function'){openInnerEdit();return;}
  navStack.pop();
  toast('Edit page varala da');
}
function findUploadPage(){
  let ids=['pageUpload','pagePost','pageShare','pagePublish','pageCaption','uploadPage','pageUploadFull'];
  for(let i=0;i<ids.length;i++){let el=document.getElementById(ids[i]);if(el)return el;}
  let all=document.querySelectorAll('.fullPage');
  for(let i=0;i<all.length;i++){
    let id=(all[i].id||'').toLowerCase();
    if(id.indexOf('upload')>-1||id.indexOf('share')>-1||id.indexOf('publish')>-1||id.indexOf('caption')>-1)return all[i];
  }
  return null;
}
function goUploadPage(){
  if(navLock)return;navLock=true;setTimeout(function(){navLock=false;},700);
  let up=findUploadPage();
  if(up&&up.classList.contains('show'))return;
  stopAllSound();
  let ev=document.getElementById('editVid');if(ev)ev.pause();
  let f=document.getElementById('pageEditVideoFull');
  if(f){f.classList.remove('show','sheet-open');f.style.display='none';}
  document.querySelectorAll('.fullPage.sheet.show').forEach(function(p){p.classList.remove('show','sheet');p.style.display='none';});
  navStack=navStack.filter(function(x){return x!=='editFull';});
  if(!up){showHome();toast('Upload page illa da - HTML la pageUpload id anuppu da');return;}
  pushNav('upload');
  document.querySelectorAll('.fullPage.show').forEach(function(p){if(p!==up)p.classList.remove('show');});
  let ep=document.getElementById('pageEdit');if(ep)ep.classList.remove('on');
  up.classList.add('show');up.style.display='flex';
  toast('Upload page vandhuduchu da');
}
window.goEditPage=goEditPage;
window.goUploadPage=goUploadPage;
window.goBack=goBack;
function setFilter(f,btn){let v=document.getElementById('editVid');let img=document.getElementById('editImg');if(v)v.style.filter=f;if(img)img.style.filter=f;document.querySelectorAll('#filterRowFull button').forEach(function(b){b.classList.remove('sel');});if(btn)btn.classList.add('sel');}
function setFont(btn){document.querySelectorAll('#tfFontRow button').forEach(function(b){b.classList.remove('sel');});if(btn)btn.classList.add('sel');}
function applyText(){closeFull();}
function searchSong(q){stopAllSound();}
window.addEventListener('load',function(){
  setTimeout(function(){setMode('post');},150);
  let v=document.getElementById('pvVid');
  if(v){v.muted=true;v.addEventListener('play',()=>{let p=document.getElementById('homePlay');if(p)p.style.opacity='0';});v.addEventListener('pause',()=>{let p=document.getElementById('homePlay');if(p)p.style.opacity='1';});}
});
