/* PIXORO EDIT-VIDEO JS v1472 FINAL da - correct ah add panniyachu da */
function evVideo(){return document.getElementById('evVid');}
function evImgEl(){return document.getElementById('evImg');}
function evFmt(s){if(!s||isNaN(s))s=0;return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');}
let trimStart=0,trimEnd=10,splits=[],selectedClip=-1,clips=[{start:0,end:10}];
let evGain=null,evCtx=null,isDragging=false,evScrollTimer=null,thumbsDone=false,wasTimeSaved=0,lastSync=0,syncRaf=0,playRaf=0,PX=64,progUntil=0,lastApply=0,lastClipKey='',thumbUrl='',lastLiveSeek=0;
let deletedRanges=[],lastDeleted=null,extraClips=[],mainSrc='',switchingSrc=false,currentProjectId='';
function getMyRoomKey(){return localStorage.getItem('pixoro_active_id')||localStorage.getItem('pixoro_auth_id')||'guest';}
function myProjectKey(){return 'pixoro_'+getMyRoomKey()+'_'+(currentProjectId||'default');}
function resetMyEditor(){
  splits=[];deletedRanges=[];extraClips=[];selectedClip=-1;lastDeleted=null;
  thumbsDone=false;thumbUrl='';lastClipKey='';lastApply=0;switchingSrc=false;lastLiveSeek=0;
  let strip=document.getElementById('trimStrip');if(strip)strip.querySelectorAll('.thumbCell').forEach(e=>e.remove());
}
function saveMyProject(){
  try{localStorage.setItem(myProjectKey(),JSON.stringify({splits:splits,deletedRanges:deletedRanges,trimEnd:trimEnd,extraClips:extraClips.filter(c=>c.src&&c.src.indexOf('http')===0)}));}catch(e){}
}
function loadMyProject(){
  try{let d=JSON.parse(localStorage.getItem(myProjectKey())||'null');if(!d)return;splits=d.splits||[];deletedRanges=d.deletedRanges||[];extraClips=d.extraClips||[];}catch(e){}
}
function stopOtherSounds(){let a=document.getElementById('pvVid');if(a){a.pause();a.muted=true;}let b=document.getElementById('editVid');if(b)b.pause();document.querySelectorAll('audio').forEach(x=>x.pause());}
function setEvVolume(v){let vid=evVideo();if(!vid)return;let g=v/100;try{if(!evCtx){evCtx=new (window.AudioContext||window.webkitAudioContext)();let src=evCtx.createMediaElementSource(vid);evGain=evCtx.createGain();src.connect(evGain);evGain.connect(evCtx.destination);}if(evCtx.state==='suspended')evCtx.resume();if(evGain)evGain.gain.value=g;vid.volume=Math.min(1,g);}catch(e){vid.volume=Math.min(1,g);}let t=document.getElementById('evVolTxt');if(t)t.innerText=v+'%';}
function showVolPanel(){let p=document.getElementById('evVolPanel');if(p)p.style.display='block';}
function hideVolPanel(){let p=document.getElementById('evVolPanel');if(p)p.style.display='none';}
function setBottomMode(mode){let normal=document.getElementById('normalTools');let clip=document.getElementById('clipTools');if(mode==='clip'){if(normal)normal.style.display='none';if(clip){clip.classList.add('show');clip.style.display='flex';}}else{if(normal)normal.style.display='flex';if(clip){clip.classList.remove('show');clip.style.display='none';}}}
function isDeleted(t){return deletedRanges.some(r=>t>=r.start&&t<r.end);}
function visibleClips(){
  let dur=trimEnd; if(!dur||dur<=0)dur=10;
  let pts=[0];splits.slice().sort((a,b)=>a-b).forEach(x=>{if(x>0.1&&x<dur-0.1)pts.push(x);});pts.push(dur);
  let out=[],off=0;
  for(let i=0;i<pts.length-1;i++){let s=pts[i],e=pts[i+1];if(isDeleted((s+e)/2))continue;out.push({start:s,end:e,off:off,idx:i});off+=e-s;}
  extraClips.forEach(function(ec){out.push({start:ec.start,end:ec.end,off:ec.insertAt,idx:100+extraClips.indexOf(ec),extra:ec});});
  out.sort(function(a,b){if(Math.abs(a.off-b.off)<0.001){if(a.extra&&!b.extra)return -1;if(!a.extra&&b.extra)return 1;}return a.off-b.off;});
  let o2=0;out.forEach(function(c){c.off=o2;o2+=c.end-c.start;});
  return {list:out,total:o2,pts:pts,dur:dur};
}
function sourceToTimeline(src){let vc=visibleClips();for(let c of vc.list){if(src>=c.start&&src<c.end&&!c.extra)return c.off+(src-c.start);if(src<c.start&&!c.extra)return c.off;}return vc.total;}
function timelineToSource(tl){let vc=visibleClips();for(let c of vc.list){if(tl>=c.off&&tl<c.off+(c.end-c.start))return c.start+(tl-c.off);if(tl<c.off)return c.start;}return vc.list.length?vc.list[vc.list.length-1].end:0;}
function clipAtTimeline(tl){let vc=visibleClips();for(let c of vc.list){if(tl>=c.off&&tl<c.off+(c.end-c.start))return c;}return vc.list[vc.list.length-1]||null;}
function activeExtraClip(v){if(!v||!v.dataset.curSrc||v.dataset.curSrc===mainSrc)return null;let vc=visibleClips();for(let c of vc.list){if(c.extra&&c.extra.src===v.dataset.curSrc)return c;}return null;}
function currentTimelinePos(v){let ex=activeExtraClip(v);if(ex)return ex.off+((v.currentTime||0)-ex.extra.start);return sourceToTimeline(v.currentTime||0);}
function vcClipForSource(src){let vc=visibleClips();for(let c of vc.list){if(!c.extra&&src>=c.start&&src<c.end)return c;}return null;}
function fastSeekTo(v,t){try{if(v.fastSeek)v.fastSeek(t);else v.currentTime=t;}catch(e){try{v.currentTime=t;}catch(e2){}}}
function applyTimelineClip(tl,force){
  let v=evVideo();if(!v)return;let c=clipAtTimeline(tl);if(!c)return;
  let key=c.extra?c.extra.src:'main'+c.idx;let now=Date.now();
  if(!force&&key===lastClipKey&&now-lastApply<90){if(c.extra)fastSeekTo(v,c.extra.start+(tl-c.off));else fastSeekTo(v,c.start+(tl-c.off));return;}
  lastApply=now;lastClipKey=key;
  if(c.extra){
    if(v.dataset.curSrc!==c.extra.src){switchingSrc=true;progUntil=Date.now()+120;v.dataset.curSrc=c.extra.src;let wasPaused=v.paused;let wantT=c.extra.start+(tl-c.off);v.src=c.extra.src;v.addEventListener('loadeddata',function h(){v.removeEventListener('loadeddata',h);fastSeekTo(v,wantT);switchingSrc=false;if(!wasPaused)v.play().catch(()=>{});});setTimeout(function(){switchingSrc=false;},400);}
    else{fastSeekTo(v,c.extra.start+(tl-c.off));}
  }else{
    if(mainSrc&&v.dataset.curSrc&&v.dataset.curSrc!==mainSrc){switchingSrc=true;progUntil=Date.now()+120;v.dataset.curSrc=mainSrc;let wasPaused=v.paused;let wantT=c.start+(tl-c.off);v.src=mainSrc;v.addEventListener('loadeddata',function h(){v.removeEventListener('loadeddata',h);fastSeekTo(v,wantT);switchingSrc=false;if(!wasPaused)v.play().catch(()=>{});});setTimeout(function(){switchingSrc=false;},400);}
    else{fastSeekTo(v,c.start+(tl-c.off));}
  }
}
function getScrollTime(){let sc=document.getElementById('trimScroll'),v=evVideo();if(!sc||!v)return v?v.currentTime||0:0;return timelineToSource(sc.scrollLeft/PX);}
function movePlayhead(t){}
function setBubble(t){}
function findClipIndex(t){let vc=visibleClips();for(let c of vc.list){if(t>=c.start&&t<c.end)return c.idx;}return vc.list.length?vc.list[vc.list.length-1].idx:0;}
function findClipIndexByTimeline(tl){let c=clipAtTimeline(tl);return c?c.idx:0;}
function selectClip(i,el){let idx=(typeof i==='number'?i:0);if(selectedClip===idx){deselectClip();return;}selectedClip=idx;renderClips();setBottomMode('clip');}
function deselectClip(){selectedClip=-1;let s=document.getElementById('trimStrip');if(s)s.classList.remove('selected');renderClips();setBottomMode('normal');}
function addTextBlock(txt,tlPos){let box=document.getElementById('textSegs');if(!box)return;let b=document.createElement('div');b.className='trackBlock txt';b.innerText=txt;b.style.left=(tlPos*PX)+'px';b.style.width='120px';box.appendChild(b);}
function addAudioBlock(name,tlPos){let box=document.getElementById('audioSegs');if(!box)return;let b=document.createElement('div');b.className='trackBlock';b.innerText=name;b.style.left=(tlPos*PX)+'px';b.style.width='140px';box.appendChild(b);}
function openInnerEdit(){
  stopOtherSounds();deselectClip();
  let f=document.getElementById('pageEditVideoFull');if(!f)return;f.classList.add('show');
  let src=document.getElementById('editVid'),dst=evVideo(),img=evImgEl(),eimg=document.getElementById('editImg');
  resetMyEditor();
  trimStart=0;clips=[{start:0,end:10}];PX=64;
  let as=document.getElementById('audioSegs');if(as)as.innerHTML='';
  let ts=document.getElementById('textSegs');if(ts)ts.innerHTML='';
  let sc=document.getElementById('trimScroll');if(sc)sc.scrollLeft=0;
  if(src&&(src.currentSrc||src.src)){mainSrc=src.currentSrc||src.src;dst.dataset.curSrc=mainSrc;dst.removeAttribute('loop');dst.src=mainSrc;if(img)img.style.display='none';dst.style.display='block';dst.muted=false;dst.preload='auto';}
  else if(eimg&&eimg.src){if(img){img.src=eimg.src;img.style.display='block';}dst.style.display='none';}
  currentProjectId='p_'+Math.abs((mainSrc||'').split('').reduce((a,c)=>a+c.charCodeAt(0),0))+'_'+getMyRoomKey().slice(0,6);
  loadMyProject();
  dst.onloadedmetadata=function(){
    if(switchingSrc)return; if(mainSrc&&dst.dataset.curSrc&&dst.dataset.curSrc!==mainSrc)return;
    trimEnd=dst.duration||(src&&src.duration)||10;clips[0].end=trimEnd;
    try{dst.currentTime=0.1;}catch(e){} if(sc)sc.scrollLeft=0;
    updateTimeTxt();renderTrimThumbs();renderClips();setPlayBtn(false);bindTrimScroll();bindTrimHandles();bindPinchZoom();
  };
  updateTimeTxt();renderTrimThumbs();renderClips();setPlayBtn(false);bindTrimScroll();bindTrimHandles();bindPinchZoom();
  let w=document.getElementById('evWrap');
  if(w){w.onclick=function(e){e.stopPropagation();deselectClip();};if(!w._touchBound3){w._touchBound3=true;w.style.touchAction='none';w.addEventListener('touchmove',function(e){e.preventDefault();},{passive:false});}}
}
function closeInnerEdit(){saveMyProject();stopPlayLoop();let f=document.getElementById('pageEditVideoFull');if(f)f.classList.remove('show');let v=evVideo();if(v)v.pause();setPlayBtn(false);deselectClip();resetMyEditor();}
function setPlayBtn(p){let b=document.getElementById('evPlayBtn');if(!b)return;b.innerHTML=p?'<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><path d="M8 5v14M16 5v14"/></svg>':'<svg viewBox="0 0 24 24" fill="white" stroke="white" stroke-width="1.8"><path d="M7 4l13 8-13 8V4z"/></svg>';}
function startPlayLoop(){
  cancelAnimationFrame(playRaf);let v=evVideo(),sc=document.getElementById('trimScroll');
  function loop(){
    if(!v||v.paused){playRaf=0;return;}
    if(switchingSrc){playRaf=requestAnimationFrame(loop);return;}
    let tl=currentTimelinePos(v);let vc=visibleClips();let cur=null;
    for(let c of vc.list){ if(tl>=c.off && tl<c.off+(c.end-c.start)) cur=c; }
    if(!cur) cur=vc.list[vc.list.length-1];
    if(cur && tl >= cur.off + (cur.end-cur.start) - 0.08){
      let idx=vc.list.indexOf(cur); let nxt=vc.list[idx+1];
      if(nxt){ let nextTl=nxt.off+0.05; progUntil=Date.now()+120; if(sc) sc.scrollLeft=nextTl*PX; applyTimelineClip(nextTl,true); setTimeout(function(){try{v.play().catch(()=>{})}catch(e){}},30); playRaf=requestAnimationFrame(loop); return; }
      else { v.pause(); setPlayBtn(false); stopPlayLoop(); return; }
    }
    if(cur && cur.extra && !activeExtraClip(v)){ applyTimelineClip(tl,true); }
    let ex=activeExtraClip(v);
    let del=deletedRanges.find(r=>v.currentTime>=r.start&&v.currentTime<r.end&&!ex);
    if(del){try{v.currentTime=del.end+0.01;}catch(e){}}
    if(sc&&!isDragging){progUntil=Date.now()+120;sc.scrollLeft=tl*PX;}
    let st=document.getElementById('trimStartTxt');if(st)st.innerText=evFmt(tl);
    playRaf=requestAnimationFrame(loop);
  }
  playRaf=requestAnimationFrame(loop);
}
function stopPlayLoop(){cancelAnimationFrame(playRaf);playRaf=0;}
function toggleEvPlay(e){
  if(e)e.stopPropagation();let v=evVideo();if(!v||!(v.src||v.currentSrc))return;
  if(evCtx&&evCtx.state==='suspended')evCtx.resume();
  if(v.paused){
    let sc=document.getElementById('trimScroll');let tl=sc?sc.scrollLeft/PX:0;let c=clipAtTimeline(tl);
    let wantSrc=c&&c.extra?c.extra.src:mainSrc;let curSrc=v.dataset.curSrc||mainSrc;
    if(curSrc!==wantSrc){applyTimelineClip(tl,true);}
    else{let wantT=c&&c.extra?c.extra.start+(tl-c.off):timelineToSource(tl);if(Math.abs((v.currentTime||0)-wantT)>0.3)fastSeekTo(v,wantT);}
    let s=document.getElementById('trimStartTxt');if(s)s.innerText=evFmt(tl);lastSync=0;setTimeout(function(){v.play().catch(()=>{});},30);
  }else{v.pause();}
}
function updateTimeTxt(){let vc=visibleClips();let st=document.getElementById('trimStartTxt'),en=document.getElementById('trimEndTxt');let v=evVideo();if(st&&v&&v.paused)st.innerText=evFmt(currentTimelinePos(v));if(en)en.innerText=evFmt(vc.total||trimEnd);}
function bindHandleDrag(h,pointIdx,tlPos){
  let startX=0,startTl=0,drag=false;
  h.addEventListener('pointerdown',function(e){drag=true;startX=e.clientX;startTl=tlPos;isDragging=true;try{h.setPointerCapture(e.pointerId);}catch(err){}e.preventDefault();e.stopPropagation();});
  h.addEventListener('pointermove',function(e){if(!drag)return;let tl=startTl+(e.clientX-startX)/PX;let nt=timelineToSource(Math.max(0,tl));nt=Math.max(0.2,Math.min(trimEnd-0.2,nt));if(pointIdx>0&&pointIdx<splits.length+1){splits[pointIdx-1]=nt;splits.sort((a,b)=>a-b);renderClips();}});
  h.addEventListener('pointerup',function(){drag=false;isDragging=false;});
  h.addEventListener('pointercancel',function(){drag=false;isDragging=false;});
}
/* ✅ v1472 FIX da - select ku mattum kuri, split ku line da */
function renderClips(){
  let strip=document.getElementById('trimStrip'),v=evVideo();if(!strip)return;
  strip.querySelectorAll('.clipSeg,.splitMark,.clipHandle,.rulerTick').forEach(el=>el.remove());
  let vc=visibleClips();let spacer=strip.querySelector('.evTrimSpacer');if(spacer)spacer.style.width=(vc.total*PX)+'px';
  let tracks=document.getElementById('evTracks');if(tracks)tracks.style.width=(vc.total*PX)+'px';
  let aud=document.getElementById('audioTrack');if(aud)aud.style.width=(vc.total*PX)+'px';
  let txt=document.getElementById('textTrack');if(txt)txt.style.width=(vc.total*PX)+'px';
  strip.style.backgroundImage='none';
  vc.list.forEach(function(c){
    let seg=document.createElement('div');seg.className='clipSeg'+(c.idx===selectedClip?' sel':'');seg.style.left=(c.off*PX)+'px';seg.style.width=((c.end-c.start)*PX)+'px';seg.style.background='transparent';seg.innerText='';strip.appendChild(seg);
    if(c.idx===selectedClip){
      let h=document.createElement('div');h.className='clipHandle';h.innerText='|';h.style.left=(c.off*PX)+'px';strip.appendChild(h);bindHandleDrag(h,c.idx,c.off);
      let h2=document.createElement('div');h2.className='clipHandle';h2.innerText='|';h2.style.left=((c.off+(c.end-c.start))*PX)+'px';strip.appendChild(h2);bindHandleDrag(h2,c.idx+1,c.off+(c.end-c.start));
    }
  });
  splits.slice().sort((a,b)=>a-b).forEach(function(pt){
    let tlPos=sourceToTimeline(pt);
    let m=document.createElement('div');m.className='splitMark';m.style.left=(tlPos*PX)+'px';strip.appendChild(m);
  });
}
function renderSplitMarks(){renderClips();}
function renderTrimThumbs(){
  let strip=document.getElementById('trimStrip'),v=evVideo();if(!strip)return;
  if(thumbsDone){renderClips();return;}
  strip.innerHTML='<div class="evHandle left" id="trimLeft">|</div><div class="evTrimSpacer"></div><div class="evHandle right" id="trimRight">|</div>';
  let spacer=strip.querySelector('.evTrimSpacer');
  spacer.style.width=(visibleClips().total*PX)+'px';spacer.style.height='64px';
  thumbsDone=true;renderClips();if(!mainSrc)mainSrc=v?v.currentSrc||v.src||'':'';if(!mainSrc)return;
  let vc=visibleClips();
  vc.list.forEach(function(c){
    let src=c.extra?c.extra.src:mainSrc;
    let count=Math.max(1,Math.floor(c.end-c.start));
    let tv=document.createElement('video');
    tv.crossOrigin='anonymous';
    tv.muted=true;tv.playsInline=true;tv.preload='auto';tv.src=src;
    let idx=0;
    function doSeek(){
      if(idx>=count){tv.src='';return;}
      let t=c.start+idx+0.4;if(t>c.end-0.2)t=c.end-0.3;if(t<0.1)t=0.1;
      let curIdx=idx;idx++;let grabbed=false;
      function grab(){
        if(grabbed)return;grabbed=true;
        try{
          let cv=document.createElement('canvas');cv.width=72;cv.height=128;
          let x=cv.getContext('2d');let vw=tv.videoWidth||9,vh=tv.videoHeight||16;
          let s=Math.min(vw/72,vh/128);let sw=72*s,sh=128*s;
          x.drawImage(tv,(vw-sw)/2,(vh-sh)/2,sw,sh,0,0,72,128);
          let el=document.createElement('div');el.className='thumbCell';
          el.style.left=((c.off+curIdx)*PX)+'px';el.style.width=PX+'px';el.style.height='64px';
          el.style.position='absolute';el.style.top='0';el.style.zIndex='1';
          el.style.backgroundImage='url('+cv.toDataURL('image/jpeg',0.7)+')';
          el.style.backgroundSize='cover';el.style.backgroundPosition='center';
          strip.appendChild(el);
        }catch(e){}
        setTimeout(doSeek,30);
      }
      tv.addEventListener('seeked',grab,{once:true});
      try{tv.currentTime=t;}catch(e){grab();}
      setTimeout(function(){if(!grabbed)grab();},600);
    }
    tv.addEventListener('loadeddata',function h(){tv.removeEventListener('loadeddata',h);doSeek();},{once:true});
    setTimeout(function(){if(tv.readyState<2){try{tv.load()}catch(e){}}},100);
  });
  setTimeout(syncEvPlayhead,50);bindTrimHandles();
}
function bindTrimScroll(){
  let sc=document.getElementById('trimScroll');if(!sc||sc._boundCapcut)return;sc._boundCapcut=true;
  let downX=0,startScroll=0,isDown=false,moved=0;
  sc.addEventListener('pointerdown',function(e){
    if(e.target.classList&&e.target.classList.contains('clipHandle'))return;
    if(e.isPrimary===false)return;
    isDown=true;downX=e.clientX;startScroll=sc.scrollLeft;isDragging=true;moved=0;
    try{sc.setPointerCapture(e.pointerId);}catch(err){}
    let v=evVideo();if(v&&!v.paused)v.pause();
    e.preventDefault();
  });
  sc.addEventListener('pointermove',function(e){
    if(!isDown)return;
    let dx=e.clientX-downX;moved=Math.abs(dx);
    sc.scrollLeft=startScroll-dx;
    let tl=sc.scrollLeft/PX;
    let s=document.getElementById('trimStartTxt');if(s)s.innerText=evFmt(tl);
    let en=document.getElementById('trimEndTxt');if(en)en.innerText=evFmt(visibleClips().total||trimEnd);
    let v=evVideo();if(!v)return;
    let c=clipAtTimeline(tl);if(!c)return;
    if(c.extra){
      if(v.dataset.curSrc!==c.extra.src){v.dataset.curSrc=c.extra.src;v.src=c.extra.src;}
      fastSeekTo(v,c.extra.start+(tl-c.off));
    }else{
      if(mainSrc&&v.dataset.curSrc!==mainSrc){v.dataset.curSrc=mainSrc;v.src=mainSrc;}
      fastSeekTo(v,timelineToSource(tl));
    }
    lastClipKey=c.extra?c.extra.src:'main'+c.idx;
  });
  function endDrag(e){
    if(!isDown)return;isDown=false;isDragging=false;
    let tl=sc.scrollLeft/PX;
    applyTimelineClip(tl,true);
    let idx=findClipIndexByTimeline(tl);
    if(moved<10){
      if(selectedClip===idx)deselectClip();
      else{selectedClip=idx;renderClips();setBottomMode('clip');}
    }else{selectedClip=idx;renderClips();setBottomMode('clip');}
    let s=document.getElementById('trimStartTxt');if(s)s.innerText=evFmt(tl);
  }
  sc.addEventListener('pointerup',endDrag);
  sc.addEventListener('pointercancel',endDrag);
  sc.addEventListener('scroll',function(){
    if(isDragging||isDown)return;
    if(switchingSrc)return;
    if(Date.now()<progUntil)return;
    let tl=sc.scrollLeft/PX;
    let s=document.getElementById('trimStartTxt');if(s)s.innerText=evFmt(tl);
    let v=evVideo();if(!v)return;
    applyTimelineClip(tl,false);
  },{passive:true});
}
function bindPinchZoom(){
  let sc=document.getElementById('trimScroll');if(!sc||sc._pinchCap)return;sc._pinchCap=true;
  let lastDist=0,centerTl=0;
  sc.addEventListener('touchstart',function(e){
    if(e.touches.length===2){
      lastDist=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
      centerTl=sc.scrollLeft/PX;
      isDragging=false;
      e.preventDefault();
    }
  },{passive:false});
  sc.addEventListener('touchmove',function(e){
    if(e.touches.length!==2||!lastDist)return;
    let d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
    if(Math.abs(d-lastDist)<4)return;
    PX=Math.max(24,Math.min(180,PX*(d/lastDist)));
    lastDist=d;
    thumbsDone=false;
    let strip=document.getElementById('trimStrip');if(strip)strip.querySelectorAll('.thumbCell').forEach(el=>el.remove());
    renderClips();renderTrimThumbs();
    progUntil=Date.now()+120;sc.scrollLeft=centerTl*PX;
    let s=document.getElementById('trimStartTxt');if(s)s.innerText=evFmt(centerTl);
    e.preventDefault();
  },{passive:false});
  sc.addEventListener('touchend',function(e){if(e.touches.length<2)lastDist=0;});
}
window.addEventListener('pointerup',function(){isDragging=false;});
window.addEventListener('pointercancel',function(){isDragging=false;});
function bindTrimHandles(){let L=document.getElementById('trimLeft'),R=document.getElementById('trimRight');if(!L||!R||L._bound)return;L._bound=true;}
function seekVideo(pct){let v=evVideo();if(!v||!v.duration)return;try{v.currentTime=(pct/100)*v.duration;}catch(e){}syncEvPlayhead();}
function toggleInnerSound(btn){let v=evVideo();if(!v)return;v.muted=!v.muted;if(btn)btn.classList.toggle('on',!v.muted);let b2=document.getElementById('editSoundBtn');if(b2)b2.classList.toggle('on',!v.muted);}
function toggleSpeedPop(){let p=document.getElementById('speedPop');if(!p)return;p.style.display=(p.style.display==='flex')?'none':'flex';p.style.flexWrap='wrap';}
function setSpeed(s,btn){let v=evVideo();if(v)v.playbackRate=s;document.querySelectorAll('#speedPop .fBtn').forEach(b=>b.classList.remove('sel'));if(btn)btn.classList.add('sel');let p=document.getElementById('speedPop');if(p)p.style.display='none';toast('Speed '+s+'x');}
function loadNewVideo(e){
  let f=e.target.files[0];if(!f)return;stopOtherSounds();let url=URL.createObjectURL(f);
  let sc=document.getElementById('trimScroll');let tlPos=sc?sc.scrollLeft/PX:0;let t=timelineToSource(tlPos);let cur=clipAtTimeline(tlPos);
  if(cur&&!cur.extra&&t>0.2&&t<trimEnd-0.2&&!splits.some(x=>Math.abs(x-t)<0.15)){splits.push(t);splits.sort((a,b)=>a-b);}
  let tmp=document.createElement('video');tmp.src=url;tmp.preload='metadata';
  tmp.onloadedmetadata=function(){
    let newClip={src:url,start:0,end:tmp.duration,insertAt:tlPos};extraClips.push(newClip);
    thumbsDone=false;let strip=document.getElementById('trimStrip');if(strip)strip.querySelectorAll('.thumbCell').forEach(el=>el.remove());
    renderClips();renderTrimThumbs();updateTimeTxt();lastClipKey='';
    let vc=visibleClips();let ec=vc.list.find(function(x){return x.extra===newClip;});let goTl=ec?ec.off+0.05:tlPos;
    switchingSrc=true;progUntil=Date.now()+120;if(sc)sc.scrollLeft=goTl*PX;
    let s=document.getElementById('trimStartTxt');if(s)s.innerText=evFmt(goTl);applyTimelineClip(goTl,true);
    toast('Video andha idathula add aayiduchu da - pazhaya video delete aagala da');
  };
}
function cutAtCurrent(){let v=evVideo();if(!v||!v.duration)return;let t=getScrollTime();trimStart=t;if(selectedClip>=0&&clips[selectedClip])clips[selectedClip].start=trimStart;updateTimeTxt();try{v.currentTime=trimStart;}catch(e){}toast('Cut '+evFmt(trimStart));}
function splitClip(){
  let sc=document.getElementById('trimScroll');if(!sc)return;let tl=sc.scrollLeft/PX;let t=timelineToSource(tl);let cur=clipAtTimeline(tl);
  if(cur&&cur.extra){toast('Indha pudhu clip la split illa da');return;}
  if(t<0.2||t>trimEnd-0.2){toast('Naduvulla vachu split pannu da');return;}
  if(splits.some(x=>Math.abs(x-t)<0.15)){toast('Inga already split iruku da');return;}
  splits.push(t);splits.sort((a,b)=>a-b);selectedClip=findClipIndexByTimeline(tl+0.1);renderClips();setBottomMode('clip');toast('Split '+evFmt(t)+' - Clip select aayiduchu da');
}
function deleteClip(){
  if(selectedClip<0){toast('Keela clip ah thodu da');return;}
  if(selectedClip>=100){let i=selectedClip-100;if(extraClips[i]){lastDeleted={extra:extraClips[i]};extraClips.splice(i,1);}selectedClip=-1;thumbsDone=false;let strip=document.getElementById('trimStrip');if(strip)strip.querySelectorAll('.thumbCell').forEach(el=>el.remove());renderClips();renderTrimThumbs();updateTimeTxt();setBottomMode('normal');toast('Clip delete aayiduchu da - Undo thotta thirumba varum da');return;}
  let dur=trimEnd;let pts=[0,...splits.slice().sort((a,b)=>a-b),dur];let start=pts[selectedClip],end=pts[selectedClip+1];
  if(start===undefined||end===undefined){toast('Clip select pannu da');return;}
  deletedRanges.push({start:start,end:end});lastDeleted={start:start,end:end};selectedClip=-1;thumbsDone=false;
  let strip=document.getElementById('trimStrip');if(strip)strip.querySelectorAll('.thumbCell').forEach(el=>el.remove());
  renderClips();renderTrimThumbs();updateTimeTxt();setBottomMode('normal');toast('Real delete aayiduchu da - Undo thotta thirumba varum da');
}
function undoDeleteReal(){
  if(lastDeleted&&lastDeleted.extra){extraClips.push(lastDeleted.extra);lastDeleted=null;thumbsDone=false;let strip=document.getElementById('trimStrip');if(strip)strip.querySelectorAll('.thumbCell').forEach(el=>el.remove());renderClips();renderTrimThumbs();updateTimeTxt();toast('Clip thirumba vandhuduchu da');return;}
  if(!lastDeleted){toast('Delete pannadhu illa da');return;}
  deletedRanges=deletedRanges.filter(r=>!(Math.abs(r.start-lastDeleted.start)<0.01&&Math.abs(r.end-lastDeleted.end)<0.01));lastDeleted=null;thumbsDone=false;
  let strip=document.getElementById('trimStrip');if(strip)strip.querySelectorAll('.thumbCell').forEach(el=>el.remove());
  renderClips();renderTrimThumbs();updateTimeTxt();toast('Clip thirumba vandhuduchu da');
}
function syncEvPlayhead(){
  let v=evVideo();if(!v)return;if(switchingSrc)return;let sc=document.getElementById('trimScroll');if(!sc)return;
  let tl=sc.scrollLeft/PX;let dispTl=tl;if(!v.paused)dispTl=currentTimelinePos(v);
  let st=document.getElementById('trimStartTxt');if(st)st.innerText=evFmt(dispTl);
  let en=document.getElementById('trimEndTxt');if(en)en.innerText=evFmt(visibleClips().total||trimEnd);
  if(v.paused||isDragging)return;progUntil=Date.now()+120;sc.scrollLeft=dispTl*PX;
}
window.addEventListener('load',function(){
  let v=evVideo();if(!v)return;
  v.addEventListener('play',function(){setPlayBtn(true);startPlayLoop();});
  v.addEventListener('pause',function(){setPlayBtn(false);stopPlayLoop();syncEvPlayhead();});
  v.addEventListener('timeupdate',syncEvPlayhead);
  v.addEventListener('ended',function(){
    if(switchingSrc){setTimeout(function(){try{v.play().catch(()=>{})}catch(e){}},60);return;}
    let sc=document.getElementById('trimScroll');
    let tl=currentTimelinePos(v);let vc=visibleClips();
    let cur=clipAtTimeline(tl);let idx=cur?vc.list.indexOf(cur):-1;let nxt=vc.list[idx+1];
    if(nxt){
      let nextTl=nxt.off+0.05;progUntil=Date.now()+120;
      if(sc)sc.scrollLeft=nextTl*PX;
      applyTimelineClip(nextTl,true);
      setTimeout(function(){try{v.play().catch(()=>{})}catch(e){}},30);
      return;
    }
    stopPlayLoop();setPlayBtn(false);if(sc)sc.scrollLeft=0;
  });
  v.addEventListener('loadedmetadata',function(){if(switchingSrc)return;updateTimeTxt();renderTrimThumbs();renderClips();bindTrimScroll();bindTrimHandles();bindPinchZoom();});
});
