/* PIXORO EDIT-VIDEO.JS - v1407 FINAL FULL da
   Pixoro style: naduvula chinna video, keela timeline thumbs left pogum,
   nadu line fix, mela chinna time ruler, kaiya vachu thallalam da */
let trimStart=0, trimEnd=15, trimDur=15, curSpeed=1, curVol=1;
let trimClips=[];

function fmtT(s){ s=Math.max(0,Math.floor(s||0)); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); }
function evVideo(){ return document.getElementById('evVid'); }

function captureTrimThumb(){
  let v=evVideo(), th=document.getElementById('trimThumb');
  if(!v||!th||!v.videoWidth)return;
  try{ let c=document.createElement('canvas'); c.width=320; c.height=180;
    c.getContext('2d').drawImage(v,0,0,320,180); th.src=c.toDataURL('image/jpeg',0.7); }catch(e){}
}

function setPlayBtn(){
  let v=evVideo();
  let b=document.getElementById('evPlayBtn');
  if(!b||!v)return;
  if(v.paused){
    b.classList.remove('playing');
    b.innerHTML='<svg viewBox="0 0 24 24"><path d="M7 4 L19 12 L7 20 Z"/></svg>';
  } else {
    b.classList.add('playing');
    b.innerHTML='<svg viewBox="0 0 24 24"><path d="M7 4 V20"/><path d="M17 4 V20"/></svg>';
  }
}

function buildEvRuler(){
  let inner=document.getElementById('evRulerInner');
  let strip=document.getElementById('trimStrip');
  if(!inner||!strip||!trimDur)return;
  inner.innerHTML='';
  let totalW=strip.scrollWidth||strip.clientWidth||300;
  for(let t=0;t<=trimDur;t+=2.5){
    let s=document.createElement('span');
    s.innerText=(t%1===0?t.toFixed(0):t)+'s';
    s.style.left=((t/trimDur)*totalW)+'px';
    inner.appendChild(s);
  }
  inner.style.width=totalW+'px';
}

function updateTrimUI(){
  let strip=document.getElementById('trimStrip'); if(!strip)return;
  if(!trimDur||trimDur<=0)trimDur=15;
  let v=evVideo();
  if(v && strip.scrollWidth>strip.clientWidth){
    let max=strip.scrollWidth-strip.clientWidth;
    let want=(v.currentTime||0)/trimDur*max;
    if(!v.paused || strip.dataset.drag!=='1') strip.scrollLeft=want;
  }
  let ruler=document.getElementById('evRulerInner');
  if(ruler&&strip) ruler.style.transform='translateX('+(-strip.scrollLeft)+'px)';
  let a=document.getElementById('trimStartTxt'), b=document.getElementById('trimEndTxt'), c=document.getElementById('trimDurTxt');
  if(a)a.innerText=fmtT(trimStart);
  if(b)b.innerText=fmtT(trimEnd);
  if(c)c.innerText=fmtT(Math.max(0,trimEnd-trimStart));
  let cur=document.getElementById('evCur'), dur=document.getElementById('evDurTxt2');
  if(v){
    if(cur)cur.innerText=fmtT(v.currentTime||0);
    if(dur&&v.duration)dur.innerText=fmtT(v.duration||0);
  }
  setPlayBtn();
}

function initTrimDrag(){
  let strip=document.getElementById('trimStrip'); if(!strip||strip.dataset.init)return; strip.dataset.init='1';
  strip.addEventListener('scroll',()=>{
    let ruler=document.getElementById('evRulerInner');
    if(ruler) ruler.style.transform='translateX('+(-strip.scrollLeft)+'px)';
    if(strip.dataset.drag!=='1')return;
    let v=evVideo(); if(!v)return;
    let max=strip.scrollWidth-strip.clientWidth;
    if(max>0) v.currentTime=(strip.scrollLeft/max)*trimDur;
  },{passive:true});
  strip.addEventListener('touchstart',()=>{ strip.dataset.drag='1'; },{passive:true});
  strip.addEventListener('touchend',()=>{ strip.dataset.drag=''; updateTrimUI(); });
  strip.addEventListener('mousedown',()=>{ strip.dataset.drag='1'; });
  window.addEventListener('mouseup',()=>{ strip.dataset.drag=''; });
}

