/* CUTNOW JS v1486 FULL - ONE FILE NAVIGATION + FILTER SYNC da */
function showToast(m){let t=document.getElementById('toast');if(t){t.innerText=m;t.classList.add('show');setTimeout(function(){t.classList.remove('show');},1800);}}
function toast(m){showToast(m);}
let curMode='post';
let homeMuted=true;
let editMuted=false;
let navStack=[],navLock=false;
function pushNav(n){if(navStack[navStack.length-1]!==n)navStack.push(n);}
function lockNav(){if(navLock)return false;navLock=true;setTimeout(function(){navLock=false;},650);return true;}
function el(id){return document.getElementById(id);}
function hideAllPages(){
  ['pageHome','pageEdit'].forEach(function(id){let p=el(id);if(p)p.classList.remove('on');});
  document.querySelectorAll('.fullPage.show').forEach(function(p){p.classList.remove('show');p.style.display='';});
  let f=el('pageEditVideoFull');if(f){f.classList.remove('show','sheet-open');f.style.display='none';}
}
function showPage(name){
  if(name==='home'){hideAllPages();let h=el('pageHome');if(h)h.classList.add('on');return;}
  if(name==='pageEdit'){hideAllPages();let p=el('pageEdit');if(p){p.classList.add('on');p.scrollTop=0;}return;}
  if(name==='upload'){
    let up=findUploadPage();if(!up)return;
    document.querySelectorAll('.fullPage.show').forEach(function(p){if(p!==up)p.classList.remove('show');});
    let pe=el('pageEdit');if(pe)pe.classList.remove('on');
    let he=el('pageHome');if(he)he.classList.remove('on');
    up.classList.add('show');up.style.display='flex';return;
  }
}
function showPageEdit(){showPage('pageEdit');}
function showHome(){showPage('home');}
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
  if(sheet){sheet.classList.remove('show','sheet');sheet.style.display='none';let f=el('pageEditVideoFull');if(f)f.classList.remove('sheet-open');return;}
  let cur=navStack.pop();
  let up=findUploadPage();
  if(cur==='upload'||(up&&up.classList.contains('show'))){
    navStack=[];pushNav('pageEdit');showPage('pageEdit');return;
  }
  let f=document.getElementById('pageEditVideoFull');
  if(cur==='editFull'||(f&&f.classList.contains('show'))){
    if(typeof closeInnerEdit==='function')closeInnerEdit();
    navStack=[];pushNav('pageEdit');showPage('pageEdit');return;
  }
  navStack=[];showPage('home');
}
function goSelectNext(){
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
  navStack=[];pushNav('pageEdit');showPage('pageEdit');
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
function openFull(id){
  let low=(id||'').toLowerCase();
  let isUpload=low.indexOf('upload')>-1||low.indexOf('share')>-1||low.indexOf('publish')>-1||low.indexOf('caption')>-1||low.indexOf('post')>-1;
  if(isUpload){goUploadPage();return;}
  if(id==='pageEditVideoFull'){goEditPage();return;}
  let isSheet=['pageaudiofull','pagetextfull','pagevoicefull','pagestickerfull','pagefilterfull','evvolpanel'].includes(low);
  let f=document.getElementById('pageEditVideoFull');
  let editing=f&&(f.classList.contains('show')||f.style.display==='flex');
  if(isSheet&&!editing){
    goEditPage();
    setTimeout(function(){if(typeof openBottomSheet==='function')openBottomSheet(id);},380);
    return;
  }
  if(editing&&typeof openBottomSheet==='function'){openBottomSheet(id);return;}
  let p=document.getElementById(id);if(p)p.classList.add('show');
}
function closeFull(){goBack();}
function goEditPage(){
  if(!lockNav())return;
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
  if(!lockNav())return;
  let up=findUploadPage();
  if(up&&up.classList.contains('show'))return;
  stopAllSound();
  let ev=document.getElementById('editVid');if(ev)ev.pause();
  let evv=document.getElementById('evVid');if(evv)evv.pause();
  navStack=navStack.filter(function(x){return x!=='editFull';});
  if(!up){showPage('home');toast('Upload page illa da - HTML la pageUpload id anuppu da');return;}
  /* v1486 FIX da - filter Reels ku apdiye pogum da, thappana B&W aagadhu da */
  let _curF='';
  let _src=document.getElementById('evVid')||document.getElementById('editVid');
  if(_src)_curF=_src.style.filter||'';
  let _upVid=up.querySelector('video'); if(_upVid&&_curF)_upVid.style.filter=_curF;
  pushNav('upload');showPage('upload');
  toast('Upload page vandhuduchu da');
}
window.goEditPage=goEditPage;
window.goUploadPage=goUploadPage;
window.goBack=goBack;
window.showPage=showPage;
window.showPageEdit=showPageEdit;
function setFilter(f,btn){
  /* v1486 FIX da - veliya, ulla, rendu video kum ore filter dhaan da */
  ['editVid','editImg','evVid','evImg'].forEach(function(id){let e=document.getElementById(id);if(e)e.style.filter=f;});
  document.querySelectorAll('#filterRowFull button').forEach(function(b){b.classList.remove('sel');});
  if(btn)btn.classList.add('sel');
}
function setFont(btn){document.querySelectorAll('#tfFontRow button').forEach(function(b){b.classList.remove('sel');});if(btn)btn.classList.add('sel');}
function applyText(){closeFull();}
function searchSong(q){stopAllSound();}
window.addEventListener('load',function(){
  setTimeout(function(){setMode('post');},150);
  let v=document.getElementById('pvVid');
  if(v){v.muted=true;v.addEventListener('play',()=>{let p=document.getElementById('homePlay');if(p)p.style.opacity='0';});v.addEventListener('pause',()=>{let p=document.getElementById('homePlay');if(p)p.style.opacity='1';});}
});
