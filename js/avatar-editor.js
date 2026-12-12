// ===== PIXORO AVATAR EDITOR - v1273 - THANIIYA FILE da =====
// ✅ v1273 - Animation 3D da - Breathe + Blink + Wave da
// ✅ v1273 - Hair Thotta Colour Maaradhu da - Style Thani / Colour Thani da
// ✅ v1273 - Hair Nariya da - Puff / Ponytail / Bun / Braid / Curly da
// ✅ v1273 - Box Name Illa da - Box Mattum da - Photo Mattum da - Nariya Box da
// ✅ v1273 - Kai Full da - Rendu Kaiyum Full ah da
// ✅ v1273 - Real Aalu Mari da - Save Panna Photo Pinnadi Avatar da

window.pixoroFull = { enabled:true, gender:'boy', skin:'#E8B88A', hairStyle:'short', hairColor:'#1A1A1A', lips:'smile', shirt:'tee', shirtColor:'#0095F6', pants:'pant', pantsColor:'#222222', shoes:'#FFFFFF', bg:'#2B3FE0' };
window.pixoroSetGender = function(g){
  window.pixoroFull.gender=g;
  if(g==='boy'){ window.pixoroFull.hairStyle='short'; window.pixoroFull.shirt='tee'; window.pixoroFull.shirtColor='#0095F6'; window.pixoroFull.pants='pant'; }
  if(g==='girl'){ window.pixoroFull.hairStyle='puff'; window.pixoroFull.shirt='dress'; window.pixoroFull.shirtColor='#FF8FAB'; window.pixoroFull.pants='skirt'; }
  window.pixoroRenderFullAvatar();
};
// ✅ Hair Style Thani da - Colour Maaradhu da
window.pixoroSetHairStyle = function(s){ window.pixoroFull.hairStyle=s; window.pixoroRenderFullAvatar(); };
// ✅ Hair Colour Thani da - Style Maaradhu da
window.pixoroSetHairColor = function(c){ window.pixoroFull.hairColor=c; window.pixoroRenderFullAvatar(); };
window.pixoroSetFull = function(k,v){ window.pixoroFull[k]=v; window.pixoroRenderFullAvatar(); };

