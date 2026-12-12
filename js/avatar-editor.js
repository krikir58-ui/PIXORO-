// ===== PIXORO AVATAR EDITOR - v1272 - THANIIYA FILE da =====
// ✅ v1272 FIX - Veliya Auto Flip Illa da - Nitta Nikkum da - Flip OFF da
// ✅ v1272 FIX - Cute / Hi / Pink Box / Name - Ellam Remove da
// ✅ v1272 FIX - Ulla - Ellathukum Colour Illa da - Ovvonnum Thaniya Kutti Box + Photo da
// ✅ v1272 FIX - Boy na Boy Mari - Girl na Girl Mari da - Hair / Body / Shirt / Pant Thani da
// ✅ v1272 FIX - Photo va Thotta - Andha Option Mattum Thaniya Varum da
// ✅ v1272 FIX - Butterfly / Emoji Illa da - White Box Illa da

window.pixoroFull = { enabled:true, gender:'boy', skin:'#E8B88A', hair:'short', hairColor:'#1A1A1A', shirt:'tee', shirtColor:'#0095F6', pants:'pant', pantsColor:'#222222' };

// ✅ Boy / Girl - Full ah Maaru da - Hair / Body / Shirt / Pant Ellam Maaru da
window.pixoroSetGender = function(g){
  window.pixoroFull.gender = g;
  if(g==='boy'){ window.pixoroFull.hair='short'; window.pixoroFull.hairColor='#1A1A1A'; window.pixoroFull.shirt='tee'; window.pixoroFull.shirtColor='#0095F6'; window.pixoroFull.pants='pant'; window.pixoroFull.pantsColor='#222222'; window.pixoroFull.skin='#E8B88A'; }
  if(g==='girl'){ window.pixoroFull.hair='long'; window.pixoroFull.hairColor='#3A2415'; window.pixoroFull.shirt='dress'; window.pixoroFull.shirtColor='#FF8FAB'; window.pixoroFull.pants='skirt'; window.pixoroFull.pantsColor='#FF8FAB'; window.pixoroFull.skin='#F1C27D'; }
  window.pixoroRenderFullAvatar();
};

// ✅ Real Manushan SVG - Boy / Girl Thani da - Nitta Nikkum da - Aadadhu da - Wave Illa da
window.pixoroGetHumanAvatar = function(){
  var a = window.pixoroFull; var isGirl = a.gender==='girl';
  var hair = isGirl ? 'M66 55 C60 10 90 0 110 2 C135 4 152 20 150 55 L142 55 C142 30 130 18 110 18 C90 18 78 30 78 55 Z M66 55 L66 120 C66 125 72 125 72 110 L72 55 Z M150 55 L150 120 C150 125 144 125 144 110 L144 55 Z' : 'M70 30 C70 10 90 4 110 6 C132 8 148 22 146 44 C144 48 140 42 138 32 C130 18 108 16 94 20 C80 24 72 32 70 44 Z';
  var body = isGirl ? '<path d="M72 128 C72 108 90 100 110 100 C130 100 148 108 148 128 L152 250 L68 250 Z" fill="'+a.shirtColor+'"/>' : '<path d="M72 128 C72 108 90 100 110 100 C130 100 148 108 148 128 L148 250 L72 250 Z" fill="'+a.shirtColor+'"/>';
  var legs = isGirl ? '<path d="M96 250 L98 320 L106 320 L108 250 Z" fill="'+a.skin+'"/><path d="M112 250 L114 320 L122 320 L124 250 Z" fill="'+a.skin+'"/>' : '<path d="M96 250 L94 330 L108 330 L110 250 Z" fill="'+a.pantsColor+'"/><path d="M110 250 L124 250 L126 330 L112 330 Z" fill="'+a.pantsColor+'"/>';
  return '<svg viewBox="0 0 220 360" width="100%" height="100%" style="background:transparent;outline:none;border:none;display:block">'
    + legs + '<ellipse cx="100" cy="338" rx="14" ry="7" fill="#fff"/><ellipse cx="122" cy="338" rx="14" ry="7" fill="#fff"/>'
    + body + '<rect x="100" y="86" width="20" height="20" rx="8" fill="'+a.skin+'"/>'
    + '<path d="M72 118 L60 162 L70 166 L80 124 Z" fill="'+a.skin+'"/><circle cx="64" cy="170" r="8" fill="'+a.skin+'"/>'
    + '<path d="M148 118 L140 162 L150 166 L160 124 Z" fill="'+a.skin+'"/><circle cx="156" cy="170" r="8" fill="'+a.skin+'"/>'
    + '<ellipse cx="110" cy="52" rx="42" ry="44" fill="'+a.skin+'"/><path d="'+hair+'" fill="'+a.hairColor+'"/>'
    + '<ellipse cx="94" cy="52" rx="4" ry="5" fill="#111"/><ellipse cx="126" cy="52" rx="4" ry="5" fill="#111"/>'
    + '<path d="M84 40 Q94 34 104 40" stroke="#111" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M116 40 Q126 34 136 40" stroke="#111" stroke-width="2" fill="none" stroke-linecap="round"/>'
    + '<path d="M110 52 L106 64 Q110 68 114 64" stroke="#C88A5A" stroke-width="1.5" fill="none" stroke-linecap="round"/>'
    + '<path d="M96 74 Q110 84 124 74" stroke="#8A3A3A" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
};
window.pixoroGetFullBodyAvatar = window.pixoroGetHumanAvatar;
window.pixoroRenderFullAvatar = function(){
  var p=document.getElementById('pixoroFullPreview'); if(p) p.innerHTML=window.pixoroGetHumanAvatar();
  var b=document.querySelector('.pixoro-flip-back'); if(b) b.innerHTML='';
  try{ localStorage.setItem('pixoro_full_v1272', JSON.stringify(window.pixoroFull)); }catch(e){}
};
window.pixoroSetFull = function(k,v){ window.pixoroFull[k]=v; window.pixoroRenderFullAvatar(); };

