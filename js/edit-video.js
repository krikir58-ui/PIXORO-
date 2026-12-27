/* PIXORO EDIT-VIDEO JS v1452 FINAL da - mela thotta select illa, keela block thotta mattum select, real delete, handle drag da */
function evVideo(){return document.getElementById('evVid');}
function evImgEl(){return document.getElementById('evImg');}
function evFmt(s){if(!s||isNaN(s))s=0;return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');}
let trimStart=0,trimEnd=10,splits=[],selectedClip=-1,clips=[{start:0,end:10}];
let evGain=null,evCtx=null,isDragging=false,isProgrammatic=false,evScrollTimer=null,thumbsDone=false,wasTimeSaved=0,lastSync=0,syncRaf=0;
let deletedRanges=[],lastDeleted=null;
function stopOtherSounds(){let a=document.getElementById('pvVid');if(a){a.pause();a.muted=true;}let b=document.getElementById('editVid');if(b)b.pause();document.querySelectorAll('audio').forEach(x=>x.pause());}
function setEvVolume(v){let vid=evVideo();if(!vid)return;let g=v/100;try{if(!evCtx){evCtx=new (window.AudioContext||window.webkitAudioContext)();let src=evCtx.createMediaElementSource(vid);evGain=evCtx.createGain();src.connect(evGain);evGain.connect(evCtx.destination);}if(evCtx.state==='suspended')evCtx.resume();if(evGain)evGain.gain.value=g;vid.volume=Math.min(1,g);}catch(e){vid.volume=Math.min(1,g);}let t=document.getElementById('evVolTxt');if(t)t.innerText=v+'%';}
function showVolPanel(){let p=document.getElementById('evVolPanel');if(p)p.style.display='block';}
function hideVolPanel(){let p=document.getElementById('evVolPanel');if(p)p.style.display='none';}
function setBottomMode(mode){let normal=document.getElementById('normalTools');let clip=document.getElementById('clipTools');if(mode==='clip'){if(normal)normal.style.display='none';if(clip){clip.classList.add('show');clip.style.display='flex';}}else{if(normal)normal.style.display='flex';if(clip){clip.classList.remove('show');clip.style.display='none';}}}
function getScrollTime(){let sc=document.getElementById('trimScroll'),v=evVideo();if(!sc||!v||!v.duration)return v?v.currentTime||0:0;let t=sc.scrollLeft/64;return Math.max(0,Math.min(v.duration,t));}
function movePlayhead(t){}
function setBubble(t){let b=document.getElementById('evBubble');if(b)b.innerText=Math.round(t||0)+'s';}
function findClipIndex(t){let v=evVideo();let dur=v&&v.duration?v.duration:trimEnd;let pts=[0];splits.slice().sort((a,b)=>a-b).forEach(x=>{if(x>0.1&&x<dur-0.1)pts.push(x);});pts.push(dur);for(let i=0;i<pts.length-1;i++){if(t>=pts[i]&&t<pts[i+1])return i;}return Math.max(0,pts.length-2);}
function isDeleted(t){return deletedRanges.some(r=>t>=r.start&&t<r.end);}
function selectClip(i,el){
  let idx=(typeof i==='number'?i:0);
  let w=document.getElementById('evWrap');
  if(selectedClip===idx){deselectClip();return;}
  selectedClip=idx;
  if(w)w.classList.remove('selected');
  renderClips();setBottomMode('clip');
}
function deselectClip(){
  selectedClip=-1;
  let w=document.getElementById('evWrap');if(w)w.classList.remove('selected');
  let s=document.getElementById('trimStrip');if(s)s.classList.remove('selected');
  renderClips();setBottomMode('normal');
}
function openInnerEdit(){
  stopOtherSounds();deselectClip();
  let f=document.getElementById('pageEditVideoFull');if(!f)return;
  f.classList.add('show');
  let src=document.getElementById('editVid'),dst=evVideo(),img=evImgEl(),eimg=document.getElementById('editImg');
  trimStart=0;splits=[];deletedRanges=[];lastDeleted=null;clips=[{start:0,end:10}];thumbsDone=false;
  let sc=document.getElementById('trimScroll');if(sc)sc.scrollLeft=0;
  setBubble(0);
  if(src&&(src.currentSrc||src.src)){dst.removeAttribute('loop');dst.src=src.currentSrc||src.src;if(img)img.style.display='none';dst.style.display='block';dst.muted=false;dst.preload='auto';}
  else if(eimg&&eimg.src){if(img){img.src=eimg.src;img.style.display='block';}dst.style.display='none';}
  dst.onloadedmetadata=function(){
    trimEnd=dst.duration||(src&&src.duration)||10;clips[0].end=trimEnd;
    try{dst.currentTime=0.1;}catch(e){}
    if(sc)sc.scrollLeft=0;setBubble(0);
    updateTimeTxt();renderTrimThumbs();renderClips();setPlayBtn(false);bindTrimScroll();bindTrimHandles();
  };
  updateTimeTxt();renderTrimThumbs();renderClips();setPlayBtn(false);bindTrimScroll();bindTrimHandles();
  let w=document.getElementById('evWrap');
  if(w&&!w._touchBound2){
    w._touchBound2=true;w.style.touchAction='none';
    w.addEventListener('touchmove',function(e){e.preventDefault();},{passive:false});
    w.onclick=function(e){e.stopPropagation();};
  }
}
function closeInnerEdit(){let f=document.getElementById('pageEditVideoFull');if(f)f.classList.remove('show');let v=evVideo();if(v)v.pause();setPlayBtn(false);deselectClip();}
function setPlayBtn(p){let b=document.getElementById('evPlayBtn');if(!b)return;b.innerHTML=p?'<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><path d="M8 5v14M16 5v14"/></svg>':'<svg viewBox="0 0 24 24" fill="white" stroke="white" stroke-width="1.8"><path d="M7 4l13 8-13 8V4z"/></svg>';}
function toggleEvPlay(e){
  if(e)e.stopPropagation();
  let v=evVideo();if(!v||!(v.src||v.currentSrc))return;
  if(evCtx&&evCtx.state==='suspended')evCtx.resume();
  if(v.paused){
    let t=getScrollTime();
    if(isDeleted(t)){let r=deletedRanges.find(x=>t>=x.start&&t<x.end);if(r)t=r.end+0.01;}
    if(Math.abs((v.currentTime||0)-t)>0.05){try{v.currentTime=t;}catch(err){}}
    let s=document.getElementById('trimStartTxt');if(s)s.innerText=evFmt(t);
    setBubble(t);lastSync=0;
    v.play().catch(()=>{});
  }else{v.pause();}
}
function updateTimeTxt(){let v=evVideo();let dur=(v&&v.duration&&!isNaN(v.duration))?v.duration:trimEnd;trimEnd=dur;let st=document.getElementById('trimStartTxt'),en=document.getElementById('trimEndTxt');if(st)st.innerText=evFmt(0);if(en)en.innerText=evFmt(trimEnd);setBubble(0);}

function bindHandleDrag(h,pointIdx){
  let startX=0,startT=0,drag=false;
  h.addEventListener('pointerdown',function(e){
    drag=true;startX=e.clientX;
    let pts=[0,...splits.slice().sort((a,b)=>a-b),trimEnd];
    startT=pts[pointIdx]||0;
    try{h.setPointerCapture(e.pointerId);}catch(err){}
    e.preventDefault();e.stopPropagation();
  });
  h.addEventListener('pointermove',function(e){
    if(!drag)return;
    let nt=startT+(e.clientX-startX)/64;
    nt=Math.max(0.2,Math.min(trimEnd-0.2,nt));
    if(pointIdx>0&&pointIdx<splits.length+1){
      splits[pointIdx-1]=nt;
      splits.sort((a,b)=>a-b);
      renderClips();
    }
  });
  h.addEventListener('pointerup',function(){drag=false;});
}
function renderClips(){
  let strip=document.getElementById('trimStrip'),v=evVideo();
  if(!strip)return;
  strip.querySelectorAll('.clipSeg,.splitMark,.clipHandle,.rulerTick').forEach(el=>el.remove());
  let dur=(v&&v.duration&&!isNaN(v.duration))?v.duration:trimEnd;
  if(!dur||dur<=0)dur=10;
  let points=[0];
  splits.slice().sort((a,b)=>a-b).forEach(t=>{if(t>0.1&&t<dur-0.1)points.push(t);});
  points.push(dur);
  for(let i=0;i<points.length-1;i++){
    let seg=document.createElement('div');
    let del=isDeleted((points[i]+points[i+1])/2);
    seg.className='clipSeg'+(i===selectedClip?' sel':'')+(del?' deleted':'');
    seg.style.left=(points[i]*64)+'px';
    seg.style.width=((points[i+1]-points[i])*64)+'px';
    seg.innerText=del?'Deleted':((points[i+1]-points[i]).toFixed(1))+'s';
    strip.appendChild(seg);
  }
  splits.forEach(t=>{let m=document.createElement('div');m.className='splitMark';m.style.left=(t*64)+'px';strip.appendChild(m);});
  points.forEach(function(t,pi){
    let h=document.createElement('div');
    h.className='clipHandle';h.innerText='|';h.style.left=(t*64)+'px';
    strip.appendChild(h);
    bindHandleDrag(h,pi);
  });
  for(let s=0;s<=dur;s+=5){let r=document.createElement('div');r.className='rulerTick';r.innerText=s+'s';r.style.left=(s*64)+'px';strip.appendChild(r);}
}
function renderSplitMarks(){renderClips();}

function renderTrimThumbs(){
  let strip=document.getElementById('trimStrip'),v=evVideo();if(!strip)return;
  if(thumbsDone){renderClips();return;}
  let wasTimeSaved2=v?v.currentTime:0;
  strip.innerHTML='<div class="evHandle left" id="trimLeft">|</div><div class="evTrimSpacer"></div><div class="evHandle right" id="trimRight">|</div>';
  let dur=(v&&v.duration&&!isNaN(v.duration))?v.duration:10;
  let spacer=strip.querySelector('.evTrimSpacer');
  spacer.style.width=(dur*64)+'px';spacer.style.height='64px';
  renderClips();
  if(!v||!(v.src||v.currentSrc))return;
  let tries=[0.5,1,2,3,5];let ti=0;
  function tryDraw(){
    if(ti>=tries.length)return;
    let t=Math.min(tries[ti],Math.max(0.1,dur-0.2));ti++;
    let done=false;
    function grab(){
      if(done)return;done=true;
      try{
        let c=document.createElement('canvas');c.width=144;c.height=256;
        let x=c.getContext('2d');
        let vw=v.videoWidth||9,vh=v.videoHeight||16;
        let s=Math.min(vw/144,vh/256);let sw=144*s,sh=256*s;
        x.drawImage(v,(vw-sw)/2,(vh-sh)/2,sw,sh,0,0,144,256);
        let d=x.getImageData(0,0,144,256).data;let sum=0;
        for(let i=0;i<d.length;i+=40)sum+=d[i]+d[i+1]+d[i+2];
        let avg=sum/(d.length/40)/3;
        if(avg<8&&ti<tries.length){v.currentTime=tries[ti];setTimeout(tryDraw,300);return;}
        strip.style.backgroundImage='url('+c.toDataURL('image/jpeg',0.85)+')';
        thumbsDone=true;
        try{v.currentTime=wasTimeSaved2||0.1;}catch(e){}
        setTimeout(syncEvPlayhead,50);bindTrimHandles();renderClips();
      }catch(e){}
    }
    v.addEventListener('seeked',grab,{once:true});
    setTimeout(grab,500);
    v.currentTime=t;
  }
  if(v.readyState>=2)tryDraw();
  else v.addEventListener('loadeddata',tryDraw,{once:true});
}
function bindTrimScroll(){
  let sc=document.getElementById('trimScroll');if(!sc||sc._bound9)return;sc._bound9=true;
  sc.addEventListener('pointerdown',function(e){
    if(e.target.classList&&e.target.classList.contains('clipHandle'))return;
    isDragging=true;
    let v=evVideo();if(v&&!v.paused)v.pause();
  });
  sc.addEventListener('pointerup',function(e){
    isDragging=false;
    let v=evVideo();if(!v||!v.duration)return;
    let t=getScrollTime();
    try{v.currentTime=t;}catch(err){}
    setBubble(t);
    let s=document.getElementById('trimStartTxt');if(s)s.innerText=evFmt(t);
    let idx=findClipIndex(t+0.1);
    if(idx!==selectedClip)selectClip(idx,null);
    else selectClip(idx,null);
  });
  sc.addEventListener('scroll',function(){
    if(isProgrammatic)return;
    let v=evVideo();if(!v||!v.duration)return;
    let t=getScrollTime();
    let s=document.getElementById('trimStartTxt');if(s)s.innerText=evFmt(t);
    setBubble(t);
    clearTimeout(evScrollTimer);
    evScrollTimer=setTimeout(function(){if(v.paused){try{v.currentTime=t;}catch(e){}}},150);
  },{passive:true});
}
function bindTrimHandles(){
  let L=document.getElementById('trimLeft'),R=document.getElementById('trimRight');
  if(!L||!R||L._bound)return;L._bound=true;
}
function seekVideo(pct){let v=evVideo();if(!v||!v.duration)return;try{v.currentTime=(pct/100)*v.duration;}catch(e){}syncEvPlayhead();}
function toggleInnerSound(btn){let v=evVideo();if(!v)return;v.muted=!v.muted;if(btn)btn.classList.toggle('on',!v.muted);let b2=document.getElementById('editSoundBtn');if(b2)b2.classList.toggle('on',!v.muted);}
function toggleSpeedPop(){let p=document.getElementById('speedPop');if(!p)return;p.style.display=(p.style.display==='flex')?'none':'flex';p.style.flexWrap='wrap';}
function setSpeed(s,btn){let v=evVideo();if(v)v.playbackRate=s;document.querySelectorAll('#speedPop .fBtn').forEach(b=>b.classList.remove('sel'));if(btn)btn.classList.add('sel');let p=document.getElementById('speedPop');if(p)p.style.display='none';toast('Speed '+s+'x');}
function loadNewVideo(e){let f=e.target.files[0];if(!f)return;stopOtherSounds();let v=evVideo(),img=evImgEl();v.src=URL.createObjectURL(f);v.style.display='block';if(img)img.style.display='none';thumbsDone=false;v.onloadedmetadata=function(){trimStart=0;splits=[];deletedRanges=[];clips=[{start:0,end:10}];deselectClip();let sc=document.getElementById('trimScroll');if(sc)sc.scrollLeft=0;updateTimeTxt();renderTrimThumbs();renderClips();bindTrimScroll();bindTrimHandles();try{v.currentTime=0.1;}catch(err){}v.play().catch(()=>{});};}
function cutAtCurrent(){let v=evVideo();if(!v||!v.duration)return;let t=getScrollTime();trimStart=t;if(selectedClip>=0&&clips[selectedClip])clips[selectedClip].start=trimStart;updateTimeTxt();try{v.currentTime=trimStart;}catch(e){}toast('Cut '+evFmt(trimStart));}
function splitClip(){
  let v=evVideo();if(!v||!v.duration)return;
  let t=getScrollTime();
  if(t<0.2||t>v.duration-0.2)t=v.currentTime||0;
  if(t<0.2||t>v.duration-0.2){toast('Naduvulla vachu split pannu da');return;}
  if(splits.some(x=>Math.abs(x-t)<0.15)){toast('Inga already split iruku da');return;}
  splits.push(t);splits.sort((a,b)=>a-b);
  let pts=[0,...splits,v.duration];clips=[];
  for(let i=0;i<pts.length-1;i++)clips.push({start:pts[i],end:pts[i+1]});
  selectedClip=findClipIndex(t+0.1);
  renderClips();
  setBottomMode('clip');toast('Split '+evFmt(t)+' - Clip '+(selectedClip+1)+' select aayiduchu da');
}
function deleteClip(){
  if(selectedClip<0){toast('Keela clip ah thodu da');return;}
  let v=evVideo();let dur=v&&v.duration?v.duration:trimEnd;
  let pts=[0,...splits.slice().sort((a,b)=>a-b),dur];
  let start=pts[selectedClip],end=pts[selectedClip+1];
  deletedRanges.push({start:start,end:end});
  lastDeleted={start:start,end:end};
  renderClips();
  toast('Real delete aayiduchu da - Undo thotta thirumba varum da');
}
function undoDeleteReal(){
  if(!lastDeleted){toast('Delete pannadhu illa da');return;}
  deletedRanges=deletedRanges.filter(r=>!(Math.abs(r.start-lastDeleted.start)<0.01&&Math.abs(r.end-lastDeleted.end)<0.01));
  lastDeleted=null;
  renderClips();
  toast('Clip thirumba vandhuduchu da');
}
function syncEvPlayhead(){
  let v=evVideo();if(!v||!v.duration)return;
  let del=deletedRanges.find(r=>v.currentTime>=r.start&&v.currentTime<r.end);
  if(del&&!v.paused){try{v.currentTime=del.end+0.01;}catch(e){}return;}
  let now=Date.now();
  if(now-lastSync<50)return;
  lastSync=now;
  if(syncRaf)return;
  syncRaf=requestAnimationFrame(function(){
    syncRaf=0;
    let st=document.getElementById('trimStartTxt');if(st)st.innerText=evFmt(v.currentTime||0);
    let en=document.getElementById('trimEndTxt');if(en)en.innerText=evFmt(v.duration||trimEnd||10);
    setBubble(v.currentTime||0);
    if(isDragging)return;
    let sc=document.getElementById('trimScroll');if(!sc)return;
    let target=(v.currentTime||0)*64;
    if(Math.abs(sc.scrollLeft-target)>1){
      isProgrammatic=true;
      sc.scrollLeft=target;
      setTimeout(function(){isProgrammatic=false;},30);
    }
  });
}
window.addEventListener('load',function(){
  let v=evVideo();if(!v)return;
  v.addEventListener('play',function(){setPlayBtn(true);});
  v.addEventListener('pause',function(){setPlayBtn(false);});
  v.addEventListener('timeupdate',syncEvPlayhead);
  v.addEventListener('ended',function(){try{v.currentTime=0.1;}catch(e){}v.pause();setPlayBtn(false);});
  v.addEventListener('loadedmetadata',function(){updateTimeTxt();renderTrimThumbs();renderClips();bindTrimScroll();bindTrimHandles();});
});
