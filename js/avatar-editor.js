// ===== PIXORO AVATAR EDITOR - v1271 - THANIIYA FILE da - 1st PHOTO MARI da =====
// ✅ v1271 FIX - White Box Illa da - Box Remove da - Outline SVG Mari da
// ✅ v1271 FIX - Correct Size da - 180px da - Perusa Illa da - Chinnadha Illa da - Naduvula Nikkum da
// ✅ v1271 FIX - Colour Adjust Kezha Varaadhu da - Dot Mattum da - Slider Box Illa da
// ✅ v1271 FIX - Robot Illa da - Real Manushan da - SVG da
// ✅ v1271 FIX - HAT / Butterfly / Hi Name - Illa da
// ✅ v1271 FIX - Ella Page la Photo - Thotta Full Aagum da

window.pixoroFull = { enabled:true, gender:'boy', pose:'hi', skin:'#E8B88A', hairColor:'#1A1A1A', shirt:'#E8F4FF', pants:'#2B2B2B', faceWidth:50, cheek:50, jaw:50 };
window.pixoroSetGender = function(g){
  window.pixoroFull.gender = g;
  if(g==='boy'){ window.pixoroFull.hairColor='#1A1A1A'; window.pixoroFull.shirt='#E8F4FF'; window.pixoroFull.pants='#2B2B2B'; }
  if(g==='girl'){ window.pixoroFull.hairColor='#3A2415'; window.pixoroFull.shirt='#FF8FAB'; window.pixoroFull.pants='#3A3A3A'; }
  window.pixoroRenderFullAvatar();
};

// ✅ REAL MANUSHAN SVG da - Correct Size da - 220x360 ViewBox da - Face / Body Thani Thani da
window.pixoroGetHumanAvatar = function(){
  var a = window.pixoroFull;
  var isGirl = a.gender==='girl';
  var hairPath = isGirl ? 'M68 28 C68 8 92 2 118 6 C142 10 152 28 148 52 C146 58 142 52 142 40 C138 22 112 20 98 22 C82 24 70 34 68 52 Z' : 'M70 30 C70 10 90 4 110 6 C132 8 148 22 146 44 C144 48 140 42 138 32 C130 18 108 16 94 20 C80 24 72 32 70 44 Z';
  var waveArm = a.pose==='hi' ? 'M138 118 L162 78 L172 82 L152 122 Z' : 'M138 118 L148 162 L138 164 L128 122 Z';
  var waveHand = a.pose==='hi' ? '<circle cx="168" cy="72" r="10" fill="'+a.skin+'"/><path d="M160 62 L158 48 M168 58 L168 44 M176 62 L180 50" stroke="'+a.skin+'" stroke-width="5" stroke-linecap="round" fill="none"/>' : '<circle cx="143" cy="168" r="8" fill="'+a.skin+'"/>';
  return '<svg viewBox="0 0 220 360" width="100%" height="100%" style="background:transparent;outline:none;border:none;display:block">'
    + '<path d="M96 250 L94 330 L108 330 L110 250 Z" fill="'+a.pants+'"/>'
    + '<path d="M110 250 L124 250 L126 330 L112 330 Z" fill="'+a.pants+'"/>'
    + '<ellipse cx="100" cy="338" rx="14" ry="7" fill="#fff"/>'
    + '<ellipse cx="122" cy="338" rx="14" ry="7" fill="#fff"/>'
    + '<path d="M72 128 C72 108 90 100 110 100 C130 100 148 108 148 128 L148 250 L72 250 Z" fill="'+a.shirt+'"/>'
    + '<rect x="100" y="86" width="20" height="20" rx="8" fill="'+a.skin+'"/>'
    + '<path d="M72 118 L60 162 L70 166 L80 124 Z" fill="'+a.skin+'"/>'
    + '<circle cx="64" cy="170" r="8" fill="'+a.skin+'"/>'
    + '<path d="'+waveArm+'" fill="'+a.skin+'"/>'
    + waveHand
    + '<ellipse cx="110" cy="52" rx="42" ry="44" fill="'+a.skin+'"/>'
    + '<path d="'+hairPath+'" fill="'+a.hairColor+'"/>'
    + '<ellipse cx="94" cy="52" rx="4" ry="5" fill="#111"/><ellipse cx="126" cy="52" rx="4" ry="5" fill="#111"/><circle cx="95" cy="50" r="1.2" fill="#fff"/><circle cx="127" cy="50" r="1.2" fill="#fff"/>'
    + '<path d="M84 40 Q94 34 104 40" stroke="#111" stroke-width="2" fill="none" stroke-linecap="round"/>'
    + '<path d="M116 40 Q126 34 136 40" stroke="#111" stroke-width="2" fill="none" stroke-linecap="round"/>'
    + '<path d="M110 52 L106 64 Q110 68 114 64" stroke="#C88A5A" stroke-width="1.5" fill="none" stroke-linecap="round"/>'
    + '<path d="M96 74 Q110 84 124 74" stroke="#8A3A3A" stroke-width="2" fill="none" stroke-linecap="round"/>'
    + '</svg>';
};
window.pixoroGetFullBodyAvatar = window.pixoroGetHumanAvatar;
window.pixoroRenderFullAvatar = function(){
  var p = document.getElementById('pixoroFullPreview'); if(p) p.innerHTML = window.pixoroGetHumanAvatar();
  var back = document.querySelector('.pixoro-flip-back'); if(back) back.innerHTML = window.pixoroGetHumanAvatar();
  try{ localStorage.setItem('pixoro_full_v1271', JSON.stringify(window.pixoroFull)); }catch(e){}
};
window.pixoroSetFull = function(k,v){ window.pixoroFull[k]=v; window.pixoroRenderFullAvatar(); };