// ✅ Kutti Box - Photo voda - Kezha Thaniya Varum da - Photo va Thotta Andha Option Mattum da
window.pixoroMiniBox = function(label, bg, onclick){
  return '<div class="pixoro-mini-box" onclick="'+onclick+'"><div class="pixoro-mini-box-top" style="background:'+bg+'"><div style="width:36px;height:60px;overflow:hidden">'+window.pixoroGetHumanAvatar()+'</div></div><div class="pixoro-mini-box-label">'+label+'</div></div>';
};

// ✅ Ellathukum Colour Illa da - Ovvonnum Thaniya da
window.pixoroShowEditorTab = function(tab){
  document.querySelectorAll('.pixoro-tab').forEach(function(b){ b.classList.remove('active'); });
  var btns=document.querySelectorAll('.pixoro-tab');
  if(tab==='style' && btns[0]) btns[0].classList.add('active');
  if(tab==='hair' && btns[1]) btns[1].classList.add('active');
  if(tab==='makeup' && btns[2]) btns[2].classList.add('active');
  if(tab==='face' && btns[3]) btns[3].classList.add('active');
  if(tab==='body' && btns[4]) btns[4].classList.add('active');
  if(tab==='closet' && btns[5]) btns[5].classList.add('active');
  var c=document.getElementById('pixoroEditorContent'); if(!c) return;
  if(tab==='style'){ c.innerHTML='<div style="display:flex;gap:10px;overflow-x:auto">'+window.pixoroMiniBox('Boy','#0095F6',"pixoroSetGender('boy')")+window.pixoroMiniBox('Girl','#FF8FAB',"pixoroSetGender('girl')")+'</div>'; }
  if(tab==='hair'){ c.innerHTML='<div style="display:flex;gap:10px;overflow-x:auto">'+window.pixoroMiniBox('Short','#222',"pixoroSetFull('hair','short')")+window.pixoroMiniBox('Long','#222',"pixoroSetFull('hair','long')")+window.pixoroMiniBox('Black','#111',"pixoroSetFull('hairColor','#111')")+window.pixoroMiniBox('Brown','#5C3A00',"pixoroSetFull('hairColor','#5C3A00')")+'</div>'; }
  if(tab==='face'){ c.innerHTML='<div style="display:flex;gap:10px;overflow-x:auto">'+window.pixoroMiniBox('Light','#F1C27D',"pixoroSetFull('skin','#F1C27D')")+window.pixoroMiniBox('Medium','#C68642',"pixoroSetFull('skin','#C68642')")+window.pixoroMiniBox('Dark','#8D5524',"pixoroSetFull('skin','#8D5524')")+'</div>'; }
  if(tab==='makeup'){ c.innerHTML='<div style="display:flex;gap:10px;overflow-x:auto">'+window.pixoroMiniBox('No Makeup','#222',"pixoroSetFull('skin','#E8B88A')")+window.pixoroMiniBox('Blush','#FF8FAB',"pixoroSetFull('skin','#FFC0CB')")+'</div>'; }
  if(tab==='body'){ c.innerHTML='<div style="display:flex;gap:10px;overflow-x:auto">'+window.pixoroMiniBox('Slim','#222',"pixoroSetFull('pantsColor','#222')")+window.pixoroMiniBox('Normal','#444',"pixoroSetFull('pantsColor','#444')")+'</div>'; }
  if(tab==='closet'){ c.innerHTML='<div style="display:flex;gap:10px;overflow-x:auto">'+window.pixoroMiniBox('Blue Tee','#0095F6',"pixoroSetFull('shirtColor','#0095F6')")+window.pixoroMiniBox('Pink','#FF8FAB',"pixoroSetFull('shirtColor','#FF8FAB')")+window.pixoroMiniBox('White','#eee',"pixoroSetFull('shirtColor','#FFFFFF')")+window.pixoroMiniBox('Black Pant','#111',"pixoroSetFull('pantsColor','#111')")+'</div>'; }
};
window.pixoroSaveAvatarEditor = function(){ window.pixoroRenderFullAvatar(); location.href='profile.html'; };

// ✅ Veliya - Auto Flip Illa da - Thotta Mattum Full Aagum da - Nitta Nikkum da
window.pixoroProfilePfpClick = function(){
  var wrap=document.getElementById('profilePfpWrap'); if(!wrap) return;
  wrap.classList.toggle('pixoro-fullscreen');
};
window.pixoroFlipAvatar = function(){ /* Auto Flip Remove da */ };
window.pixoroPopOut = function(){ /* Cute Pop Remove da */ };

document.addEventListener('DOMContentLoaded', function(){
  try{ var v=localStorage.getItem('pixoro_full_v1272')||localStorage.getItem('pixoro_full_v1271'); if(v) window.pixoroFull=JSON.parse(v); }catch(e){}
  window.pixoroShowEditorTab('style'); window.pixoroRenderFullAvatar();
});
