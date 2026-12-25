/* PIXORO EDIT-VIDEO JS v1412 FINAL da */
function evVideo(){return document.getElementById('evVid');}
function evImgEl(){return document.getElementById('evImg');}
function evToast(m){return;}
function evFmt(s){if(!s||isNaN(s))s=0;let m=Math.floor(s/60);let sec=Math.floor(s%60);return m+':'+String(sec).padStart(2,'0');}
let trimStart=0,trimEnd=10,splits=[];
function stopOtherSounds(){
let a=document.getElementById('pvVid');if(a){a.pause();a.muted=true;}
let b=document.getElementById('editVid');if(b)b.pause();
document.querySelectorAll('audio').forEach(x=>x.pause());
}
function openInnerEdit(){
stopOtherSounds();
let f=document.getElementById('pageEditVideoFull');if(f)f.classList.add('show');
let src=document.getElementById('editVid'),dst=evVideo(),img=evImgEl(),eimg=document.getElementById('editImg');
trimStart=0;splits=[];
if(src&&(src.src||src.currentSrc)){dst.src=src.currentSrc||src.src;if(img)img.style.display='none';dst.style.display='block';dst.muted=false;}
else if(eimg&&eimg.src){if(img){img.src=eimg.src;img.style.display='block';}dst.style.display='none';}
dst.onloadedmetadata=()=>{trimEnd=Math.min(dst.duration||10,10);buildEvRuler();renderTrimThumbs();setPlayBtn(false);};
buildEvRuler();renderTrimThumbs();setPlayBtn(false);
}
function closeInnerEdit(){let f=document.getElementById('pageEditVideoFull');if(f)f.classList.remove('show');let v=evVideo();if(v)v.pause();setPlayBtn(false);}
function setPlayBtn(p){
let b=document.getElementById('evPlayBtn');if(!b)return;
b.innerHTML=p?'<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><path d="M8 5v14M16 5v14"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><path d="M7 4l13 8-13 8V4z"/></svg>';
b.classList.toggle('playing',p);
let c=document.getElementById('centerPlay');if(c)c.style.display='none';
}
function toggleEvPlay(e){if(e)e.stopPropagation();let v=evVideo();if(!v||(!v.src&&!v.currentSrc))return;if(v.paused)v.play().catch(()=>{});else v.pause();}
function buildEvRuler(){
let v=evVideo(),inner=document.getElementById('evRulerInner');if(!inner)return;inner.innerHTML='';
let dur=(v&&v.duration)?Math.min(v.duration,10):10;trimEnd=dur;
for(let t=0;t<=Math.ceil(dur);t++){let s=document.createElement('span');s.style.left=(t*28)+'px';s.innerText=evFmt(t);inner.appendChild(s);}
let st=document.getElementById('trimStartTxt'),en=document.getElementById('trimEndTxt'),du=document.getElementById('trimDurTxt');
if(st)st.innerText=evFmt(trimStart);if(en)en.innerText=evFmt(trimEnd);if(du)du.innerText=evFmt(trimEnd-trimStart);
}
function renderTrimThumbs(){
let strip=document.getElementById('trimStrip'),v=evVideo();if(!strip)return;
strip.querySelectorAll('img[data-th]').forEach(e=>e.remove());
let dur=(v&&v.duration)?Math.min(v.duration,10):10;
let count=5;
let eimg=evImgEl();
if(eimg&&eimg.src&&!v.src){for(let i=0;i<count;i++){let im=document.createElement('img');im.setAttribute('data-th','1');im.src=eimg.src;strip.appendChild(im);}return;}
if(!v||!v.src)return;
let cap=document.createElement('video');cap.muted=true;cap.playsinline=true;cap.src=v.src||v.currentSrc;
cap.onloadedmetadata=function(){
let canvas=document.createElement('canvas');canvas.width=160;canvas.height=120;let ctx=canvas.getContext('2d');
for(let i=0;i<count;i++){
let im=document.createElement('img');im.setAttribute('data-th','1');im.style.background='#222';strip.appendChild(im);
let t=(dur/count)*i+0.1;
im.onclick=(function(time){return function(){v.currentTime=time;v.play().catch(()=>{});};})(t);
let h=function(){try{ctx.drawImage(cap,0,0,160,120);im.src=canvas.toDataURL('image/jpeg',0.75);}catch(e){}cap.removeEventListener('seeked',h);};
cap.addEventListener('seeked',h);setTimeout(()=>{cap.currentTime=t;},i*180);
}
};
splits.forEach(function(sp){let line=document.createElement('div');line.style.cssText='position:absolute;top:0;bottom:0;width:3px;background:#fff;left:'+(sp/dur*100)+'%;z-index:5';strip.appendChild(line);});
}
function seekVideo(pct){let v=evVideo();if(!v||!v.duration)return;v.currentTime=(pct/100)*Math.min(v.duration,10);syncEvPlayhead();}
function toggleInnerSound(btn){let v=evVideo();if(!v)return;v.muted=!v.muted;if(btn)btn.classList.toggle('on',!v.muted);let b2=document.getElementById('editSoundBtn');if(b2)b2.classList.toggle('on',!v.muted);}
function toggleSpeedPop(){let p=document.getElementById('speedPop');if(!p)return;p.style.display=p.style.display==='flex'?'none':'flex';}
function setSpeed(s,btn){let v=evVideo();if(v)v.playbackRate=s;document.querySelectorAll('#speedPop .fBtn').forEach(b=>b.classList.remove('sel'));if(btn)btn.classList.add('sel');toggleSpeedPop();}
function loadNewVideo(e){let f=e.target.files[0];if(!f)return;stopOtherSounds();let v=evVideo(),img=evImgEl();v.src=URL.createObjectURL(f);v.style.display='block';if(img)img.style.display='none';v.onloadedmetadata=()=>{trimStart=0;splits=[];buildEvRuler();renderTrimThumbs();v.play().catch(()=>{});};}
function cutAtCurrent(){let v=evVideo();if(!v||!v.duration)return;trimStart=v.currentTime;if(trimStart>=trimEnd)trimEnd=Math.min(v.duration,10);buildEvRuler();v.currentTime=trimStart;}
function splitClip(){let v=evVideo();if(!v||!v.duration)return;let t=v.currentTime;if(!splits.includes(t))splits.push(t);splits.sort((a,b)=>a-b);renderTrimThumbs();}
function deleteClip(){let v=evVideo();if(v){v.pause();v.removeAttribute('src');v.load();}let strip=document.getElementById('trimStrip');if(strip)strip.innerHTML='<img id="trimThumb">';trimStart=0;trimEnd=10;splits=[];buildEvRuler();}
function syncEvPlayhead(){let v=evVideo(),inner=document.getElementById('evRulerInner');if(!v||!inner)return;inner.style.transform='translateX(-'+(Math.min(v.currentTime,10)*28)+'px)';let st=document.getElementById('trimStartTxt');if(st)st.innerText=evFmt(Math.max(trimStart,Math.min(v.currentTime,10)));if(v.currentTime>=10)v.pause();}
window.addEventListener('load',()=>{let v=evVideo();if(!v)return;v.addEventListener('play',()=>setPlayBtn(true));v.addEventListener('pause',()=>setPlayBtn(false));v.addEventListener('timeupdate',syncEvPlayhead);v.addEventListener('loadedmetadata',()=>{buildEvRuler();renderTrimThumbs();});});
