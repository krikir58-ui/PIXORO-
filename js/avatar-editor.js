// ===== PIXORO AVATAR EDITOR - v1269 - THANIIYA FILE da - Edit Profile la Illa da =====
window.pixoroFull = { enabled:true, gender:'boy', pose:'hi', skin:'#F1C27D', hairColor:'#111', shirt:'#E8F4FF', pants:'#E8E8E8', faceWidth:50, cheek:50, jaw:50 };
window.pixoroSetGender = function(g){
  window.pixoroFull.gender = g;
  if(g==='boy'){ window.pixoroFull.hairColor='#111'; window.pixoroFull.shirt='#E8F4FF'; window.pixoroFull.pants='#E8E8E8'; }
  if(g==='girl'){ window.pixoroFull.hairColor='#5C3A00'; window.pixoroFull.shirt='#FF5C8A'; window.pixoroFull.pants='#FFD9E8'; }
  window.pixoroRenderFullAvatar();
};
window.pixoroGetFullBodyAvatar = function(){
  var a = window.pixoroFull;
  var isGirl = a.gender==='girl';
  var hairH = isGirl ? '18px' : '12px';
  var poseText = a.pose==='hi' ? 'Hi 👋' : a.pose==='cute' ? 'Cute 🥰' : 'Love ❤️';
  return '<div class="pixoro-full-avatar '+(isGirl?'pixoro-girl':'pixoro-boy')+'"><div class="pixoro-full-shadow"></div><div class="pixoro-full-body"><div class="pixoro-full-hat">HAT</div><div class="pixoro-full-head" style="background:'+a.skin+'"><div class="pixoro-full-hair" style="background:'+a.hairColor+';height:'+hairH+'"></div><div class="pixoro-full-eyes"><span class="pixoro-eye"></span><span class="pixoro-eye"></span></div><div class="pixoro-full-smile"></div></div><div class="pixoro-full-shirt" style="background:'+a.shirt+'"><span>🦋</span></div><div class="pixoro-full-arms"><span class="pixoro-full-arm" style="background:'+a.skin+'"></span><span class="pixoro-full-arm pixoro-full-wave" style="background:'+a.skin+'">👋</span></div><div class="pixoro-full-pants" style="background:'+a.pants+'"><span></span><span></span></div><div class="pixoro-full-shoes"><span></span><span></span></div></div><div class="pixoro-full-hi">'+poseText+'</div></div>';
};
window.pixoroRenderFullAvatar = function(){
  var p = document.getElementById('pixoroFullPreview'); if(p) p.innerHTML = window.pixoroGetFullBodyAvatar();
  try{ localStorage.setItem('pixoro_full_v1269', JSON.stringify(window.pixoroFull)); }catch(e){}
};
window.pixoroSetFull = function(k,v){ window.pixoroFull[k]=v; window.pixoroRenderFullAvatar(); };
window.pixoroShowEditorTab = function(tab){
  var c = document.getElementById('pixoroEditorContent'); if(!c) return;
  if(tab==='style'){ c.innerHTML = '<div style="font-weight:700">Boy / Girl - Orey Aalu</div><div style="display:flex;gap:8px;margin:10px 0"><button onclick="pixoroSetGender(\'boy\')">👦 Boy</button><button onclick="pixoroSetGender(\'girl\')">👧 Girl</button></div><div style="font-weight:700">Pose</div><div style="display:flex;gap:8px;margin-top:8px"><button onclick="pixoroSetFull(\'pose\',\'hi\')">👋 Hi</button><button onclick="pixoroSetFull(\'pose\',\'cute\')">🥰 Cute</button><button onclick="pixoroSetFull(\'pose\',\'love\')">❤️ Love</button></div>'; }
  if(tab==='hair'){ c.innerHTML = '<div>Hairstyle / Facial hair</div><div style="display:flex;gap:8px;margin-top:10px"><span style="width:28px;height:28px;border-radius:50%;background:#111;display:block" onclick="pixoroSetFull(\'hairColor\',\'#111\')"></span><span style="width:28px;height:28px;border-radius:50%;background:#5C3A00;display:block" onclick="pixoroSetFull(\'hairColor\',\'#5C3A00\')"></span></div>'; }
  if(tab==='face'){ c.innerHTML = '<div>Face shape / Skin tone / Eyebrows / Eyes</div><div style="font-size:12px;margin-top:10px">Face Width <input type="range" min="0" max="100" value="'+window.pixoroFull.faceWidth+'" oninput="pixoroSetFull(\'faceWidth\',this.value)" style="width:100%"></div><div style="font-size:12px">Cheek <input type="range" min="0" max="100" value="'+window.pixoroFull.cheek+'" oninput="pixoroSetFull(\'cheek\',this.value)" style="width:100%"></div><div style="font-size:12px">Jaw <input type="range" min="0" max="100" value="'+window.pixoroFull.jaw+'" oninput="pixoroSetFull(\'jaw\',this.value)" style="width:100%"></div>'; }
  if(tab==='makeup'){ c.innerHTML = '<div>Eyeshadow / Blush / Lipstick / Face paint</div>'; }
  if(tab==='body'){ c.innerHTML = '<div>Body Shape / Height</div>'; }
  if(tab==='closet'){ c.innerHTML = '<div>Tops / Bottoms / Shoes / Outfits</div><div style="display:flex;gap:8px;margin-top:10px"><button onclick="pixoroSetFull(\'shirt\',\'#E8F4FF\')">🦋 White</button><button onclick="pixoroSetFull(\'shirt\',\'#0095F6\')">Blue</button><button onclick="pixoroSetFull(\'shirt\',\'#FF5C8A\')">Pink</button></div>'; }
};
window.pixoroSaveAvatarEditor = function(){ window.pixoroRenderFullAvatar(); location.href='profile.html'; };
document.addEventListener('DOMContentLoaded', function(){
  try{ var v = localStorage.getItem('pixoro_full_v1269') || localStorage.getItem('pixoro_full_v1268'); if(v) window.pixoroFull = JSON.parse(v); }catch(e){}
  window.pixoroShowEditorTab('style'); window.pixoroRenderFullAvatar();
});