function onTrimReady(dur){
  trimDur=dur&&dur>0?dur:15;
  trimStart=0; trimEnd=trimDur;
  initTrimDrag(); updateTrimUI();
  let v=evVideo();
  if(v){
    v.playbackRate=curSpeed;
    v.ontimeupdate=()=>{
      updateTrimUI();
      if(v.currentTime>=trimEnd){ v.currentTime=trimStart; }
    };
    v.onplay=setPlayBtn;
    v.onpause=setPlayBtn;
  }
  buildEvThumbs();
  setTimeout(buildEvRuler,300);
}

/* ===== PIXORO TIMELINE THUMBS da ===== */
function toggleEvPlay(){
  let v=evVideo(); if(!v)return;
  if(v.paused){ v.play().catch(()=>{}); } else { v.pause(); }
  setTimeout(setPlayBtn,50);
}
function buildEvThumbs(){
  let main=evVideo();
  let box=document.getElementById('trimStrip');
  if(!main||!box||!main.src||box.dataset.thumbs==='1')return;
  box.dataset.thumbs='1';
  box.querySelectorAll('img[data-th]').forEach(i=>i.remove());
  let tv=document.createElement('video');
  tv.muted=true; tv.playsInline=true; tv.preload='auto';
  tv.src=main.src;
  let frames=[0.05,0.2,0.35,0.5,0.65,0.8,0.95];
  let i=0;
  tv.onloadedmetadata=function(){ tv.currentTime=tv.duration*frames[0]; };
  tv.onseeked=function(){
    try{
      let c=document.createElement('canvas'); c.width=160; c.height=90;
      c.getContext('2d').drawImage(tv,0,0,160,90);
      let img=document.createElement('img');
      img.dataset.th='1';
      img.src=c.toDataURL('image/jpeg',0.7);
      img.style.cssText='height:42px;width:64px;object-fit:cover;flex-shrink:0';
      let old=document.getElementById('trimThumb');
      if(old && old.parentNode===box) box.insertBefore(img, old);
      else box.appendChild(img);
      if(i===0 && old) old.src=img.src;
    }catch(e){}
    i++;
    if(i<frames.length){ tv.currentTime=tv.duration*frames[i]; }
    else { tv.removeAttribute('src'); tv.load(); updateTrimUI(); buildEvRuler(); }
  };
}

/* ===== SPEED ICON KULLA POPUP da ===== */
function toggleSpeedPop(){
  let p=document.getElementById('speedPop');
  let t=document.getElementById('speedTile');
  if(!p)return;
  let show=p.style.display!=='flex';
  p.style.display=show?'flex':'none';
  if(t)t.classList.toggle('sel',show);
}
function setSpeed(s,btn){
  curSpeed=s;
  document.querySelectorAll('#speedPop .fBtn').forEach(b=>{
    b.classList.toggle('sel', parseFloat(b.dataset.speed)===s);
  });
  if(btn)btn.classList.add('sel');
  let v=evVideo(); if(v)v.playbackRate=s;
  let p=document.getElementById('speedPop'); if(p)p.style.display='none';
  let t=document.getElementById('speedTile'); if(t)t.classList.remove('sel');
}
function toggleInnerSound(btn){
  let v=evVideo(); if(!v)return;
  v.muted=!v.muted; curVol=v.muted?0:1;
  document.querySelectorAll('.soundBtn,.editSound,#soundTile').forEach(b=>b.classList.toggle('on',!v.muted));
  let sb=document.getElementById('innerSoundBtn'); if(sb)sb.classList.toggle('on',!v.muted);
  if(btn&&btn!==sb)btn.classList.toggle('on',!v.muted);
}
function setVol(vv,btn){ toggleInnerSound(btn); }

