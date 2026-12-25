/* PIXORO EDIT-VIDEO JS v1423 FINAL da */
function evVideo(){return document.getElementById('evVid');}
function evImgEl(){return document.getElementById('evImg');}
function evFmt(s){if(!s||isNaN(s))s=0;return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');}
let trimStart=0,trimEnd=10,splits=[],selectedClip=-1,clips=[{start:0,end:10}];
let evGain=null,evCtx=null,isProgrammatic=false,isScrubbing=false;

function stopOtherSounds(){
let a=document.getElementById('pvVid');if(a){a.pause();a.muted=true;}
let b=document.getElementById('editVid');if(b)b.pause();
document.querySelectorAll('audio').forEach(x=>x.pause());
}
function setEvVolume(v){
let vid=evVideo();if(!vid)return;
let g=v/100;
try{
if(!evCtx){evCtx=new (window.AudioContext||window.webkitAudioContext)();let src=evCtx.createMediaElementSource(vid);evGain=evCtx.createGain();src.connect(evGain);evGain.connect(evCtx.destination);}
if(evCtx.state==='suspended')evCtx.resume();
if(evGain)evGain.gain.value=g;
vid.volume=Math.min(1,g);
}catch(e){vid.volume=Math.min(1,g);}
let t=document.getElementById('evVolTxt');if(t)t.innerText=v+'%';
}
function showVolPanel(){let p=document.getElementById('evVolPanel');if(p)p.style.display='block';}
function hideVolPanel(){let p=document.getElementById('evVolPanel');if(p)p.style.display='none';}
function setBottomMode(mode){
let normal=document.getElementById('normalTools');
let clip=document.getElementById('clipTools');
if(mode==='clip'){
if(normal)normal.style.display='none';
if(clip){clip.classList.add('show');clip.style.display='flex';}
}else{
if(normal)normal.style.display='flex';
if(clip){clip.classList.remove('show');clip.style.display='none';}
}
}
function selectClip(i,el){
selectedClip=i;
document.querySelectorAll('#trimStrip img').forEach(im=>im.classList.remove('sel'));
if(el)el.classList.add('sel');
setBottomMode('clip');
}
function deselectClip(){
selectedClip=-1;
document.querySelectorAll('#trimStrip img').forEach(im=>im.classList.remove('sel'));
setBottomMode('normal');
}
function openInnerEdit(){
stopOtherSounds();deselectClip();
let f=document.getElementById('pageEditVideoFull');if(!f)return;
f.classList.add('show');
let src=document.getElementById('editVid'),dst=evVideo(),img=evImgEl(),eimg=document.getElementById('editImg');
trimStart=0;splits=[];clips=[{start:0,end:10}];
if(src&&(src.currentSrc||src.src)){dst.src=src.currentSrc||src.src;if(img)img.style.display='none';dst.style.display='block';dst.muted=false;}
else if(eimg&&eimg.src){if(img){img.src=eimg.src;img.style.display='block';}dst.style.display='none';}
dst.onloadedmetadata=function(){trimEnd=dst.duration||10;clips[0].end=trimEnd;updateTimeTxt();renderTrimThumbs();setPlayBtn(false);setEvVolume(100);bindTrimScroll();};
updateTimeTxt();renderTrimThumbs();setPlayBtn(false);bindTrimScroll();
}
function closeInnerEdit(){let f=document.getElementById('pageEditVideoFull');if(f)f.classList.remove('show');let v=evVideo();if(v)v.pause();setPlayBtn(false);deselectClip();}
function setPlayBtn(p){
let b=document.getElementById('evPlayBtn');if(!b)return;
b.innerHTML=p?'<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><path d="M8 5v14M16 5v14"/></svg>':'<svg viewBox="0 0 24 24" fill="white" stroke="white" stroke-width="1.8"><path d="M7 4l13 8-13 8V4z"/></svg>';
}
function toggleEvPlay(e){if(e)e.stopPropagation();let v=evVideo();if(!v||!(v.src||v.currentSrc))return;if(v.paused)v.play().catch(()=>{});else v.pause();}
function updateTimeTxt(){
let v=evVideo();
let dur=(v&&v.duration)?v.duration:10;trimEnd=dur;
let st=document.getElementById('trimStartTxt'),en=document.getElementById('trimEndTxt');
if(st)st.innerText=evFmt(trimStart);
if(en)en.innerText=evFmt(trimEnd);
}
function renderTrimThumbs(){
let strip=document.getElementById('trimStrip'),v=evVideo();if(!strip)return;
strip.querySelectorAll('img[data-th]').forEach(e=>e.remove());
let dur=(v&&v.duration)?v.duration:10;
let count=Math.max(16,Math.ceil(dur*1.5));
let eimg=evImgEl();
if(eimg&&eimg.src&&!(v.src||v.currentSrc)){for(let i=0;i<count;i++){let im=document.createElement('img');im.setAttribute('data-th','1');im.src=eimg.src;let idx=i;im.onclick=function(){selectClip(idx,im);};strip.appendChild(im);}return;}
if(!v||!(v.src||v.currentSrc))return;
let wasPlaying=!v.paused;v.pause();
let cap=document.createElement('video');cap.muted=true;cap.playsinline=true;cap.preload='auto';cap.src=v.src||v.currentSrc;
cap.onloadeddata=function(){
let canvas=document.createElement('canvas');canvas.width=160;canvas.height=284;let ctx=canvas.getContext('2d');
let i=0;
function next(){
if(i>=count){if(wasPlaying)v.play().catch(()=>{});syncEvPlayhead();return;}
let im=document.createElement('img');im.setAttribute('data-th','1');im.style.background='#333';strip.appendChild(im);
let idx=i;im.onclick=function(){selectClip(idx,im);};
let t=(dur/count)*i+0.1;
let done=false;
function grab(){
if(done)return;done=true;
try{if(cap.readyState>=2){ctx.drawImage(cap,0,0,160,284);im.src=canvas.toDataURL('image/jpeg',0.75);}}catch(e){}
cap.removeEventListener('seeked',grab);
i++;setTimeout(next,40);
}
cap.addEventListener('seeked',grab);
setTimeout(function(){if(!done)grab();},800);
cap.currentTime=t;
}
next();
};
}
function bindTrimScroll(){
let sc=document.getElementById('trimScroll');if(!sc||sc._bound)return;sc._bound=true;
sc.addEventListener('touchstart',function(){isScrubbing=true;let v=evVideo();if(v)v.pause();},{passive:true});
sc.addEventListener('touchend',function(){
isScrubbing=false;
let v=evVideo();if(!v||!v.duration)return;
let max=sc.scrollWidth-sc.clientWidth;
if(max>0)v.currentTime=(sc.scrollLeft/max)*v.duration;
let st=document.getElementById('trimStartTxt');if(st)st.innerText=evFmt(v.currentTime);
},{passive:true});
sc.addEventListener('scroll',function(){
if(isProgrammatic||!isScrubbing)return;
let v=evVideo();if(!v||!v.duration)return;
let max=sc.scrollWidth-sc.clientWidth;
if(max>0){
let t=(sc.scrollLeft/max)*v.duration;
v.currentTime=t;
let st=document.getElementById('trimStartTxt');if(st)st.innerText=evFmt(t);
}
},{passive:true});
}
function seekVideo(pct){let v=evVideo();if(!v||!v.duration)return;v.currentTime=(pct/100)*v.duration;syncEvPlayhead();}
function toggleInnerSound(btn){let v=evVideo();if(!v)return;v.muted=!v.muted;if(btn)btn.classList.toggle('on',!v.muted);let b2=document.getElementById('editSoundBtn');if(b2)b2.classList.toggle('on',!v.muted);}
function toggleSpeedPop(){
let p=document.getElementById('speedPop');if(!p)return;
p.style.display=(p.style.display==='flex')?'none':'flex';
p.style.flexWrap='wrap';
}
function setSpeed(s,btn){
let v=evVideo();if(v)v.playbackRate=s;
document.querySelectorAll('#speedPop .fBtn').forEach(b=>b.classList.remove('sel'));
if(btn)btn.classList.add('sel');
let p=document.getElementById('speedPop');if(p)p.style.display='none';
toast('Speed '+s+'x');
}
function loadNewVideo(e){let f=e.target.files[0];if(!f)return;stopOtherSounds();let v=evVideo(),img=evImgEl();v.src=URL.createObjectURL(f);v.style.display='block';if(img)img.style.display='none';v.onloadedmetadata=function(){trimStart=0;splits=[];clips=[{start:0,end:10}];deselectClip();updateTimeTxt();renderTrimThumbs();bindTrimScroll();v.play().catch(()=>{});};}
function cutAtCurrent(){let v=evVideo();if(!v||!v.duration)return;trimStart=v.currentTime;if(selectedClip>=0)clips[selectedClip].start=trimStart;updateTimeTxt();v.currentTime=trimStart;}
function splitClip(){let v=evVideo();if(!v||!v.duration)return;let t=v.currentTime;if(!splits.includes(t))splits.push(t);splits.sort((a,b)=>a-b);if(selectedClip>=0){clips.splice(selectedClip+1,0,{start:t,end:clips[selectedClip].end});clips[selectedClip].end=t;}renderTrimThumbs();}
function deleteClip(){if(selectedClip>=0){clips.splice(selectedClip,1);}let v=evVideo();if(v)v.pause();deselectClip();renderTrimThumbs();}
function syncEvPlayhead(){
let v=evVideo();if(!v||!v.duration)return;
if(isScrubbing)return;
let sc=document.getElementById('trimScroll');
if(sc){
let max=sc.scrollWidth-sc.clientWidth;
if(max>0){
isProgrammatic=true;
sc.scrollLeft=(v.currentTime/v.duration)*max;
requestAnimationFrame(function(){isProgrammatic=false;});
}
}
let st=document.getElementById('trimStartTxt');if(st)st.innerText=evFmt(v.currentTime||0);
let en=document.getElementById('trimEndTxt');if(en)en.innerText=evFmt(v.duration||10);
}
window.addEventListener('load',function(){let v=evVideo();if(!v)return;v.addEventListener('play',function(){setPlayBtn(true);});v.addEventListener('pause',function(){setPlayBtn(false);});v.addEventListener('timeupdate',syncEvPlayhead);v.addEventListener('loadedmetadata',function(){updateTimeTxt();renderTrimThumbs();bindTrimScroll();});});