// ✅ Colour Adjust - Kezha Full ah Varaadhu da - Dot Mattum da - White Box Illa da - Slider Box Illa da
window.pixoroShowEditorTab = function(tab){
  document.querySelectorAll('.pixoro-tab').forEach(function(b){ b.classList.remove('active'); });
  var btns = document.querySelectorAll('.pixoro-tab');
  if(tab==='style' && btns[0]) btns[0].classList.add('active');
  if(tab==='hair' && btns[1]) btns[1].classList.add('active');
  if(tab==='makeup' && btns[2]) btns[2].classList.add('active');
  if(tab==='face' && btns[3]) btns[3].classList.add('active');
  if(tab==='body' && btns[4]) btns[4].classList.add('active');
  if(tab==='closet' && btns[5]) btns[5].classList.add('active');
  var c = document.getElementById('pixoroEditorContent'); if(!c) return;
  if(tab==='style'){ c.innerHTML = '<div style="display:flex;gap:20px;margin-bottom:14px"><span onclick="pixoroSetGender(\'boy\')" style="cursor:pointer;font-weight:700">Boy</span><span onclick="pixoroSetGender(\'girl\')" style="cursor:pointer;font-weight:700">Girl</span></div><div style="font-weight:700;margin-bottom:10px">Top outfits</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px"><div class="pixoro-opt" style="height:110px;display:flex;align-items:center;justify-content:center;font-size:30px" onclick="pixoroSetFull(\'shirt\',\'#E8F4FF\')">🦋</div><div class="pixoro-opt" style="height:110px;background:#0095F6" onclick="pixoroSetFull(\'shirt\',\'#0095F6\')"></div><div class="pixoro-opt" style="height:110px;background:#FF8FAB" onclick="pixoroSetFull(\'shirt\',\'#FF8FAB\')"></div></div>'; }
  if(tab==='hair'){ c.innerHTML = '<div style="font-weight:700;margin-bottom:10px">Hairstyle</div><div style="display:flex;gap:10px"><span class="pixoro-dot" style="background:#111" onclick="pixoroSetFull(\'hairColor\',\'#111\')"></span><span class="pixoro-dot" style="background:#5C3A00" onclick="pixoroSetFull(\'hairColor\',\'#5C3A00\')"></span><span class="pixoro-dot" style="background:#FFD700" onclick="pixoroSetFull(\'hairColor\',\'#FFD700\')"></span></div>'; }
  if(tab==='face'){ c.innerHTML = '<div style="font-weight:700;margin-bottom:10px">Face shape</div><div style="display:flex;gap:10px"><span class="pixoro-dot" style="background:#F1C27D" onclick="pixoroSetFull(\'skin\',\'#F1C27D\')"></span><span class="pixoro-dot" style="background:#C68642" onclick="pixoroSetFull(\'skin\',\'#C68642\')"></span><span class="pixoro-dot" style="background:#8D5524" onclick="pixoroSetFull(\'skin\',\'#8D5524\')"></span></div>'; }
  if(tab==='makeup'){ c.innerHTML = '<div style="font-weight:700">Eyeshadow / Blush / Lipstick</div><div style="display:flex;gap:10px;margin-top:10px"><span class="pixoro-dot" style="background:#FF8FAB" onclick="pixoroSetFull(\'skin\',\'#FF8FAB\')"></span><span class="pixoro-dot" style="background:#FF5C8A" onclick="pixoroSetFull(\'skin\',\'#FF5C8A\')"></span></div>'; }
  if(tab==='body'){ c.innerHTML = '<div style="font-weight:700">Body Shape</div><div style="display:flex;gap:10px;margin-top:10px"><span class="pixoro-dot" style="background:#E8E8E8" onclick="pixoroSetFull(\'pants\',\'#E8E8E8\')"></span><span class="pixoro-dot" style="background:#2B2B2B" onclick="pixoroSetFull(\'pants\',\'#2B2B2B\')"></span></div>'; }
  if(tab==='closet'){ c.innerHTML = '<div style="font-weight:700">Tops / Bottoms / Shoes</div><div style="display:flex;gap:10px;margin-top:10px"><span class="pixoro-dot" style="background:#fff" onclick="pixoroSetFull(\'shirt\',\'#FFFFFF\')"></span><span class="pixoro-dot" style="background:#0095F6" onclick="pixoroSetFull(\'shirt\',\'#0095F6\')"></span><span class="pixoro-dot" style="background:#FF8FAB" onclick="pixoroSetFull(\'shirt\',\'#FF8FAB\')"></span></div>'; }
};
window.pixoroSaveAvatarEditor = function(){ window.pixoroRenderFullAvatar(); location.href='profile.html'; };

// ✅ Ella Page la Photo - Thotta Full Aagum da - Maranum da
window.pixoroProfilePfpClick = function(){
  var wrap = document.getElementById('profilePfpWrap'); if(!wrap) return;
  if(window.pixoroFull && window.pixoroFull.enabled){ window.pixoroFlipAvatar(); }
};
window.pixoroFlipAvatar = function(){
  var wrap = document.getElementById('profilePfpWrap'); if(!wrap) return;
  window.pixoroAvatarFlipped = !window.pixoroAvatarFlipped;
  if(window.pixoroAvatarFlipped){ wrap.classList.add('pixoro-flipped'); }
  else wrap.classList.remove('pixoro-flipped');
};

document.addEventListener('DOMContentLoaded', function(){
  try{ var v = localStorage.getItem('pixoro_full_v1271') || localStorage.getItem('pixoro_full_v1270') || localStorage.getItem('pixoro_full_v1269'); if(v) window.pixoroFull = JSON.parse(v); }catch(e){}
  window.pixoroShowEditorTab('style'); window.pixoroRenderFullAvatar();
});