function setCoverFromTrim(){
  let v=evVideo(); if(!v||!v.videoWidth)return null;
  let c=document.createElement('canvas'); c.width=v.videoWidth; c.height=v.videoHeight;
  c.getContext('2d').drawImage(v,0,0);
  return c.toDataURL('image/jpeg',0.82);
}
function cutAtCurrent(){
  let v=evVideo(); if(!v)return;
  trimEnd=v.currentTime||trimEnd;
  updateTrimUI();
}
function splitClip(){
  let v=evVideo(); if(!v)return;
  let mid=v.currentTime||((trimStart+trimEnd)/2);
  trimClips.push({start:trimStart,end:mid},{start:mid,end:trimEnd});
  trimStart=mid; updateTrimUI();
}
function deleteClip(){
  trimStart=0; trimEnd=trimDur; trimClips=[];
  let v=evVideo(); if(v)v.currentTime=0;
  updateTrimUI();
}
function seekVideo(p){
  let v=evVideo(); if(!v||!trimDur)return;
  v.currentTime=(+p/100)*trimDur;
  updateTrimUI();
}
function closeInnerEdit(){
  let v=evVideo(); if(v)try{v.pause();}catch(e){}
  let p=document.getElementById('speedPop'); if(p)p.style.display='none';
  closeFull();
  let e=document.getElementById('editVid');
  if(e&&e.src)e.play().catch(()=>{});
}

function openInnerEdit(){
  ['editVid','pvVid','upVidPost','auVid','tfVid','voVid'].forEach(id=>{let x=document.getElementById(id); if(x)try{x.pause();}catch(e){}});
  let box=document.getElementById('trimStrip');
  if(box){ delete box.dataset.thumbs; box.querySelectorAll('img[data-th]').forEach(i=>i.remove()); box.scrollLeft=0; }
  let evImg=document.getElementById('evImg'), evVid=document.getElementById('evVid');
  let src=(typeof url!=='undefined'&&url)?url:(document.getElementById('editVid')?.src||'');
  let isVid=(typeof kind!=='undefined'&&kind==='video')||(src&&src.includes('video'));
  if(evImg&&src&&!isVid){evImg.style.display='block';evImg.src=src; let th=document.getElementById('trimThumb'); if(th)th.src=src;}
  if(evVid&&src&&isVid){
    evVid.style.display='block'; evVid.src=src; evVid.loop=true; evVid.playsInline=true;
    evVid.muted=false; evVid.volume=1; evVid.playbackRate=curSpeed;
    let sb=document.getElementById('innerSoundBtn'); if(sb)sb.classList.add('on');
    evVid.onloadedmetadata=()=>{ onTrimReady(evVid.duration); captureTrimThumb(); buildEvThumbs(); setPlayBtn(); };
    evVid.onplay=setPlayBtn; evVid.onpause=setPlayBtn;
    evVid.play().catch(()=>{ evVid.muted=true; evVid.play().catch(()=>{}); let b=document.getElementById('innerSoundBtn'); if(b)b.classList.remove('on'); });
  }
  if(typeof openFull==='function')openFull('pageEditVideoFull');
  setTimeout(()=>{ initTrimDrag(); updateTrimUI(); captureTrimThumb(); if(evVid&&evVid.duration)onTrimReady(evVid.duration); buildEvThumbs(); setPlayBtn(); buildEvRuler(); },80);
}

document.addEventListener('DOMContentLoaded',()=>{
  initTrimDrag();
  let v=evVideo();
  if(v){
    v.addEventListener('loadedmetadata',()=>onTrimReady(v.duration));
    v.addEventListener('timeupdate',updateTrimUI);
    v.addEventListener('play',setPlayBtn);
    v.addEventListener('pause',setPlayBtn);
  }
  window.addEventListener('resize',updateTrimUI);
});
console.log('PIXORO EDIT-VIDEO v1407 FINAL LOADED');