// ✅ Real Aalu SVG - Kai Full da - Animation Group da
window.pixoroGetHumanAvatar = function(a){
  a=a||window.pixoroFull; var H=a.hairColor;
  var hairs={
    short:'<path d="M68 32 C68 8 92 2 112 4 C136 6 150 22 148 46 C146 50 142 44 140 34 C132 18 108 16 94 20 C80 24 70 34 68 46 Z" fill="'+H+'"/>',
    long:'<path d="M66 20 C60 0 92 -2 112 2 C136 6 152 22 150 60 L150 130 C150 135 142 135 142 125 L142 55 C142 30 130 18 112 18 C92 18 78 30 78 55 L78 130 C78 135 70 135 70 125 Z" fill="'+H+'"/>',
    puff:'<ellipse cx="110" cy="8" rx="34" ry="16" fill="'+H+'"/><path d="M66 28 C66 8 92 2 112 4 C136 6 150 22 148 50 C146 54 142 48 140 38 C132 20 108 18 94 22 C80 26 68 36 66 50 Z" fill="'+H+'"/><path d="M66 40 L66 110 C66 115 72 115 72 105 L72 40 Z" fill="'+H+'"/><path d="M150 40 L150 110 C150 115 144 115 144 105 L144 40 Z" fill="'+H+'"/>',
    ponytail:'<path d="M66 28 C66 8 92 2 112 4 C136 6 150 22 148 50 C146 54 142 48 140 38 C132 20 108 18 94 22 C80 26 68 36 66 50 Z" fill="'+H+'"/><path d="M148 30 C158 40 162 70 158 105 C156 115 148 115 148 105 C148 80 146 50 142 35 Z" fill="'+H+'"/>',
    bun:'<circle cx="110" cy="2" r="16" fill="'+H+'"/><path d="M66 28 C66 8 92 2 112 4 C136 6 150 22 148 50 C146 54 142 48 140 38 C132 20 108 18 94 22 C80 26 68 36 66 50 Z" fill="'+H+'"/>',
    braid:'<path d="M66 28 C66 8 92 2 112 4 C136 6 150 22 148 50 C146 54 142 48 140 38 C132 20 108 18 94 22 C80 26 68 36 66 50 Z" fill="'+H+'"/><path d="M70 60 L64 90 L72 95 L66 120 L76 125 L70 150 L80 155 L74 180 L86 185 L82 210 C82 215 90 215 90 210 L92 150 L88 120 L94 90 L90 60 Z" fill="'+H+'"/>',
    side:'<path d="M68 28 C68 8 92 2 112 4 C136 6 150 22 148 50 C146 54 140 48 138 38 C130 20 106 18 92 22 C78 26 68 36 66 50 Z" fill="'+H+'"/><path d="M140 40 L150 90 C152 100 144 100 142 90 L136 40 Z" fill="'+H+'"/>',
    curly:'<circle cx="78" cy="20" r="12" fill="'+H+'"/><circle cx="96" cy="10" r="14" fill="'+H+'"/><circle cx="118" cy="8" r="14" fill="'+H+'"/><circle cx="138" cy="18" r="12" fill="'+H+'"/><circle cx="146" cy="36" r="10" fill="'+H+'"/><path d="M68 30 C68 12 92 6 112 8 C134 10 150 24 148 48 C146 52 142 46 140 36 C132 20 108 18 94 22 C80 26 68 36 66 48 Z" fill="'+H+'"/>'
  };
  var hair=hairs[a.hairStyle]||hairs.short;
  var legs=a.gender==='girl' ? '<path d="M98 250 L100 320 L108 320 L110 250 Z" fill="'+a.skin+'"/><path d="M112 250 L114 320 L122 320 L124 250 Z" fill="'+a.skin+'"/>' : '<path d="M98 250 L96 330 L110 330 L112 250 Z" fill="'+a.pantsColor+'"/><path d="M110 250 L124 250 L126 330 L114 330 Z" fill="'+a.pantsColor+'"/>';
  var shirt=a.shirt==='dress' ? '<path d="M70 128 C70 108 90 100 110 100 C130 100 150 108 150 128 L154 250 L66 250 Z" fill="'+a.shirtColor+'"/>' : '<path d="M70 128 C70 108 90 100 110 100 C130 100 150 108 150 128 L150 250 L70 250 Z" fill="'+a.shirtColor+'"/>';
  var lips=a.lips==='lipstick' ? '<path d="M96 74 Q110 86 124 74 Q110 78 96 74 Z" fill="#E91E63"/>' : a.lips==='line' ? '<path d="M98 74 L122 74" stroke="#8A3A3A" stroke-width="2" stroke-linecap="round"/>' : '<path d="M96 74 Q110 84 124 74" stroke="#8A3A3A" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
  return '<svg viewBox="0 0 220 360" width="100%" height="100%" style="background:transparent;display:block"><g class="pixoro-anim-body">'
    + legs + '<ellipse cx="101" cy="338" rx="14" ry="7" fill="'+a.shoes+'"/><ellipse cx="123" cy="338" rx="14" ry="7" fill="'+a.shoes+'"/>'
    + shirt + '<rect x="100" y="86" width="20" height="20" rx="8" fill="'+a.skin+'"/>'
    // ✅ Kai Full da - Rendu Kaiyum Full ah - Pathi Illa da
    + '<path d="M70 122 C60 140 56 160 58 175 L66 176 L74 148 L80 124 Z" fill="'+a.skin+'"/><circle cx="62" cy="182" r="9" fill="'+a.skin+'"/>'
    + '<path d="M150 122 C160 140 164 160 162 175 L154 176 L146 148 L140 124 Z" fill="'+a.skin+'"/><circle cx="158" cy="182" r="9" fill="'+a.skin+'"/>'
    + '<ellipse cx="68" cy="52" rx="7" ry="10" fill="'+a.skin+'"/><ellipse cx="152" cy="52" rx="7" ry="10" fill="'+a.skin+'"/>'
    + '<ellipse cx="110" cy="52" rx="42" ry="44" fill="'+a.skin+'"/><ellipse cx="110" cy="60" rx="36" ry="34" fill="'+a.skin+'" opacity="0.3"/>'
    + hair
    + '<g class="pixoro-anim-eyes"><ellipse cx="94" cy="52" rx="4" ry="5" fill="#111"/><ellipse cx="126" cy="52" rx="4" ry="5" fill="#111"/><circle cx="95" cy="50" r="1.2" fill="#fff"/><circle cx="127" cy="50" r="1.2" fill="#fff"/></g>'
    + '<path d="M84 40 Q94 34 104 40" stroke="#111" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M116 40 Q126 34 136 40" stroke="#111" stroke-width="2" fill="none" stroke-linecap="round"/>'
    + '<path d="M110 52 L106 64 Q110 68 114 64" stroke="#C88A5A" stroke-width="1.5" fill="none" stroke-linecap="round"/>'
    + lips
    + '<ellipse cx="86" cy="66" rx="6" ry="3" fill="#FF8FAB" opacity="0.5"/><ellipse cx="134" cy="66" rx="6" ry="3" fill="#FF8FAB" opacity="0.5"/>'
    + '</g></svg>';
};
window.pixoroGetFullBodyAvatar=window.pixoroGetHumanAvatar;
window.pixoroRenderFullAvatar=function(){
  var p=document.getElementById('pixoroFullPreview'); if(p) p.innerHTML=window.pixoroGetHumanAvatar();
  var b=document.querySelector('.pixoro-flip-back'); if(b) b.innerHTML='';
  try{ localStorage.setItem('pixoro_full_v1273', JSON.stringify(window.pixoroFull)); }catch(e){}
};
// ✅ Box - Name Illa da - Photo Mattum da - Nariya Box da
window.pixoroBox=function(preview,onclick){
  return '<div class="pixoro-mini-box" onclick="'+onclick+'"><div class="pixoro-mini-box-top">'+preview+'</div></div>';
};
window.pixoroMiniAvatar=function(override){
  var tmp=Object.assign({},window.pixoroFull,override||{}); return '<div style="width:100%;height:100%;display:flex;align-items:flex-end;justify-content:center">'+window.pixoroGetHumanAvatar(tmp)+'</div>';
};
window.pixoroColorDot=function(color,onclick){
  return '<div class="pixoro-mini-box" onclick="'+onclick+'"><div style="width:100%;height:100%;background:'+color+'"></div></div>';
};
window.pixoroShowEditorTab=function(tab){
  document.querySelectorAll('.pixoro-tab').forEach(function(b){ b.classList.remove('active'); });
  var btns=document.querySelectorAll('.pixoro-tab');
  var idx={style:0,hair:1,makeup:2,face:3,body:4,closet:5,bg:6}[tab]; if(btns[idx]) btns[idx].classList.add('active');
  var c=document.getElementById('pixoroEditorContent'); if(!c) return;
  var row=function(html){ return '<div style="display:flex;gap:10px;overflow-x:auto;padding:4px 0">'+html+'</div>'; };
  if(tab==='style') c.innerHTML=row(window.pixoroBox(window.pixoroMiniAvatar({gender:'boy'}),"pixoroSetGender('boy')")+window.pixoroBox(window.pixoroMiniAvatar({gender:'girl'}),"pixoroSetGender('girl')"));
  if(tab==='hair') c.innerHTML='<div style="font-size:12px;color:#aaa;margin-bottom:6px">Style</div>'+row(['short','long','puff','ponytail','bun','braid','side','curly'].map(function(s){ return window.pixoroBox(window.pixoroMiniAvatar({hairStyle:s}),"pixoroSetHairStyle('"+s+"')"); }).join(''))+'<div style="font-size:12px;color:#aaa;margin:8px 0 6px">Colour - Style Maaradhu da</div>'+row(['#1A1A1A','#3A2415','#5C3A00','#FFD700','#FF6B6B','#0095F6','#FF8FAB','#888888'].map(function(col){ return window.pixoroColorDot(col,"pixoroSetHairColor('"+col+"')"); }).join(''));
  if(tab==='face') c.innerHTML=row(['#F1C27D','#E8B88A','#C68642','#8D5524','#FFDAB9','#A0522D'].map(function(s){ return window.pixoroBox(window.pixoroMiniAvatar({skin:s}),"pixoroSetFull('skin','"+s+"')"); }).join(''));
  if(tab==='makeup') c.innerHTML=row([window.pixoroBox(window.pixoroMiniAvatar({lips:'smile'}),"pixoroSetFull('lips','smile')"), window.pixoroBox(window.pixoroMiniAvatar({lips:'lipstick'}),"pixoroSetFull('lips','lipstick')"), window.pixoroBox(window.pixoroMiniAvatar({lips:'line'}),"pixoroSetFull('lips','line')")]);
  if(tab==='body') c.innerHTML=row([window.pixoroBox(window.pixoroMiniAvatar({pants:'slim'}),"pixoroSetFull('pants','slim')"), window.pixoroBox(window.pixoroMiniAvatar({pants:'pant'}),"pixoroSetFull('pants','pant')"), window.pixoroBox(window.pixoroMiniAvatar({pants:'skirt'}),"pixoroSetFull('pants','skirt')")]);
  if(tab==='closet') c.innerHTML='<div style="font-size:12px;color:#aaa;margin-bottom:6px">Shirt</div>'+row(['#0095F6','#FF8FAB','#FFFFFF','#111111','#FFD700','#00C853','#FF6B00','#8E24AA'].map(function(col){ return window.pixoroBox(window.pixoroMiniAvatar({shirtColor:col}),"pixoroSetFull('shirtColor','"+col+"')"); }).join(''))+'<div style="font-size:12px;color:#aaa;margin:8px 0 6px">Pant / Shoes</div>'+row(['#222222','#111111','#0095F6','#FF8FAB','#FFFFFF','#5C3A00'].map(function(col){ return window.pixoroBox(window.pixoroMiniAvatar({pantsColor:col}),"pixoroSetFull('pantsColor','"+col+"')"); }).join(''))+row(['#FFFFFF','#111111','#FF5252','#0095F6'].map(function(col){ return window.pixoroBox(window.pixoroMiniAvatar({shoes:col}),"pixoroSetFull('shoes','"+col+"')"); }).join(''));
  if(tab==='bg') c.innerHTML=row(['#2B3FE0','#FF8FAB','#00C853','#FFD700','#8E24AA','#111111','#FF6B00','#0095F6'].map(function(col){ return window.pixoroColorDot(col,"pixoroSetFull('bg','"+col+"');document.getElementById('pixoroBgBox').style.background='"+col+"'"); }).join(''));
};
// ✅ Save Panna - Photo Pinnadi Avatar Varum da
window.pixoroSaveAvatarEditor=function(){
  window.pixoroRenderFullAvatar();
  try{ localStorage.setItem('pixoro_avatar_behind_photo','1'); localStorage.setItem('pixoro_full_v1273', JSON.stringify(window.pixoroFull)); }catch(e){}
  location.href='profile.html';
};
window.pixoroProfilePfpClick=function(){ var w=document.getElementById('profilePfpWrap'); if(w) w.classList.toggle('pixoro-fullscreen'); };
window.pixoroFlipAvatar=function(){};
window.pixoroPopOut=function(){};
document.addEventListener('DOMContentLoaded',function(){
  try{ var v=localStorage.getItem('pixoro_full_v1273')||localStorage.getItem('pixoro_full_v1272'); if(v) window.pixoroFull=JSON.parse(v); }catch(e){}
  var bg=document.getElementById('pixoroBgBox'); if(bg) bg.style.background=window.pixoroFull.bg||'#2B3FE0';
  window.pixoroShowEditorTab('style'); window.pixoroRenderFullAvatar();
});
