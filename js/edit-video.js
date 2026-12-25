/* PIXORO EDIT-VIDEO JS v1427 FINAL da - full screen top, keela option da */
function evVideo(){return document.getElementById('evVid');}
function evImgEl(){return document.getElementById('evImg');}
function evFmt(s){if(!s||isNaN(s))s=0;return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');}
let trimStart=0,trimEnd=10,splits=[],selectedClip=-1,clips=[{start:0,end:10}];
let evGain=null,evCtx=null,isDragging=false;
function stopOtherSounds(){let a=document.getElementById('pvVid');if(a){a.pause();a.muted=true;}let b=document.getElementById('editVid');if(b)b.pause();document.querySelectorAll('audio').forEach(x=>x.pause());}
function setEvVolume(v){let vid=evVideo();if(!vid)return;let g=v/100;try{if(!evCtx){evCtx=new (window.AudioContext||window.webkitAudioContext)();let src=evCtx.createMediaElementSource(vid);evGain=evCtx.createGain();src.connect(evGain);evGain.connect(evCtx.destination);}if(evCtx.state==='suspended')evCtx.resume();if(evGain)evGain.gain.value=g;vid.volume=Math.min(1,g);}catch(e){vid.volume=Math.min(1,g);}let t=document.getElementById('evVolTxt');if(t)t.innerText=v+'%';}
function showVolPanel(){let p=document.getElementById('evVolPanel');if(p)p.style.display='block';}
function hideVolPanel(){let p=document.getElementById('evVolPanel');if(p)p.style.display='none';}
function setBottomMode(mode){let normal=document.getElementById('normalTools');let clip=document.getElementById('clipTools');if(mode==='clip'){if(normal)normal.style.display='none';if(clip){clip.classList.add('show');clip.style.display='flex';}}else{if(normal)normal.style.display='flex';if(clip){clip.classList.remove('show');clip.style.display='none';}}}
function selectClip(i,el){selectedClip=i;document.querySelectorAll('#trimStrip img').forEach(im=>im.classList.remove('sel'));if(el)el.classList.add('sel');setBottomMode('clip');}
function deselectClip(){selectedClip=-1;document.querySelectorAll('#trimStrip img').forEach(im=>im.classList.remove('sel'));setBottomMode('normal');}
function openInnerEdit(){stopOtherSounds();deselectClip();let f=document.getElementById('pageEditVideoFull');if(!f)return;f.classList.add('show');let src=document.getElementById('editVid'),dst=evVideo(),img=evImgEl(),eimg=document.getElementById('editImg');trimStart=0;splits=[];clips=[{start:0,end:10}];if(src&&(src.currentSrc||src.src)){dst.src=src.currentSrc||src.src;if(img)img.style.display='none';dst.style.display='block';dst.muted=false;}else if(eimg&&eimg.src){if(img){img.src=eimg.src;img.style.display='block';}dst.style.display='none';}dst.onloadedmetadata=function(){trimEnd=dst.duration||10;clips[0].end=trimEnd;updateTimeTxt();renderTrimThumbs();setPlayBtn(false);setEvVolume(100);bindTrimScroll();};updateTimeTxt();renderTrimThumbs();setPlayBtn(false);bindTrimScroll();}
function closeInnerEdit(){let f=document.getElementById('pageEditVideoFull');if(f)f.classList.remove('show');let v=evVideo();if(v)v.pause();setPlayBtn(false);deselectClip();}
function setPlayBtn(p){let b=document.getElementById('evPlayBtn');if(!b)return;b.innerHTML=p?'<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><path d="M8 5v14M16 5v14"/></svg>':'<svg viewBox="0 0 24 24" fill="white" stroke="white" stroke-width="1.8"><path d="M7 4l13 8-13 8V4z"/></svg>';}
function toggleEvPlay(e){if(e)e.stopPropagation();let v=evVideo();if(!v||!(v.src||v.currentSrc))return;if(v.paused)v.play().catch(()=>{});else v.pause();}
function updateTimeTxt(){let v=evVideo();let dur=(v&&v.duration)?v.duration:10;trimEnd=dur;let st=document.getElementById('trimStartTxt'),en=document.getElementById('trimEndTxt');if(st)st.innerText=evFmt(trimStart);if(en)en.innerText=evFmt(trimEnd);let b=document.getElementById('evDurBadge');if(b)b.innerText='Total '+evFmt(dur)+' • '+Math.round(dur)+' sec';}
function renderTrimThumbs(){
let strip=document.getElementById('trimStrip'),v=evVideo();if(!strip)return;
strip.innerHTML='<div class="evTrimSpacer"></div>';
let dur=(v&&v.duration)?v.duration:10;
let spacer=strip.querySelector('.evTrimSpacer');
spacer.style.width=(dur*64)+'px';spacer.style.height='64px';
let badge=document.getElementById('evDurBadge');if(badge)badge.innerText='Total '+evFmt(dur)+' • '+Math.round(dur)+' sec';
if(!v||!(v.src||v.currentSrc))return;
let tries=[1,2,3,5,0.5];let ti=0;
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
strip.style.backgroundRepeat='repeat-x';
strip.style.backgroundSize='64px 64px';
strip.style.backgroundPosition='center';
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
let box=document.querySelector('.evTrimBox');if(!box||box._bound)return;box._bound=true;let sx=0,st=0,moved=0,raf=null;
box.addEventListener('pointerdown',function(e){isDragging=true;moved=0;sx=e.clientX;let v=evVideo();if(v){st=v.currentTime;v.pause();}try{box.setPointerCapture(e.pointerId);}catch(err){}});
box.addEventListener('pointermove',function(e){if(!isDragging)return;moved=Math.max(moved,Math.abs(e.clientX-sx));if(raf)return;raf=requestAnimationFrame(function(){raf=null;let v=evVideo();if(!v||!v.duration)return;let strip=document.getElementById('trimStrip');let max=Math.max(0,strip.scrollWidth-box.clientWidth);let t=Math.max(0,Math.min(v.duration,st+((sx-e.clientX)/Math.max(1,max))*v.duration));if(max>0)strip.style.transform='translateX(-'+((t/v.duration)*max)+'px)';let s=document.getElementById('trimStartTxt');if(s)s.innerText=evFmt(t);let b=document.getElementById('evDurBadge');if(b)b.innerText=evFmt(t)+' / '+evFmt(v.duration)+' • '+Math.round(t)+' sec';window._evDragT=t;});});
box.addEventListener('pointerup',function(e){isDragging=false;let v=evVideo();if(!v)return;if(moved<12){let strip=document.getElementById('trimStrip');let max=Math.max(0,strip.scrollWidth-box.clientWidth);let ratio=max>0?(-parseFloat((strip.style.transform.match(/-?[\d.]+/)||[0])[0])/max):0;let idx=Math.floor(ratio*Math.min(30,Math.ceil(v.duration||10)));selectClip(idx,null);}if(window._evDragT!=null)v.currentTime=window._evDragT;window._evDragT=null;});
box.addEventListener('pointercancel',function(){isDragging=false;});
}
function seekVideo(pct){let v=evVideo();if(!v||!v.duration)return;v.currentTime=(pct/100)*v.duration;syncEvPlayhead();}
function toggleInnerSound(btn){let v=evVideo();if(!v)return;v.muted=!v.muted;if(btn)btn.classList.toggle('on',!v.muted);let b2=document.getElementById('editSoundBtn');if(b2)b2.classList.toggle('on',!v.muted);}
function toggleSpeedPop(){let p=document.getElementById('speedPop');if(!p)return;p.style.display=(p.style.display==='flex')?'none':'flex';p.style.flexWrap='wrap';}
function setSpeed(s,btn){let v=evVideo();if(v)v.playbackRate=s;document.querySelectorAll('#speedPop .fBtn').forEach(b=>b.classList.remove('sel'));if(btn)btn.classList.add('sel');let p=document.getElementById('speedPop');if(p)p.style.display='none';toast('Speed '+s+'x');}
function loadNewVideo(e){let f=e.target.files[0];if(!f)return;stopOtherSounds();let v=evVideo(),img=evImgEl();v.src=URL.createObjectURL(f);v.style.display='block';if(img)img.style.display='none';v.onloadedmetadata=function(){trimStart=0;splits=[];clips=[{start:0,end:10}];deselectClip();updateTimeTxt();renderTrimThumbs();bindTrimScroll();v.play().catch(()=>{});};}
function cutAtCurrent(){let v=evVideo();if(!v||!v.duration)return;trimStart=v.currentTime;if(selectedClip>=0)clips[selectedClip].start=trimStart;updateTimeTxt();v.currentTime=trimStart;toast('Cut '+evFmt(trimStart));}
function splitClip(){let v=evVideo();if(!v||!v.duration)return;let t=v.currentTime;if(!splits.includes(t))splits.push(t);splits.sort((a,b)=>a-b);toast('Split '+evFmt(t));}
function deleteClip(){if(selectedClip>=0){clips.splice(selectedClip,1);}let v=evVideo();if(v)v.pause();deselectClip();toast('Delete clip');}
function syncEvPlayhead(){let v=evVideo();if(!v||!v.duration||isDragging)return;let strip=document.getElementById('trimStrip');let box=document.querySelector('.evTrimBox');if(strip&&box){let max=Math.max(0,strip.scrollWidth-box.clientWidth);if(max>0)strip.style.transform='translateX(-'+((v.currentTime/v.duration)*max)+'px)';}let st=document.getElementById('trimStartTxt');if(st)st.innerText=evFmt(v.currentTime||0);let en=document.getElementById('trimEndTxt');if(en)en.innerText=evFmt(v.duration||10);let b=document.getElementById('evDurBadge');if(b)b.innerText=evFmt(v.currentTime)+' / '+evFmt(v.duration)+' • '+Math.round(v.currentTime)+' sec';}
window.addEventListener('load',function(){let v=evVideo();if(!v)return;v.addEventListener('play',function(){setPlayBtn(true);});v.addEventListener('pause',function(){setPlayBtn(false);});v.addEventListener('timeupdate',syncEvPlayhead);v.addEventListener('loadedmetadata',function(){updateTimeTxt();renderTrimThumbs();bindTrimScroll();});});
