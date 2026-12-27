/* PIXORO EDIT-VIDEO JS v1441 FINAL da - CapCut secret method da, play stuck illa da */
function evVideo(){return document.getElementById('evVid');}
function evImgEl(){return document.getElementById('evImg');}
function evFmt(s){if(!s||isNaN(s))s=0;return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');}
let trimStart=0,trimEnd=10,splits=[],selectedClip=-1,clips=[{start:0,end:10}];
let evGain=null,evCtx=null,isDragging=false,isProgrammatic=false,evScrollTimer=null,thumbsDone=false,wasTimeSaved=0;
function stopOtherSounds(){let a=document.getElementById('pvVid');if(a){a.pause();a.muted=true;}let b=document.getElementById('editVid');if(b)b.pause();document.querySelectorAll('audio').forEach(x=>x.pause());}
function setEvVolume(v){let vid=evVideo();if(!vid)return;let g=v/100;try{if(!evCtx){evCtx=new (window.AudioContext||window.webkitAudioContext)();let src=evCtx.createMediaElementSource(vid);evGain=evCtx.createGain();src.connect(evGain);evGain.connect(evCtx.destination);}if(evCtx.state==='suspended')evCtx.resume();if(evGain)evGain.gain.value=g;vid.volume=Math.min(1,g);}catch(e){vid.volume=Math.min(1,g);}let t=document.getElementById('evVolTxt');if(t)t.innerText=v+'%';}
function showVolPanel(){let p=document.getElementById('evVolPanel');if(p)p.style.display='block';}
function hideVolPanel(){let p=document.getElementById('evVolPanel');if(p)p.style.display='none';}
function setBottomMode(mode){let normal=document.getElementById('normalTools');let clip=document.getElementById('clipTools');if(mode==='clip'){if(normal)normal.style.display='none';if(clip){clip.classList.add('show');clip.style.display='flex';}}else{if(normal)normal.style.display='flex';if(clip){clip.classList.remove('show');clip.style.display='none';}}}

function selectClip(i,el){
  let idx=(typeof i==='number'?i:0);
  let w=document.getElementById('evWrap');
  if(selectedClip===idx && w && w.classList.contains('selected')){ deselectClip(); return; }
  selectedClip=idx;
  if(w) w.classList.add('selected');
  let s=document.getElementById('trimStrip');
  if(s) s.classList.add('selected');
  setBottomMode('clip');
}
function deselectClip(){
  selectedClip=-1;
  let w=document.getElementById('evWrap'); if(w) w.classList.remove('selected');
  let s=document.getElementById('trimStrip'); if(s) s.classList.remove('selected');
  setBottomMode('normal');
}
function openInnerEdit(){
  stopOtherSounds();deselectClip();
  let f=document.getElementById('pageEditVideoFull');if(!f)return;
  f.classList.add('show');
  let src=document.getElementById('editVid'),dst=evVideo(),img=evImgEl(),eimg=document.getElementById('editImg');
  trimStart=0;splits=[];clips=[{start:0,end:10}];thumbsDone=false;
  if(src&&(src.currentSrc||src.src)){dst.src=src.currentSrc||src.src;if(img)img.style.display='none';dst.style.display='block';dst.muted=false;}
  else if(eimg&&eimg.src){if(img){img.src=eimg.src;img.style.display='block';}dst.style.display='none';}
  dst.onloadedmetadata=function(){
    trimEnd=dst.duration||(src&&src.duration)||10;clips[0].end=trimEnd;
    setTimeout(function(){try{dst.currentTime=0.5;}catch(e){}},300);
    updateTimeTxt();renderTrimThumbs();renderClips();setPlayBtn(false);bindTrimScroll();bindTrimHandles();
  };
  updateTimeTxt();renderTrimThumbs();renderClips();setPlayBtn(false);bindTrimScroll();bindTrimHandles();
  let w=document.getElementById('evWrap');
  if(w&&!w._touchBound){ w._touchBound=true; w.onclick=function(e){ e.stopPropagation(); selectClip(0,null); }; }
}
function closeInnerEdit(){let f=document.getElementById('pageEditVideoFull');if(f)f.classList.remove('show');let v=evVideo();if(v)v.pause();setPlayBtn(false);deselectClip();}
function setPlayBtn(p){let b=document.getElementById('evPlayBtn');if(!b)return;b.innerHTML=p?'<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><path d="M8 5v14M16 5v14"/></svg>':'<svg viewBox="0 0 24 24" fill="white" stroke="white" stroke-width="1.8"><path d="M7 4l13 8-13 8V4z"/></svg>';}
function toggleEvPlay(e){if(e)e.stopPropagation();let v=evVideo();if(!v||!(v.src||v.currentSrc))return;if(evCtx&&evCtx.state==='suspended')evCtx.resume();if(v.paused)v.play().catch(()=>{});else v.pause();}
function updateTimeTxt(){let v=evVideo();let dur=(v&&v.duration&&!isNaN(v.duration))?v.duration:trimEnd;trimEnd=dur;let st=document.getElementById('trimStartTxt'),en=document.getElementById('trimEndTxt');if(st)st.innerText=evFmt(trimStart);if(en)en.innerText=evFmt(trimEnd);}

function renderClips(){
  let strip=document.getElementById('trimStrip'),v=evVideo();
  if(!strip) return;
  strip.querySelectorAll('.clipSeg').forEach(function(el){el.remove();});
  strip.querySelectorAll('.splitMark').forEach(function(el){el.remove();});
  let dur=(v&&v.duration&&!isNaN(v.duration))?v.duration:trimEnd;
  if(!dur||dur<=0) dur=10;
  let points=[0];
  splits.slice().sort(function(a,b){return a-b;}).forEach(function(t){ if(t>0.1 && t<dur-0.1) points.push(t); });
  points.push(dur);
  for(let i=0;i<points.length-1;i++){
    let seg=document.createElement('div');
    seg.className='clipSeg';
    seg.style.left=(points[i]/dur*100)+'%';
    seg.style.width=((points[i+1]-points[i])/dur*100)+'%';
    seg.innerText=((points[i+1]-points[i]).toFixed(1))+'s';
    strip.appendChild(seg);
  }
}
function renderSplitMarks(){ renderClips(); }

// SECRET 2 DA - THUMBNAIL ORU THADAVA MATTUM DA, THIRUMBA VARAIYAADHU DA
function renderTrimThumbs(){
  let strip=document.getElementById('trimStrip'),v=evVideo();if(!strip)return;
  if(thumbsDone){ renderClips(); return; }
  let wasSelected=strip.classList.contains('selected');
  wasTimeSaved=v?v.currentTime:0;
  strip.innerHTML='<div class="evHandle left" id="trimLeft">|</div><div class="evTrimSpacer"></div><div class="evHandle right" id="trimRight">|</div>';
  if(wasSelected)strip.classList.add('selected');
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
        try{v.currentTime=wasTimeSaved||0.5;}catch(e){}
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
  let sc=document.getElementById('trimScroll');if(!sc||sc._bound)return;sc._bound=true;
  let raf=null;
  sc.addEventListener('scroll',function(){
    if(isProgrammatic)return;
    if(raf)return;
    raf=requestAnimationFrame(function(){
      raf=null;
      let v=evVideo();if(!v||!v.duration||!v.paused)return;
      let max=sc.scrollWidth-sc.clientWidth;
      if(max<=0)return;
      let t=(sc.scrollLeft/max)*v.duration;
      let s=document.getElementById('trimStartTxt');if(s)s.innerText=evFmt(t);
      window._evScrollT=t;
    });
    clearTimeout(evScrollTimer);
    evScrollTimer=setTimeout(function(){
      let v=evVideo();if(!v||isProgrammatic||window._evScrollT==null)return;
      if(v.paused)v.currentTime=window._evScrollT;
    },180);
  },{passive:true});
  sc.addEventListener('pointerdown',function(){isDragging=true;let v=evVideo();if(v)v.pause();});
  sc.addEventListener('pointerup',function(){isDragging=false;});
  window.addEventListener('pointerup',function(){isDragging=false;});
  sc.addEventListener('click',function(){selectClip(0,null);});
  let strip=document.getElementById('trimStrip');
  if(strip)strip.addEventListener('click',function(){selectClip(0,null);});
}
function bindTrimHandles(){
  let L=document.getElementById('trimLeft'),R=document.getElementById('trimRight');
  if(!L||!R||L._bound)return;L._bound=true;
  let drag=null,sx=0,st=0;
  function down(e,side){drag=side;sx=e.clientX;st=side==='left'?trimStart:trimEnd;try{e.target.setPointerCapture(e.pointerId);}catch(err){}e.preventDefault();e.stopPropagation();}
  L.addEventListener('pointerdown',function(e){down(e,'left');});
  R.addEventListener('pointerdown',function(e){down(e,'right');});
  window.addEventListener('pointermove',function(e){
    if(!drag)return;
    let v=evVideo();if(!v||!v.duration)return;
    let dx=(e.clientX-sx)/v.duration*8;
    if(drag==='left')trimStart=Math.max(0,Math.min(trimEnd-1,st+dx));
    else trimEnd=Math.min(v.duration,Math.max(trimStart+1,st+dx));
    let s=document.getElementById('trimStartTxt');if(s)s.innerText=evFmt(trimStart);
    let en=document.getElementById('trimEndTxt');if(en)en.innerText=evFmt(trimEnd);
  });
  window.addEventListener('pointerup',function(){drag=null;isDragging=false;});
}
function seekVideo(pct){let v=evVideo();if(!v||!v.duration)return;v.currentTime=(pct/100)*v.duration;syncEvPlayhead();}
function toggleInnerSound(btn){let v=evVideo();if(!v)return;v.muted=!v.muted;if(btn)btn.classList.toggle('on',!v.muted);let b2=document.getElementById('editSoundBtn');if(b2)b2.classList.toggle('on',!v.muted);}
function toggleSpeedPop(){let p=document.getElementById('speedPop');if(!p)return;p.style.display=(p.style.display==='flex')?'none':'flex';p.style.flexWrap='wrap';}
function setSpeed(s,btn){let v=evVideo();if(v)v.playbackRate=s;document.querySelectorAll('#speedPop .fBtn').forEach(b=>b.classList.remove('sel'));if(btn)btn.classList.add('sel');let p=document.getElementById('speedPop');if(p)p.style.display='none';toast('Speed '+s+'x');}
function loadNewVideo(e){let f=e.target.files[0];if(!f)return;stopOtherSounds();let v=evVideo(),img=evImgEl();v.src=URL.createObjectURL(f);v.style.display='block';if(img)img.style.display='none';thumbsDone=false;v.onloadedmetadata=function(){trimStart=0;splits=[];clips=[{start:0,end:10}];deselectClip();updateTimeTxt();renderTrimThumbs();renderClips();bindTrimScroll();bindTrimHandles();v.play().catch(()=>{});};}
function cutAtCurrent(){let v=evVideo();if(!v||!v.duration)return;trimStart=v.currentTime;if(selectedClip>=0)clips[selectedClip].start=trimStart;updateTimeTxt();v.currentTime=trimStart;toast('Cut '+evFmt(trimStart));}
function splitClip(){
  let v=evVideo();if(!v||!v.duration)return;
  let t=v.currentTime;
  if(t<0.2||t>v.duration-0.2){toast('Naduvulla vachu split pannu da');return;}
  if(!splits.includes(t))splits.push(t);
  splits.sort((a,b)=>a-b);
  let pts=[0,...splits,v.duration];
  clips=[];
  for(let i=0;i<pts.length-1;i++) clips.push({start:pts[i],end:pts[i+1]});
  selectedClip=clips.length-1;
  renderClips();
  let w=document.getElementById('evWrap'); if(w)w.classList.add('selected');
  let s=document.getElementById('trimStrip'); if(s)s.classList.add('selected');
  setBottomMode('clip');
  toast('Split '+evFmt(t));
}
function deleteClip(){if(selectedClip>=0){clips.splice(selectedClip,1);}let v=evVideo();if(v)v.pause();deselectClip();toast('Delete clip');}

// SECRET 1 DA - PLAYHEAD FIX, STRIP NAGARUM DA, VIDEO VA SEEK PANNAADHU DA
function syncEvPlayhead(){
  let v=evVideo();if(!v||!v.duration||isDragging)return;
  let st=document.getElementById('trimStartTxt');if(st)st.innerText=evFmt(v.currentTime||0);
  let en=document.getElementById('trimEndTxt');if(en)en.innerText=evFmt(v.duration||trimEnd||10);
  let sc=document.getElementById('trimScroll');
  if(!sc) return;
  let max=sc.scrollWidth-sc.clientWidth;
  if(max<=0) return;
  let target=(v.currentTime/v.duration)*max;
  if(Math.abs(sc.scrollLeft-target)>4){
    isProgrammatic=true;
    sc.scrollLeft=target;
    requestAnimationFrame(function(){ isProgrammatic=false; });
  }
}
window.addEventListener('load',function(){
  let v=evVideo();if(!v)return;
  v.addEventListener('play',function(){setPlayBtn(true);});
  v.addEventListener('pause',function(){setPlayBtn(false);});
  v.addEventListener('timeupdate',syncEvPlayhead);
  v.addEventListener('loadedmetadata',function(){updateTimeTxt();renderTrimThumbs();renderClips();bindTrimScroll();bindTrimHandles();});
});
