/* PIXORO EDIT-VIDEO JS v1524 FINAL da - CapCut maari veliya maraithu pogum da */
function evVideo(){return document.getElementById('evVid');}
function evImgEl(){return document.getElementById('evImg');}
function evFmt(s){if(!s||isNaN(s))s=0;return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');}
let trimStart=0,trimEnd=10,splits=[],selectedClip=-1,clips=[{start:0,end:10}];
let evGain=null,evCtx=null,isDragging=false,evScrollTimer=null,thumbsDone=false,wasTimeSaved=0,lastSync=0,syncRaf=0,playRaf=0,PX=64,progUntil=0,lastApply=0,lastClipKey='',thumbUrl='',lastLiveSeek=0,TL_OFF=0;
let deletedRanges=[],lastDeleted=null,extraClips=[],mainSrc='',switchingSrc=false,currentProjectId='';
let _mySpeed=1;window._speed=1;
let _editOpening=false;
let thumbCache={};
function getMyRoomKey(){return localStorage.getItem('pixoro_active_id')||localStorage.getItem('pixoro_auth_id')||'guest';}
function myProjectKey(){return 'pixoro_'+getMyRoomKey()+'_'+(currentProjectId||'default');}
function resetMyEditor(){splits=[];deletedRanges=[];extraClips=[];selectedClip=-1;lastDeleted=null;thumbsDone=false;thumbUrl='';lastClipKey='';lastApply=0;switchingSrc=false;lastLiveSeek=0;TL_OFF=0;let strip=document.getElementById('trimStrip');if(strip)strip.querySelectorAll('.thumbCell').forEach(e=>e.remove());let w=document.getElementById('evWrap');if(w){w.classList.remove('selected');w.style.boxShadow='none';w.style.outline='none';}}
function saveMyProject(){try{localStorage.setItem(myProjectKey(),JSON.stringify({splits:splits,deletedRanges:deletedRanges,trimEnd:trimEnd,extraClips:extraClips.filter(c=>c.src&&c.src.indexOf('http')===0)}));}catch(e){}}
function loadMyProject(){try{let d=JSON.parse(localStorage.getItem(myProjectKey())||'null');if(!d)return;splits=d.splits||[];deletedRanges=d.deletedRanges||[];extraClips=d.extraClips||[];}catch(e){}}
function stopOtherSounds(){let a=document.getElementById('pvVid');if(a){a.pause();a.muted=true;}let b=document.getElementById('editVid');if(b)b.pause();document.querySelectorAll('audio').forEach(x=>x.pause());}
function setEvVolume(v){let vid=evVideo();if(!vid)return;let g=v/100;try{if(!evCtx){evCtx=new (window.AudioContext||window.webkitAudioContext)();let src=evCtx.createMediaElementSource(vid);evGain=evCtx.createGain();src.connect(evGain);evGain.connect(evCtx.destination);}if(evCtx.state==='suspended')evCtx.resume();if(evGain)evGain.gain.value=g;vid.volume=Math.min(1,g);}catch(e){vid.volume=Math.min(1,g);}let t=document.getElementById('evVolTxt');if(t)t.innerText=v+'%';}
function openBottomSheet(id){document.querySelectorAll('.fullPage.sheet').forEach(function(p){p.classList.remove('show','sheet');p.style.display='none';});let el=document.getElementById(id);if(el){el.classList.add('show','sheet');el.style.display='flex';}let f=document.getElementById('pageEditVideoFull');if(f){f.classList.add('show','sheet-open');f.style.display='flex';f.style.flexDirection='column';}}
function closeBottomSheet(){document.querySelectorAll('.fullPage.sheet').forEach(function(p){p.classList.remove('show','sheet');p.style.display='none';});let f=document.getElementById('pageEditVideoFull');if(f)f.classList.remove('sheet-open');}
window.openBottomSheet=openBottomSheet;window.closeBottomSheet=closeBottomSheet;
function showBottomPanel(el){document.querySelectorAll('#pageAudioFull,#pageTextFull,#pageVoiceFull,#pageStickerFull,#pageFilterFull,#evVolPanel').forEach(function(p){p.style.display='none';});if(el){el.style.display=(el.id==='clipTools'?'flex':'block');}}
function hideBottomPanel(){document.querySelectorAll('#pageAudioFull,#pageTextFull,#pageVoiceFull,#pageStickerFull,#pageFilterFull,#evVolPanel').forEach(function(p){p.style.display='none';});let sp=document.getElementById('speedPop');if(sp)sp.style.display='none';closeBottomSheet();}
function showVolPanel(){showBottomPanel(document.getElementById('evVolPanel'));}
function hideVolPanel(){hideBottomPanel();}
function setBottomMode(mode){let normal=document.getElementById('normalTools');let clip=document.getElementById('clipTools');if(mode==='clip'){if(normal)normal.style.display='none';if(clip){clip.classList.add('show');clip.style.display='flex';}}else{if(normal)normal.style.display='flex';if(clip){clip.classList.remove('show');clip.style.display='none';}}}
function isDeleted(t){return deletedRanges.some(r=>t>=r.start&&t<r.end);}
function visibleClips(){let dur=trimEnd;if(!dur||dur<=0)dur=10;let pts=[0];deletedRanges.forEach(function(r){if(r.start>0.1&&r.start<dur-0.1)pts.push(r.start);if(r.end>0.1&&r.end<dur-0.1)pts.push(r.end);});splits.slice().sort((a,b)=>a-b).forEach(x=>{if(x>0.1&&x<dur-0.1)pts.push(x);});pts.push(dur);pts=[...new Set(pts.map(x=>Math.round(x*100)/100))].sort((a,b)=>a-b);let out=[],off=0;for(let i=0;i<pts.length-1;i++){let s=pts[i],e=pts[i+1];if(isDeleted((s+e)/2))continue;out.push({start:s,end:e,off:off,idx:i});off+=e-s;}extraClips.forEach(function(ec){out.push({start:ec.start,end:ec.end,off:ec.insertAt,idx:100+extraClips.indexOf(ec),extra:ec});});out.sort(function(a,b){if(Math.abs(a.off-b.off)<0.001){if(a.extra&&!b.extra)return -1;if(!a.extra&&b.extra)return 1;}return a.off-b.off;});let o2=0;out.forEach(function(c){c.off=o2;o2+=c.end-c.start;});return {list:out,total:o2,pts:pts,dur:dur};}
function sourceToTimeline(src){let vc=visibleClips();for(let c of vc.list){if(src>=c.start&&src<c.end&&!c.extra)return c.off+(src-c.start);if(src<c.start&&!c.extra)return c.off;}return vc.total;}
function timelineToSource(tl){let vc=visibleClips();for(let c of vc.list){if(tl>=c.off&&tl<c.off+(c.end-c.start))return c.start+(tl-c.off);if(tl<c.off)return c.start;}return vc.list.length?vc.list[vc.list.length-1].end:0;}
function clipAtTimeline(tl){let vc=visibleClips();for(let c of vc.list){if(tl>=c.off&&tl<c.off+(c.end-c.start))return c;}return vc.list[vc.list.length-1]||null;}
function activeExtraClip(v){if(!v||!v.dataset.curSrc||v.dataset.curSrc===mainSrc)return null;let vc=visibleClips();for(let c of vc.list){if(c.extra&&c.extra.src===v.dataset.curSrc)return c;}return null;}
function currentTimelinePos(v){let ex=activeExtraClip(v);if(ex)return ex.off+((v.currentTime||0)-ex.extra.start);return sourceToTimeline(v.currentTime||0);}
function vcClipForSource(src){let vc=visibleClips();for(let c of vc.list){if(!c.extra&&src>=c.start&&src<c.end)return c;}return null;}
function fastSeekTo(v,t){if(v.duration)t=Math.max(0,Math.min(v.duration-0.05,t));try{if(v.fastSeek)v.fastSeek(t);else v.currentTime=t;}catch(e){try{v.currentTime=t;}catch(e2){}}}
function setStripTl(tl){let vc=visibleClips();tl=Math.max(0,Math.min(vc.total||0,tl));TL_OFF=tl;let strip=document.getElementById('trimStrip');let box=document.getElementById('trimScroll');if(!strip||!box)return;let center=box.clientWidth/2;if(!center)center=180;let x='translateX('+(center-tl*PX)+'px)';strip.style.transform=x;let tr=document.getElementById('evTracks');if(tr)tr.style.transform=x;let s=document.getElementById('trimStartTxt');if(s)s.innerText=evFmt(tl);}
function tapTlFromX(clientX){let box=document.getElementById('trimScroll');let r=box.getBoundingClientRect();return TL_OFF+(clientX-r.left-r.width/2)/PX;}
function applyTimelineClip(tl,force){let v=evVideo();if(!v)return;let c=clipAtTimeline(tl);if(!c)return;let key=c.extra?c.extra.src:'main'+c.idx;let now=Date.now();if(!force&&key===lastClipKey&&now-lastApply<90){if(c.extra)fastSeekTo(v,c.extra.start+(tl-c.off));else fastSeekTo(v,c.start+(tl-c.off));return;}lastApply=now;lastClipKey=key;if(c.extra){if(v.dataset.curSrc!==c.extra.src){switchingSrc=true;progUntil=Date.now()+120;v.dataset.curSrc=c.extra.src;let wasPaused=v.paused;let wantT=c.extra.start+(tl-c.off);v.src=c.extra.src;v.addEventListener('loadeddata',function h(){v.removeEventListener('loadeddata',h);v.playbackRate=_mySpeed;fastSeekTo(v,wantT);switchingSrc=false;if(!wasPaused)v.play().catch(()=>{});});setTimeout(function(){switchingSrc=false;},400);}else{fastSeekTo(v,c.extra.start+(tl-c.off));}}else{if(mainSrc&&v.dataset.curSrc&&v.dataset.curSrc!==mainSrc){switchingSrc=true;progUntil=Date.now()+120;v.dataset.curSrc=mainSrc;let wasPaused=v.paused;let wantT=c.start+(tl-c.off);v.src=mainSrc;v.addEventListener('loadeddata',function h(){v.removeEventListener('loadeddata',h);v.playbackRate=_mySpeed;fastSeekTo(v,wantT);switchingSrc=false;if(!wasPaused)v.play().catch(()=>{});});setTimeout(function(){switchingSrc=false;},400);}else{fastSeekTo(v,c.start+(tl-c.off));}}}
function getScrollTime(){return timelineToSource(TL_OFF);}
function movePlayhead(t){}
function setBubble(t){}
function findClipIndex(t){let vc=visibleClips();for(let c of vc.list){if(t>=c.start&&t<c.end)return c.idx;}return vc.list.length?vc.list[vc.list.length-1].idx:0;}
function findClipIndexByTimeline(tl){let c=clipAtTimeline(tl);return c?c.idx:0;}
function selectClip(i,el){let idx=(typeof i==='number'?i:0);if(selectedClip===idx){deselectClip();return;}selectedClip=idx;let w=document.getElementById('evWrap');if(w){w.classList.remove('selected');w.style.boxShadow='none';w.style.outline='none';}renderClips();setBottomMode('clip');}
function selectClipAtPlayhead(){let idx=findClipIndexByTimeline(TL_OFF);if(selectedClip===idx){deselectClip();return;}selectClip(idx);}
function deselectClip(){selectedClip=-1;let s=document.getElementById('trimStrip');if(s)s.classList.remove('selected');let w=document.getElementById('evWrap');if(w){w.classList.remove('selected');w.style.boxShadow='none';w.style.outline='none';}try{renderClips();}catch(e){}setBottomMode('normal');hideBottomPanel();}
function addTextBlock(txt,tlPos){if(tlPos===undefined)tlPos=TL_OFF;let box=document.getElementById('textSegs');if(!box)return;let b=document.createElement('div');b.className='trackBlock txt';b.innerText=txt;b.style.left=(tlPos*PX)+'px';b.style.width='120px';box.appendChild(b);}
function addAudioBlock(name,tlPos){if(tlPos===undefined)tlPos=TL_OFF;let box=document.getElementById('audioSegs');if(!box)return;let b=document.createElement('div');b.className='trackBlock';b.innerText=name;b.style.left=(tlPos*PX)+'px';b.style.width='140px';box.appendChild(b);}
function openGallery(){if(typeof goBack==='function'){goBack();return;}let f=document.getElementById('pageEditVideoFull');if(f){f.classList.remove('show');f.style.display='none';}}
function openInnerEdit(){
  if(_editOpening)return;_editOpening=true;setTimeout(function(){_editOpening=false;},600);
  let f=document.getElementById('pageEditVideoFull');
  if(!f)return;
  if(f.classList.contains('show'))return;
  f.classList.add('show');f.style.display='flex';f.style.flexDirection='column';f.style.position='fixed';f.style.inset='0';f.style.zIndex='999';f.classList.remove('sheet-open');
  document.querySelectorAll('.fullPage.sheet').forEach(function(p){p.classList.remove('show','sheet');p.style.display='none';});
  try{
    let _sv=document.getElementById('editVid');
    let _si=document.getElementById('editImg');
    let _has=mainSrc||(_sv&&(_sv.currentSrc||_sv.src))||(_si&&_si.src);
    if(!_has){if(typeof toast==='function')toast('Munnadi photo/video select pannu da');return;}
    stopOtherSounds();
    let src=document.getElementById('editVid'),dst=evVideo(),img=evImgEl(),eimg=document.getElementById('editImg');
    resetMyEditor();trimStart=0;clips=[{start:0,end:10}];PX=64;selectedClip=-1;
    let as=document.getElementById('audioSegs');if(as)as.innerHTML='';
    let ts=document.getElementById('textSegs');if(ts)ts.innerHTML='';
    setBottomMode('normal');
    setTimeout(function(){
      let cur=src?src.style.filter:'';
      if(dst&&cur)dst.style.filter=cur;
      if(img&&cur)img.style.filter=cur;
      if(dst){dst.style.width='100%';dst.style.height='100%';dst.style.objectFit='contain';}
    },150);
    if(src&&(src.currentSrc||src.src)){
      mainSrc=src.currentSrc||src.src;dst.dataset.curSrc=mainSrc;dst.removeAttribute('loop');dst.src=mainSrc;
      if(img)img.style.display='none';dst.style.display='block';dst.muted=false;dst.preload='auto';
    }else if(eimg&&eimg.src){
      if(img){img.src=eimg.src;img.style.display='block';}dst.style.display='none';
    }
    currentProjectId='p_'+Math.abs((mainSrc||'').split('').reduce((a,c)=>a+c.charCodeAt(0),0))+'_'+getMyRoomKey().slice(0,6);
    loadMyProject();
    dst.onloadedmetadata=function(){
      switchingSrc=false;
      trimEnd=dst.duration||(src&&src.duration)||10;clips[0].end=trimEnd;dst.playbackRate=_mySpeed;
      TL_OFF=0;
      requestAnimationFrame(function(){requestAnimationFrame(function(){setStripTl(0);updateTimeTxt();renderTrimThumbs();renderClips();});});
      setPlayBtn(false);bindTrimScroll();bindTrimHandles();bindPinchZoom();
    };
    TL_OFF=0;setTimeout(function(){setStripTl(0);try{renderClips();}catch(e){}},50);
    setPlayBtn(false);bindTrimScroll();bindTrimHandles();bindPinchZoom();
  }catch(err){
    console.log('openInnerEdit error',err);
    f.classList.add('show');f.style.display='flex';f.style.flexDirection='column';
  }
}
function closeInnerEdit(){
  saveMyProject();stopPlayLoop();
  let f=document.getElementById('pageEditVideoFull');
  if(f){f.classList.remove('show','sheet-open');f.style.display='none';}
  document.querySelectorAll('.fullPage.sheet.show').forEach(function(p){p.classList.remove('show','sheet');p.style.display='none';});
  let v=evVideo();if(v)v.pause();
  setPlayBtn(false);selectedClip=-1;try{renderClips();}catch(e){}setBottomMode('normal');
}
function setPlayBtn(p){let b=document.getElementById('evPlayBtn');if(!b)return;b.innerHTML=p?'<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.4"><path d="M8 5v14M16 5v14"/></svg>':'<svg viewBox="0 0 24 24" fill="white" stroke="white" stroke-width="2.4"><path d="M7 4l13 8-13 8V4z"/></svg>';}
function startPlayLoop(){
  cancelAnimationFrame(playRaf);
  let v=evVideo();
  function loop(){
    if(!v||v.paused){playRaf=0;return;}
    v.playbackRate=_mySpeed;
    if(!isDragging&&!switchingSrc){
      let tl=currentTimelinePos(v);
      let st=document.getElementById('trimStartTxt');if(st)st.innerText=evFmt(tl);
      setStripTl(tl);
    }
    playRaf=requestAnimationFrame(loop);
  }
  playRaf=requestAnimationFrame(loop);
}
function stopPlayLoop(){cancelAnimationFrame(playRaf);playRaf=0;}
function toggleEvPlay(e){
  if(e)e.stopPropagation();
  let v=evVideo();if(!v||!(v.src||v.currentSrc))return;
  v.playbackRate=_mySpeed;
  if(v.paused){
    let wantT=timelineToSource(TL_OFF);
    if(Math.abs((v.currentTime||0)-wantT)>0.5){try{v.currentTime=wantT;}catch(err){}}
    v.play().catch(function(){v.muted=true;v.play().catch(()=>{});});
    setPlayBtn(true);
  }else{v.pause();setPlayBtn(false);}
}
function updateTimeTxt(){let vc=visibleClips();let st=document.getElementById('trimStartTxt'),en=document.getElementById('trimEndTxt');let v=evVideo();if(st&&v&&v.paused)st.innerText=evFmt(TL_OFF);if(en)en.innerText=evFmt(vc.total||trimEnd);}
function bindHandleDrag(h,pointIdx,tlPos){
  let startX=0,startTl=0,drag=false,origEnd=trimEnd,selStartPx=0,selEndPx=0,selStartSrc=0,selEndSrc=0,origDur=trimEnd,lastNt=0;
  h.addEventListener('pointerdown',function(e){drag=true;startX=e.clientX;startTl=tlPos;origEnd=trimEnd;origDur=trimEnd;isDragging=true;h.classList.add('dragging');let sel0=visibleClips().list.find(function(x){return x.idx===selectedClip;});selStartSrc=sel0?sel0.start:0;selEndSrc=sel0?sel0.end:trimEnd;lastNt=(pointIdx===0?selStartSrc:selEndSrc);let seg0=document.querySelector('.clipSeg.sel');if(seg0){selStartPx=parseFloat(seg0.style.left)||0;selEndPx=selStartPx+(parseFloat(seg0.style.width)||0);}else{selStartPx=tlPos*PX;selEndPx=selStartPx+PX;}try{h.setPointerCapture(e.pointerId);}catch(err){}let vv=evVideo();if(vv&&!vv.paused)vv.pause();e.preventDefault();e.stopPropagation();});
  h.addEventListener('pointermove',function(e){
    e.stopPropagation();
    if(!drag)return;
    let startSrc=(pointIdx===0?selStartSrc:selEndSrc);
    let nt=Math.max(0,Math.min(origDur,startSrc+(e.clientX-startX)/PX));
    lastNt=nt;
    let hx=Math.max(0,Math.min(selEndPx,startTl*PX+(e.clientX-startX)));
    if(pointIdx===0){
      nt=Math.max(0.2,Math.min(origDur-0.2,nt));
      let ex=deletedRanges.find(function(r){return r.start===0;});
      if(nt>0.25){if(ex)ex.end=nt;else deletedRanges.push({start:0,end:nt});}
      else{deletedRanges=deletedRanges.filter(function(r){return r.start!==0;});}
    }else if(pointIdx===splits.length+1){
      let newEnd=Math.max(0.4,Math.min(origEnd,nt));
      if(newEnd<origEnd-0.05){trimEnd=newEnd;}
      hx=Math.max(selStartPx,Math.min(selEndPx,startTl*PX+(e.clientX-startX)));
    }else if(pointIdx>0&&pointIdx<splits.length+1){
      nt=Math.max(0.2,Math.min(origDur-0.2,nt));
      splits[pointIdx-1]=nt;splits.sort((a,b)=>a-b);
    }
    let s=document.querySelector('.clipSeg.sel');
    if(s){
      if(pointIdx===0){
        s.style.left=hx+'px';
        s.style.width=Math.max(20,selEndPx-hx)+'px';
        h.style.left=(hx-22)+'px';
      }else{
        s.style.width=Math.max(20,hx-selStartPx)+'px';
        h.style.left=hx+'px';
      }
    }else{
      h.style.left=(pointIdx===0?hx-22:hx)+'px';
    }
    let dl2=document.getElementById('dimL'),dr2=document.getElementById('dimR');
    if(dl2&&dr2){
      if(pointIdx===0){dl2.style.width=hx+'px';}
      else{dr2.style.left=hx+'px';dr2.style.width=Math.max(0,selEndPx-hx)+'px';}
    }
    let pv=evVideo();
    if(pv){
      let im=evImgEl();
      let key=mainSrc+'_'+(Math.round(nt*2)/2);
      if(im&&thumbCache[key]){
        im.src=thumbCache[key];
        im.style.setProperty('display','block','important');
        pv.style.visibility='hidden';
      }else{
        if(im)im.style.setProperty('display','none','important');
        pv.style.visibility='';
        try{pv.currentTime=Math.max(0,Math.min((pv.duration||nt)-0.05,nt));}catch(err){}
      }
      let st=document.getElementById('trimStartTxt');if(st)st.innerText=evFmt(nt);
      let en=document.getElementById('trimEndTxt');if(en)en.innerText=evFmt(visibleClips().total||trimEnd);
    }
  });
  function up(e){if(e)e.stopPropagation();if(!drag)return;drag=false;isDragging=false;h.classList.remove('dragging');let pv2=evVideo();if(pv2){pv2.style.visibility='';try{pv2.currentTime=Math.max(0,Math.min((pv2.duration||lastNt)-0.05,lastNt));}catch(err){}}let im2=evImgEl();if(im2)im2.style.setProperty('display','none','important');renderClips();updateTimeTxt();saveMyProject();}
  h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up);
}
function renderClips(){
  let strip=document.getElementById('trimStrip'),v=evVideo();if(!strip)return;
  strip.querySelectorAll('.clipSeg,.splitMark,.clipHandle,.clipDur,.rulerTick,.trimDim').forEach(el=>el.remove());
  let vc=visibleClips();let spacer=strip.querySelector('.evTrimSpacer');if(spacer){spacer.style.display='block';spacer.style.width=(vc.total*PX)+'px';}
  strip.style.width=(vc.total*PX)+'px';strip.style.minWidth=(vc.total*PX)+'px';
  let tracks=document.getElementById('evTracks');if(tracks)tracks.style.width=(vc.total*PX)+'px';
  let aud=document.getElementById('audioTrack');if(aud)aud.style.width=(vc.total*PX)+'px';
  let txt=document.getElementById('textTrack');if(txt)txt.style.width=(vc.total*PX)+'px';
  strip.style.backgroundImage='none';strip.style.background='transparent';
  vc.list.forEach(function(c){let seg=document.createElement('div');seg.className='clipSeg'+(c.idx===selectedClip?' sel':'');seg.style.left=(c.off*PX)+'px';seg.style.width=((c.end-c.start)*PX)+'px';seg.style.background='transparent';seg.innerText='';strip.appendChild(seg);});
  let dl=document.createElement('div');dl.className='trimDim';dl.id='dimL';dl.style.cssText='position:absolute;top:0;height:54px;background:rgba(0,0,0,.72);z-index:40;pointer-events:none;left:0px;width:'+(vc.total*PX)+'px';strip.appendChild(dl);
  let dr=document.createElement('div');dr.className='trimDim';dr.id='dimR';dr.style.cssText='position:absolute;top:0;height:54px;background:rgba(0,0,0,.72);z-index:40;pointer-events:none;left:'+(vc.total*PX)+'px;width:0px';strip.appendChild(dr);
  if(selectedClip!==-1){
    let sel=vc.list.find(function(x){return x.idx===selectedClip;});
    if(sel){
      dl.style.width=(sel.off*PX)+'px';
      dr.style.left=((sel.off+(sel.end-sel.start))*PX)+'px';
      dr.style.width=Math.max(0,vc.total*PX-((sel.off+(sel.end-sel.start))*PX))+'px';
      let dur=document.createElement('div');dur.className='clipDur';dur.innerText=(sel.end-sel.start).toFixed(1)+'s';dur.style.left=((sel.off*PX)+18)+'px';strip.appendChild(dur);
      let hl=document.createElement('div');hl.className='clipHandle';hl.innerText='|';hl.style.left=((sel.off*PX)-22)+'px';strip.appendChild(hl);bindHandleDrag(hl,sel.idx,sel.off);
      let hr=document.createElement('div');hr.className='clipHandle';hr.innerText='|';hr.style.left=((sel.off+(sel.end-sel.start))*PX)+'px';strip.appendChild(hr);bindHandleDrag(hr,sel.idx+1,sel.off+(sel.end-sel.start));
    }
  }else{
    dl.style.width='0px';
  }
  splits.slice().sort((a,b)=>a-b).forEach(function(pt){
    let tlPos=sourceToTimeline(pt);
    let line=document.createElement('div');line.className='splitMark';line.style.left=(tlPos*PX)+'px';strip.appendChild(line);
  });
  setStripTl(TL_OFF);
}
function renderSplitMarks(){renderClips();}
function renderTrimThumbs(){
  let strip=document.getElementById('trimStrip'),v=evVideo();if(!strip)return;
  if(thumbsDone){renderClips();return;}
  strip.innerHTML='<div class="evHandle left" id="trimLeft">|</div><div class="evTrimSpacer"></div><div class="evHandle right" id="trimRight">|</div>';
  strip.style.background='transparent';strip.style.backgroundImage='none';
  let spacer=strip.querySelector('.evTrimSpacer');spacer.style.display='block';spacer.style.width=(visibleClips().total*PX)+'px';spacer.style.height='54px';spacer.style.background='transparent';
  strip.style.width=(visibleClips().total*PX)+'px';strip.style.minWidth=(visibleClips().total*PX)+'px';
  thumbsDone=true;renderClips();if(!mainSrc)mainSrc=v?v.currentSrc||v.src||'':'';if(!mainSrc)return;
  let vc=visibleClips();
  vc.list.forEach(function(c){
    let src=c.extra?c.extra.src:mainSrc;let step=1.0;let count=Math.max(1,Math.ceil((c.end-c.start)/step));let tv=document.createElement('video');if(src&&src.indexOf('http')===0)tv.crossOrigin='anonymous';tv.muted=true;tv.playsInline=true;tv.preload='auto';tv.src=src;let idx=0;let phs=[];
    for(let i=0;i<count;i++){let ph=document.createElement('div');ph.className='thumbCell ph';ph.style.left=((c.off+i*step)*PX)+'px';ph.style.width=(PX*step)+'px';ph.style.height='54px';ph.style.position='absolute';ph.style.top='0';ph.style.zIndex='0';ph.style.background='transparent';strip.appendChild(ph);phs.push(ph);}
    function doSeek(){
      if(idx>=count){tv.src='';return;}
      let t0=c.start+idx*step+0.1;if(idx===0)t0=c.start+0.05;if(t0>c.end-0.15)t0=c.end-0.2;if(t0<0.05)t0=0.05;
      let ckey=src+'_'+(Math.round(t0*2)/2);
      if(thumbCache[ckey]){
        let el=document.createElement('div');el.className='thumbCell';el.style.left=((c.off+idx*step)*PX)+'px';el.style.width=(PX*step)+'px';el.style.height='54px';el.style.position='absolute';el.style.top='0';el.style.zIndex='1';el.style.backgroundImage='url('+thumbCache[ckey]+')';el.style.backgroundSize='cover';el.style.backgroundPosition='center';if(phs[idx])phs[idx].remove();strip.appendChild(el);idx++;setTimeout(doSeek,0);return;
      }
      let t=t0;let curIdx=idx;idx++;let grabbed=false;
      function grab(){if(grabbed)return;if(tv.readyState<2||!tv.videoWidth){idx--;setTimeout(doSeek,200);return;}grabbed=true;try{let cv=document.createElement('canvas');cv.width=72;cv.height=128;let x=cv.getContext('2d');let vw=tv.videoWidth||9,vh=tv.videoHeight||16;let s=Math.min(vw/72,vh/128);let sw=72*s,sh=128*s;x.drawImage(tv,(vw-sw)/2,(vh-sh)/2,sw,sh,0,0,72,128);let url=cv.toDataURL('image/jpeg',0.7);thumbCache[ckey]=url;let el=document.createElement('div');el.className='thumbCell';el.style.left=((c.off+curIdx*step)*PX)+'px';el.style.width=(PX*step)+'px';el.style.height='54px';el.style.position='absolute';el.style.top='0';el.style.zIndex='1';el.style.backgroundImage='url('+url+')';el.style.backgroundSize='cover';el.style.backgroundPosition='center';if(phs[curIdx])phs[curIdx].remove();strip.appendChild(el);}catch(e){}setTimeout(doSeek,20);}
      tv.addEventListener('seeked',grab,{once:true});try{tv.currentTime=t;}catch(e){grab();}setTimeout(function(){if(!grabbed){try{tv.currentTime=t;}catch(e){} setTimeout(grab,900);} },1800);
    }
    tv.addEventListener('loadeddata',function h(){tv.removeEventListener('loadeddata',h);doSeek();},{once:true});setTimeout(function(){if(tv.readyState<2){try{tv.load()}catch(e){}}},100);
  });
  setTimeout(function(){setStripTl(TL_OFF);},50);bindTrimHandles();
}
function bindTrimScroll(){
  let sc=document.getElementById('trimScroll');if(!sc||sc._capcutT)return;sc._capcutT=true;sc.style.touchAction='none';
  let downX=0,startTl=0,isDown=false,downT=0,moved=0,lastX=0,lastT=0,vel=0,rafMom=0;
  sc.addEventListener('pointerdown',function(e){if(e.target.closest&&e.target.closest('.clipHandle'))return;if(e.target.classList&&e.target.classList.contains('clipHandle'))return;isDown=true;downT=Date.now();downX=e.clientX;lastX=e.clientX;lastT=Date.now();vel=0;moved=0;startTl=TL_OFF;isDragging=true;cancelAnimationFrame(rafMom);try{sc.setPointerCapture(e.pointerId);}catch(err){}let v=evVideo();if(v&&!v.paused)v.pause();e.preventDefault();});
  sc.addEventListener('pointermove',function(e){if(e.target.closest&&e.target.closest('.clipHandle'))return;if(!isDown)return;let now=Date.now();let dt=Math.max(1,now-lastT);vel=((e.clientX-lastX)/dt)*16;lastX=e.clientX;lastT=now;let dx=e.clientX-downX;moved=Math.abs(dx);let tl=startTl-dx/PX;setStripTl(tl);let v=evVideo();if(!v)return;let c=clipAtTimeline(tl);if(!c)return;fastSeekTo(v,c.extra?c.extra.start+(tl-c.off):timelineToSource(tl));});
  function endDrag(e){if(!isDown)return;isDown=false;isDragging=false;let isTap=(Date.now()-downT<600&&moved<35);if(isTap){let idx=findClipIndexByTimeline(tapTlFromX(e.clientX));if(selectedClip===idx)deselectClip();else selectClip(idx);return;}let v2=vel;function mom(){if(Math.abs(v2)<0.2)return;TL_OFF-=v2/PX;v2*=0.94;setStripTl(TL_OFF);rafMom=requestAnimationFrame(mom);}rafMom=requestAnimationFrame(mom);setTimeout(function(){cancelAnimationFrame(rafMom);applyTimelineClip(TL_OFF,true);let vv=evVideo();if(vv)vv.pause();},350);}
  sc.addEventListener('pointerup',endDrag);sc.addEventListener('pointercancel',endDrag);
}
function bindPinchZoom(){let sc=document.getElementById('trimScroll');if(!sc||sc._pinchCap)return;sc._pinchCap=true;let lastDist=0,centerTl=0;sc.addEventListener('touchstart',function(e){if(e.touches.length===2){lastDist=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);centerTl=TL_OFF;isDragging=false;e.preventDefault();}},{passive:false});sc.addEventListener('touchmove',function(e){if(e.touches.length!==2||!lastDist)return;let d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);if(Math.abs(d-lastDist)<4)return;PX=Math.max(24,Math.min(180,PX*(d/lastDist)));lastDist=d;thumbsDone=false;let strip=document.getElementById('trimStrip');if(strip)strip.querySelectorAll('.thumbCell').forEach(el=>el.remove());renderClips();renderTrimThumbs();setStripTl(centerTl);e.preventDefault();},{passive:false});sc.addEventListener('touchend',function(e){if(e.touches.length<2)lastDist=0;});}
window.addEventListener('pointerup',function(){isDragging=false;});
window.addEventListener('pointercancel',function(){isDragging=false;});
function bindTrimHandles(){let L=document.getElementById('trimLeft'),R=document.getElementById('trimRight');if(!L||!R||L._bound)return;L._bound=true;}
function seekVideo(pct){let v=evVideo();if(!v||!v.duration)return;try{v.currentTime=(pct/100)*v.duration;}catch(e){}syncEvPlayhead();}
function toggleInnerSound(btn){let v=evVideo();if(!v)return;v.muted=!v.muted;if(btn)btn.classList.toggle('on',!v.muted);let b2=document.getElementById('editSoundBtn');if(b2)b2.classList.toggle('on',!v.muted);}
function toggleSpeedPop(){let p=document.getElementById('speedPop');if(!p)return;p.style.display=(p.style.display==='flex')?'none':'flex';p.style.flexWrap='wrap';}
function setSpeed(s,btn){_mySpeed=s;window._speed=s;let v=evVideo();if(v)v.playbackRate=s;document.querySelectorAll('#speedPop .fBtn').forEach(b=>b.classList.remove('sel'));if(btn)btn.classList.add('sel');else document.querySelectorAll('#speedPop .fBtn').forEach(b=>{if(b.innerText==s+'x')b.classList.add('sel')});let p=document.getElementById('speedPop');if(p)p.style.display='none';toast('Speed '+s+'x');}
setInterval(()=>{let v=evVideo();if(v&&v.playbackRate!==_mySpeed)v.playbackRate=_mySpeed},250);
function loadNewVideo(e){
  let f=e.target.files[0]; if(!f)return;
  if(!mainSrc){
    stopOtherSounds();
    let url=URL.createObjectURL(f);
    mainSrc=url;
    let v=evVideo();
    v.dataset.curSrc=url; v.src=url; v.style.display='block'; v.muted=false; v.preload='auto';
    let im=evImgEl(); if(im)im.style.display='none';
    v.onloadedmetadata=function(){
      trimEnd=v.duration||10; clips=[{start:0,end:trimEnd}];
      thumbsDone=false; TL_OFF=0;
      let s=document.getElementById('trimStrip');
      if(s)s.querySelectorAll('.thumbCell').forEach(el=>el.remove());
      renderTrimThumbs(); renderClips(); setStripTl(0); updateTimeTxt(); bindTrimScroll(); bindTrimHandles(); bindPinchZoom();
      try{v.currentTime=0.1;}catch(err){}
      if(typeof toast==='function')toast('Video vandhuduchu da');
    };
    e.target.value='';
    return;
  }
  stopOtherSounds();let url=URL.createObjectURL(f);let tlPos=TL_OFF;let t=timelineToSource(tlPos);let cur=clipAtTimeline(tlPos);if(cur&&!cur.extra&&t>0.2&&t<trimEnd-0.2&&!splits.some(x=>Math.abs(x-t)<0.15)){splits.push(t);splits.sort((a,b)=>a-b);}let tmp=document.createElement('video');tmp.src=url;tmp.preload='metadata';tmp.onloadedmetadata=function(){let newClip={src:url,start:0,end:tmp.duration,insertAt:tlPos};extraClips.push(newClip);thumbsDone=false;let strip=document.getElementById('trimStrip');if(strip)strip.querySelectorAll('.thumbCell').forEach(el=>el.remove());renderClips();renderTrimThumbs();updateTimeTxt();lastClipKey='';let vc=visibleClips();let ec=vc.list.find(function(x){return x.extra===newClip;});let goTl=ec?ec.off+0.05:tlPos;switchingSrc=true;setStripTl(goTl);applyTimelineClip(goTl,true);toast('Video andha idathula add aayiduchu da - pazhaya video delete aagala da');};}
