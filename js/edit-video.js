/* PIXORO EDIT-VIDEO.JS - v1395 da
   Ulla Edit page ku mattum dhaan da
   Video Cut / Speed / Volume / Add Reel / Cover - ellaam kaiya vachu dhaan da, slider illa da */
let trimStart=0, trimEnd=15, trimDur=15, curSpeed=1, curVol=1;
let trimClips=[];

function fmtT(s){ s=Math.max(0,Math.floor(s||0)); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); }
function evVideo(){ return document.getElementById('evVid')||document.getElementById('editVid'); }

function updateTrimUI(){
  let strip=document.getElementById('trimStrip'); if(!strip)return;
  let W=strip.clientWidth||300;
  if(!trimDur||trimDur<=0)trimDur=15;
  let l=(trimStart/trimDur)*W, r=(trimEnd/trimDur)*W;
  let hl=document.getElementById('trimHandleL'), hr=document.getElementById('trimHandleR');
  let dl=document.getElementById('trimDimL'), dr=document.getElementById('trimDimR');
  let ph=document.getElementById('trimPlayhead');
  if(hl)hl.style.left=l+'px';
  if(hr)hr.style.right=Math.max(0,W-r)+'px';
  if(dl)dl.style.width=l+'px';
  if(dr)dr.style.width=Math.max(0,W-r)+'px';
  if(ph&&evVideo())ph.style.left=((evVideo().currentTime||0)/trimDur*W)+'px';
  let a=document.getElementById('trimStartTxt'), b=document.getElementById('trimEndTxt'), c=document.getElementById('trimDurTxt');
  if(a)a.innerText=fmtT(trimStart);
  if(b)b.innerText=fmtT(trimEnd);
  if(c)c.innerText=fmtT(Math.max(0,trimEnd-trimStart));
}

function initTrimDrag(){
  let strip=document.getElementById('trimStrip'); if(!strip||strip.dataset.init)return; strip.dataset.init='1';
  let mode=null;
  function posFromEvent(e){
    let r=strip.getBoundingClientRect();
    let x=(e.touches?e.touches[0].clientX:e.clientX)-r.left;
    x=Math.max(0,Math.min(r.width,x));
    return x/r.width*trimDur;
  }
  strip.addEventListener('touchstart',e=>{
    let x=e.touches[0].clientX;
    let hl=document.getElementById('trimHandleL'), hr=document.getElementById('trimHandleR');
    let hlr=hl?hl.getBoundingClientRect():null, hrr=hr?hr.getBoundingClientRect():null;
    if(hlr&&Math.abs(x-hlr.left)<40)mode='L';
    else if(hrr&&Math.abs(x-hrr.left)<40)mode='R';
    else{ mode='S'; let v=evVideo(); if(v){v.currentTime=posFromEvent(e); updateTrimUI();} }
  },{passive:true});
  strip.addEventListener('touchmove',e=>{
    if(!mode||mode==='S')return;
    e.preventDefault();
    let t=posFromEvent(e);
    if(mode==='L')trimStart=Math.max(0,Math.min(t,trimEnd-0.5));
    if(mode==='R')trimEnd=Math.min(trimDur,Math.max(t,trimStart+0.5));
    updateTrimUI();
  },{passive:false});
  strip.addEventListener('touchend',()=>{
    let v=evVideo();
    if(v){ v.currentTime=trimStart; v.playbackRate=curSpeed; v.play().catch(()=>{}); }
    mode=null;
    updateTrimUI();
  });
  // Mouse support um da, laptop la test panna
  strip.addEventListener('mousedown',e=>{
    let hl=document.getElementById('trimHandleL'), hr=document.getElementById('trimHandleR');
    let hlr=hl?hl.getBoundingClientRect():null, hrr=hr?hr.getBoundingClientRect():null;
    if(hlr&&Math.abs(e.clientX-hlr.left)<40)mode='L';
    else if(hrr&&Math.abs(e.clientX-hrr.left)<40)mode='R';
    else{mode='S'; let v=evVideo(); if(v)v.currentTime=posFromEvent(e);}
  });
  window.addEventListener('mousemove',e=>{
    if(!mode||mode==='S')return;
    let t=posFromEvent(e);
    if(mode==='L')trimStart=Math.max(0,Math.min(t,trimEnd-0.5));
    if(mode==='R')trimEnd=Math.min(trimDur,Math.max(t,trimStart+0.5));
    updateTrimUI();
  });
  window.addEventListener('mouseup',()=>{mode=null;});
}

function onTrimReady(dur){
  trimDur=dur&&dur>0?dur:15;
  trimStart=0; trimEnd=trimDur;
  initTrimDrag();
  updateTrimUI();
  let v=evVideo();
  if(v){
    v.playbackRate=curSpeed;
    v.ontimeupdate=()=>{
      updateTrimUI();
      if(v.currentTime>=trimEnd){ v.currentTime=trimStart; }
    };
  }
}

function setSpeed(s,btn){
  curSpeed=s;
  document.querySelectorAll('.fBtn').forEach(b=>{ if((b.innerText||'').includes('x'))b.classList.remove('sel'); });
  if(btn)btn.classList.add('sel');
  let v=evVideo(); if(v)v.playbackRate=s;
}
function setVol(vv,btn){
  curVol=vv;
  document.querySelectorAll('.fBtn').forEach(b=>{ let t=b.innerText||''; if(t.includes('%')||t==='Mute')b.classList.remove('sel'); });
  if(btn)btn.classList.add('sel');
  let v=evVideo(); if(v){ v.volume=vv; v.muted=(vv===0); }
}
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

// Ulla Edit page open aana udane indha function ah create.js la irundhu koopdum da
function openInnerEdit(){
  let evImg=document.getElementById('evImg');
  let evVid=document.getElementById('evVid');
  if(evImg&&typeof url!=='undefined'&&url&&kind==='image'){evImg.style.display='block';evImg.src=url;}
  if(evVid&&typeof url!=='undefined'&&url&&kind==='video'){
    evVid.style.display='block'; evVid.src=url; evVid.muted=true; evVid.loop=true; evVid.playsInline=true;
    evVid.onloadedmetadata=()=>onTrimReady(evVid.duration);
    evVid.play().catch(()=>{});
  }
  let th=document.getElementById('trimThumb');
  if(th&&typeof url!=='undefined'&&url)th.src=url;
  if(typeof openFull==='function')openFull('pageEditVideoFull');
  setTimeout(()=>{ initTrimDrag(); updateTrimUI(); },80);
}

document.addEventListener('DOMContentLoaded',()=>{
  initTrimDrag();
  let v=evVideo();
  if(v){
    v.addEventListener('loadedmetadata',()=>onTrimReady(v.duration));
    v.addEventListener('timeupdate',updateTrimUI);
  }
  window.addEventListener('resize',updateTrimUI);
});
console.log('PIXORO EDIT-VIDEO v1395 TRIM DRAG LOADED');
