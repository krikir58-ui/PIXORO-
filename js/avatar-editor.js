// ===== PIXORO AVATAR EDITOR - v1270 - THANIIYA FILE da - REAL MANUSHAN da - ROBOT ILLA da =====
// ✅ v1270 FIX - HAT Text Remove da - Butterfly Emoji Remove da - Kai Emoji Remove da
// ✅ v1270 FIX - Hi / Cute / Love Name Remove da - Image Remove da - Pose Text Illa da
// ✅ v1270 FIX - Background Remove da - Transparent da - Outline Remove da - Shadow Remove da
// ✅ v1270 FIX - SVG Manushan da - Face / Neck / Shirt / Kai / Kaal - Thani Thaniya Theriyum da
// ✅ v1270 FIX - Style / Hair / Makeup / Face / Body / Closet - Inga Mattum da
// ✅ v1270 FIX - Edit Profile la Illa da

window.pixoroFull = { enabled:true, gender:'boy', pose:'hi', skin:'#E8B88A', hairColor:'#1A1A1A', shirt:'#FFFFFF', pants:'#2B2B2B', faceWidth:50, cheek:50, jaw:50 };
window.pixoroSetGender = function(g){
  window.pixoroFull.gender = g;
  if(g==='boy'){ window.pixoroFull.hairColor='#1A1A1A'; window.pixoroFull.shirt='#FFFFFF'; window.pixoroFull.pants='#2B2B2B'; }
  if(g==='girl'){ window.pixoroFull.hairColor='#3A2415'; window.pixoroFull.shirt='#FF8FAB'; window.pixoroFull.pants='#3A3A3A'; }
  window.pixoroRenderFullAvatar();
};