function cutAtCurrent(){let v=evVideo();if(!v||!v.duration)return;let t=getScrollTime();trimStart=t;if(selectedClip>=0&&clips[selectedClip])clips[selectedClip].start=trimStart;updateTimeTxt();try{v.currentTime=trimStart;}catch(e){}toast('Cut '+evFmt(trimStart));}
function splitClip(){let tl=TL_OFF;let t=timelineToSource(tl);let cur=clipAtTimeline(tl);if(cur&&cur.extra){toast('Indha pudhu clip la split illa da');return;}if(t<0.2||t>trimEnd-0.2){toast('Naduvulla vachu split pannu da');return;}if(splits.some(x=>Math.abs(x-t)<0.15)){toast('Inga already split iruku da');return;}splits.push(t);splits.sort((a,b)=>a-b);selectedClip=findClipIndexByTimeline(tl+0.15);renderClips();setBottomMode('clip');toast('Split '+evFmt(t)+' - Clip select aayiduchu da');}
function deleteClip(){if(selectedClip<0){toast('Keela clip ah thodu da');return;}if(selectedClip>=100){let i=selectedClip-100;if(extraClips[i]){lastDeleted={extra:extraClips[i]};extraClips.splice(i,1);}selectedClip=-1;thumbsDone=false;let strip=document.getElementById('trimStrip');if(strip)strip.querySelectorAll('.thumbCell').forEach(el=>el.remove());renderClips();renderTrimThumbs();updateTimeTxt();setBottomMode('normal');toast('Clip delete aayiduchu da - Undo thotta thirumba varum da');return;}let dur=trimEnd;let pts=[0,...splits.slice().sort((a,b)=>a-b),dur];let start=pts[selectedClip],end=pts[selectedClip+1];if(start===undefined||end===undefined){toast('Clip select pannu da');return;}deletedRanges.push({start:start,end:end});lastDeleted={start:start,end:end};selectedClip=-1;thumbsDone=false;let strip=document.getElementById('trimStrip');if(strip)strip.querySelectorAll('.thumbCell').forEach(el=>el.remove());renderClips();renderTrimThumbs();updateTimeTxt();setBottomMode('normal');toast('Real delete aayiduchu da - Undo thotta thirumba varum da');}
function undoDeleteReal(){if(lastDeleted&&lastDeleted.extra){extraClips.push(lastDeleted.extra);lastDeleted=null;thumbsDone=false;let strip=document.getElementById('trimStrip');if(strip)strip.querySelectorAll('.thumbCell').forEach(el=>el.remove());renderClips();renderTrimThumbs();updateTimeTxt();toast('Clip thirumba vandhuduchu da');return;}if(!lastDeleted){toast('Delete pannadhu illa da');return;}deletedRanges=deletedRanges.filter(r=>!(Math.abs(r.start-lastDeleted.start)<0.01&&Math.abs(r.end-lastDeleted.end)<0.01));lastDeleted=null;thumbsDone=false;let strip=document.getElementById('trimStrip');if(strip)strip.querySelectorAll('.thumbCell').forEach(el=>el.remove());renderClips();renderTrimThumbs();updateTimeTxt();toast('Clip thirumba vandhuduchu da');}
function syncEvPlayhead(){
  let v=evVideo();if(!v)return;
  if(v.paused||isDragging||switchingSrc)return;
  let dispTl=currentTimelinePos(v);
  let st=document.getElementById('trimStartTxt');if(st)st.innerText=evFmt(dispTl);
  let en=document.getElementById('trimEndTxt');if(en)en.innerText=evFmt(visibleClips().total||trimEnd);
  setStripTl(dispTl);
}
let _oldOpenFull4=window.openFull;
window.openFull=function(id){
  let low=(id||'').toLowerCase();
  let isUpload=low.indexOf('upload')>-1||low.indexOf('share')>-1||low.indexOf('publish')>-1||low.indexOf('caption')>-1||low.indexOf('post')>-1;
  if(isUpload&&typeof goUploadPage==='function'){goUploadPage();return;}
  let f=document.getElementById('pageEditVideoFull');
  let editing=f&&(f.classList.contains('show')||f.style.display==='flex');
  if(editing&&id!=='pageEditVideoFull'){openBottomSheet(id);return;}
  if(_oldOpenFull4)_oldOpenFull4(id);
};
let _oldCloseFull4=window.closeFull;
window.closeFull=function(){
  if(typeof goBack==='function'){goBack();return;}
  let sheets=document.querySelectorAll('.fullPage.sheet.show');
  if(sheets.length){closeBottomSheet();return;}
  if(_oldCloseFull4)_oldCloseFull4();
};
let _v1506OldSetFilter=window.setFilter;
window.setFilter=function(f,btn){
  if(typeof _v1506OldSetFilter==='function')_v1506OldSetFilter(f,btn);
  ['evVid','evImg','editVid','editImg'].forEach(function(id){let e=document.getElementById(id);if(e)e.style.filter=f;});
};
window.addEventListener('load',function(){let v=evVideo();if(!v)return;v.addEventListener('play',function(){v.playbackRate=_mySpeed;setPlayBtn(true);startPlayLoop();});v.addEventListener('pause',function(){setPlayBtn(false);stopPlayLoop();});v.addEventListener('timeupdate',syncEvPlayhead);v.addEventListener('ended',function(){if(switchingSrc){setTimeout(function(){try{v.play().catch(()=>{})}catch(e){}},60);return;}let tl=currentTimelinePos(v);let vc=visibleClips();let cur=clipAtTimeline(tl);let idx=cur?vc.list.indexOf(cur):-1;let nxt=vc.list[idx+1];if(nxt){let nextTl=nxt.off+0.05;setStripTl(nextTl);applyTimelineClip(nxt.off+0.05,true);setTimeout(function(){v.playbackRate=_mySpeed;try{v.play().catch(()=>{})}catch(e){}},30);return;}stopPlayLoop();setPlayBtn(false);setStripTl(0);});v.addEventListener('loadedmetadata',function(){if(switchingSrc)return;v.playbackRate=_mySpeed;updateTimeTxt();renderTrimThumbs();renderClips();setStripTl(TL_OFF);bindTrimScroll();bindTrimHandles();bindPinchZoom();});});