// ✅ REAL MANUSHAN SVG da - Face / Neck / Shirt / Kai / Kaal - Thani Thani da - Nitta Nikkum da
window.pixoroGetHumanAvatar = function(){
  var a = window.pixoroFull;
  var isGirl = a.gender==='girl';
  var hairPath = isGirl ? 'M68 28 C68 8 92 2 118 6 C142 10 152 28 148 52 C146 58 142 52 142 40 C138 22 112 20 98 22 C82 24 70 34 68 52 Z' : 'M70 30 C70 10 90 4 110 6 C132 8 148 22 146 44 C144 48 140 42 138 32 C130 18 108 16 94 20 C80 24 72 32 70 44 Z';
  var waveArm = a.pose==='hi' ? 'M138 118 L162 78 L172 82 L152 122 Z' : 'M138 118 L148 162 L138 164 L128 122 Z';
  var waveHand = a.pose==='hi' ? '<circle cx="168" cy="72" r="10" fill="'+a.skin+'"/><path d="M160 62 L158 48 M168 58 L168 44 M176 62 L180 50" stroke="'+a.skin+'" stroke-width="5" stroke-linecap="round" fill="none"/>' : '<circle cx="143" cy="168" r="8" fill="'+a.skin+'"/>';
  return '<svg viewBox="0 0 220 360" width="100%" height="100%" style="background:transparent;outline:none;border:none;display:block">'
    + '<ellipse cx="110" cy="352" rx="42" ry="6" fill="rgba(0,0,0,0.10)"/>'
    + '<path d="M96 250 L94 330 L108 330 L110 250 Z" fill="'+a.pants+'"/>'
    + '<path d="M110 250 L124 250 L126 330 L112 330 Z" fill="'+a.pants+'"/>'
    + '<ellipse cx="100" cy="338" rx="14" ry="7" fill="#fff" stroke="#ddd" stroke-width="1"/>'
    + '<ellipse cx="122" cy="338" rx="14" ry="7" fill="#fff" stroke="#ddd" stroke-width="1"/>'
    + '<path d="M72 128 C72 108 90 100 110 100 C130 100 148 108 148 128 L148 250 L72 250 Z" fill="'+a.shirt+'" stroke="#e5e5e5" stroke-width="1"/>'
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
// ✅ Old Name ku Kooda Same da - Pazhaya Code Odaiyaadhu da
window.pixoroGetFullBodyAvatar = window.pixoroGetHumanAvatar;
window.pixoroRenderFullAvatar = function(){
  var p = document.getElementById('pixoroFullPreview'); if(p) p.innerHTML = window.pixoroGetHumanAvatar();
  var back = document.querySelector('.pixoro-flip-back'); if(back) back.innerHTML = window.pixoroGetHumanAvatar();
  try{ localStorage.setItem('pixoro_full_v1270', JSON.stringify(window.pixoroFull)); }catch(e){}
};
window.pixoroSetFull = function(k,v){ window.pixoroFull[k]=v; window.pixoroRenderFullAvatar(); };
window.pixoroShowEditorTab = function(tab){
  var c = document.getElementById('pixoroEditorContent'); if(!c) return;
  if(tab==='style'){ c.innerHTML = '<div style="font-weight:700">Boy / Girl - Orey Aalu</div><div style="display:flex;gap:8px;margin:10px 0"><button onclick="pixoroSetGender(\'boy\')">Boy</button><button onclick="pixoroSetGender(\'girl\')">Girl</button></div><div style="font-weight:700">Pose</div><div style="display:flex;gap:8px;margin-top:8px"><button onclick="pixoroSetFull(\'pose\',\'hi\')">Hi</button><button onclick="pixoroSetFull(\'pose\',\'cute\')">Cute</button><button onclick="pixoroSetFull(\'pose\',\'love\')">Love</button></div>'; }
  if(tab==='hair'){ c.innerHTML = '<div>Hairstyle / Facial hair</div><div style="display:flex;gap:8px;margin-top:10px"><span style="width:28px;height:28px;border-radius:50%;background:#111;display:block" onclick="pixoroSetFull(\'hairColor\',\'#111\')"></span><span style="width:28px;height:28px;border-radius:50%;background:#5C3A00;display:block" onclick="pixoroSetFull(\'hairColor\',\'#5C3A00\')"></span><span style="width:28px;height:28px;border-radius:50%;background:#FFD700;display:block" onclick="pixoroSetFull(\'hairColor\',\'#FFD700\')"></span></div>'; }
  if(tab==='face'){ c.innerHTML = '<div>Face shape / Skin tone / Eyebrows / Eyes</div><div style="font-size:12px;margin-top:10px">Face Width <input type="range" min="0" max="100" value="'+window.pixoroFull.faceWidth+'" oninput="pixoroSetFull(\'faceWidth\',this.value)" style="width:100%"></div><div style="font-size:12px">Cheek <input type="range" min="0" max="100" value="'+window.pixoroFull.cheek+'" oninput="pixoroSetFull(\'cheek\',this.value)" style="width:100%"></div><div style="font-size:12px">Jaw <input type="range" min="0" max="100" value="'+window.pixoroFull.jaw+'" oninput="pixoroSetFull(\'jaw\',this.value)" style="width:100%"></div>'; }
  if(tab==='makeup'){ c.innerHTML = '<div>Eyeshadow / Blush / Lipstick</div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:10px"><div style="background:#333;height:60px;border-radius:10px"></div><div style="background:#333;height:60px;border-radius:10px"></div><div style="background:#333;height:60px;border-radius:10px"></div><div style="background:#333;height:60px;border-radius:10px"></div></div>'; }
  if(tab==='body'){ c.innerHTML = '<div>Body Shape / Height</div><div style="font-size:12px;margin-top:10px">Body <input type="range" min="0" max="100" value="50" style="width:100%"></div><div style="font-size:12px">Height <input type="range" min="0" max="100" value="50" style="width:100%"></div>'; }
  if(tab==='closet'){ c.innerHTML = '<div>Tops / Bottoms / Shoes / Outfits</div><div style="display:flex;gap:8px;margin-top:10px"><button onclick="pixoroSetFull(\'shirt\',\'#FFFFFF\')">White</button><button onclick="pixoroSetFull(\'shirt\',\'#0095F6\')">Blue</button><button onclick="pixoroSetFull(\'shirt\',\'#FF8FAB\')">Pink</button></div>'; }
};
window.pixoroSaveAvatarEditor = function(){ window.pixoroRenderFullAvatar(); location.href='profile.html'; };
document.addEventListener('DOMContentLoaded', function(){
  try{ var v = localStorage.getItem('pixoro_full_v1270') || localStorage.getItem('pixoro_full_v1269') || localStorage.getItem('pixoro_full_v1268'); if(v) window.pixoroFull = JSON.parse(v); }catch(e){}
  window.pixoroShowEditorTab('style'); window.pixoroRenderFullAvatar();
});
