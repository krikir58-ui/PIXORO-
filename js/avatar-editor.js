// ===== PIXORO AVATAR EDITOR - v1276 - THANIIYA FILE da =====
// ✅ v1276 - Body Full da - Kaalu Perusa da - Shirt Box Illa da - Real Shirt da
// ✅ v1276 - Hi Oru Time Mattum da - 1.8 Sec Apuram Kai Keela da - Bubble OFF da
// ✅ v1276 - Colour Maathuna Marubadiyum Oru Time Hi da
// ✅ v1276 - Face Tab na Face Zoom da - Hair na Thala Zoom da - Closet na Body Zoom da
// ✅ v1276 - Veliya Circle Hi OFF da - Ulla Editor la Mattum Hi da

window.pixoroFull = { enabled:true, gender:'girl', skin:'#F1C27D', hairStyle:'puff', hairColor:'#3A2415', lips:'smile', pose:'stand', shirtStyle:'dress', shirtColor:'#FFFFFF', pantsStyle:'skirt', pantsColor:'#F1C27D', shoes:'#111111', bg:'#FF8FAB' };
window._pixoroHiPlayed = false;
window._pixoroHiTimer = null;
window._pixoroCurrentZoom = 'full';

window.pixoroPlayHiOnce = function(){
  if(window._pixoroHiPlayed) return;
  window._pixoroHiPlayed = true;
  window.pixoroFull.pose = 'hi';
  window.pixoroRenderFullAvatar();
  clearTimeout(window._pixoroHiTimer);
  window._pixoroHiTimer = setTimeout(function(){
    if(window.pixoroFull.pose==='hi'){ window.pixoroFull.pose='stand'; window.pixoroRenderFullAvatar(); }
  }, 1800);
};
window.pixoroAfterChangeHi = function(){ window._pixoroHiPlayed=false; window.pixoroPlayHiOnce(); };

window.pixoroSetGender = function(g){
  window.pixoroFull.gender=g;
  if(g==='boy'){ window.pixoroFull.hairStyle='short'; window.pixoroFull.hairColor='#1A1A1A'; window.pixoroFull.shirtStyle='tee'; window.pixoroFull.shirtColor='#FFFFFF'; window.pixoroFull.pantsStyle='pant'; window.pixoroFull.pantsColor='#222222'; window.pixoroFull.skin='#E8B88A'; }
  if(g==='girl'){ window.pixoroFull.hairStyle='puff'; window.pixoroFull.hairColor='#3A2415'; window.pixoroFull.shirtStyle='dress'; window.pixoroFull.shirtColor='#FFFFFF'; window.pixoroFull.pantsStyle='skirt'; window.pixoroFull.pantsColor='#F1C27D'; window.pixoroFull.skin='#F1C27D'; }
  window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); window.pixoroAfterChangeHi();
};
window.pixoroSetHairStyle = function(s){ window.pixoroFull.hairStyle=s; window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); window.pixoroAfterChangeHi(); };
window.pixoroSetHairColor = function(c){ window.pixoroFull.hairColor=c; window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); window.pixoroAfterChangeHi(); };
window.pixoroSetFull = function(k,v){ window.pixoroFull[k]=v; window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); window.pixoroAfterChangeHi(); };
window.pixoroSetPose = function(p){
  window.pixoroFull.pose=p;
  if(p==='hi'){ window._pixoroHiPlayed=false; window.pixoroPlayHiOnce(); }
  else window.pixoroRenderFullAvatar();
  window.pixoroSaveLocal();
};
window.pixoroSaveLocal = function(){ try{ localStorage.setItem('pixoro_full_v1276', JSON.stringify(window.pixoroFull)); localStorage.setItem('pixoro_avatar_behind_photo','1'); }catch(e){} };

window.pixoroGetHumanAvatar = function(a, outside, zoomMode){
  a = Object.assign({}, a||window.pixoroFull);
  if(outside) a.pose='stand';
  var H=a.hairColor;
  var hairs={
    short:'<path d="M68 30 C68 6 92 0 112 2 C136 4 150 20 148 44 C146 48 142 42 140 32 C132 16 108 14 94 18 C80 22 70 32 68 44 Z" fill="'+H+'"/>',
    long:'<path d="M64 18 C58 -2 90 -4 112 0 C136 4 154 20 152 58 L152 132 C152 137 144 137 144 127 L144 56 C144 30 130 18 112 18 C92 18 78 30 78 56 L78 132 C78 137 70 137 70 127 Z" fill="'+H+'"/>',
    puff:'<ellipse cx="110" cy="6" rx="36" ry="17" fill="'+H+'"/><path d="M66 26 C66 6 92 0 112 2 C136 4 150 20 148 48 C146 52 142 46 140 36 C132 18 108 16 94 20 C80 24 68 34 66 48 Z" fill="'+H+'"/><path d="M66 38 L66 110 C66 115 72 115 72 105 L72 38 Z" fill="'+H+'"/><path d="M150 38 L150 110 C150 115 144 115 144 105 L144 38 Z" fill="'+H+'"/>',
    ponytail:'<path d="M66 26 C66 6 92 0 112 2 C136 4 150 20 148 48 C146 52 142 46 140 36 C132 18 108 16 94 20 C80 24 68 34 66 48 Z" fill="'+H+'"/><path d="M148 28 C158 38 162 68 158 104 C156 114 148 114 148 104 C148 78 146 48 142 33 Z" fill="'+H+'"/>',
    bun:'<circle cx="110" cy="0" r="17" fill="'+H+'"/><path d="M66 26 C66 6 92 0 112 2 C136 4 150 20 148 48 C146 52 142 46 140 36 C132 18 108 16 94 20 C80 24 68 34 66 48 Z" fill="'+H+'"/>',
    braid:'<path d="M66 26 C66 6 92 0 112 2 C136 4 150 20 148 48 C146 52 142 46 140 36 C132 18 108 16 94 20 C80 24 68 34 66 48 Z" fill="'+H+'"/><path d="M70 58 L64 88 L72 93 L66 118 L76 123 L70 148 L80 153 L74 178 L86 183 L82 208 C82 213 90 213 90 208 L92 148 L88 118 L94 88 L90 58 Z" fill="'+H+'"/>',
    side:'<path d="M68 26 C68 6 92 0 112 2 C136 4 150 20 148 48 C146 52 140 46 138 36 C130 18 106 16 92 20 C78 24 68 34 66 48 Z" fill="'+H+'"/><path d="M140 38 L150 88 C152 98 144 98 142 88 L136 38 Z" fill="'+H+'"/>',
    curly:'<circle cx="78" cy="18" r="12" fill="'+H+'"/><circle cx="96" cy="8" r="14" fill="'+H+'"/><circle cx="118" cy="6" r="14" fill="'+H+'"/><circle cx="138" cy="16" r="12" fill="'+H+'"/><circle cx="146" cy="34" r="10" fill="'+H+'"/><path d="M68 28 C68 10 92 4 112 6 C134 8 150 22 148 46 C146 50 142 44 140 34 C132 18 108 16 94 20 C80 24 68 34 66 46 Z" fill="'+H+'"/>',
    buzz:'<path d="M72 26 C72 10 92 4 112 6 C132 8 146 20 144 40 C138 22 108 18 92 22 C80 26 72 34 72 44 Z" fill="'+H+'"/>',
    twoBun:'<circle cx="72" cy="4" r="13" fill="'+H+'"/><circle cx="148" cy="4" r="13" fill="'+H+'"/><path d="M66 26 C66 6 92 0 112 2 C136 4 150 20 148 48 C146 52 142 46 140 36 C132 18 108 16 94 20 C80 24 68 34 66 48 Z" fill="'+H+'"/>'
  };
  var hair=hairs[a.hairStyle]||hairs.short;
  var isGirl=a.gender==='girl';
  // ✅ Kaalu Full Perusa da - 210 to 318 da - Pazhaya 248 Illa da
  var legs=isGirl
    ? '<path d="M96 210 L98 318 L108 318 L110 210 Z" fill="'+a.skin+'"/><path d="M112 210 L114 318 L124 318 L126 210 Z" fill="'+a.skin+'"/>'
    : '<path d="M96 210 L94 330 L110 330 L112 210 Z" fill="'+a.pantsColor+'"/><path d="M110 210 L124 210 L126 330 L112 330 Z" fill="'+a.pantsColor+'"/>';
  // ✅ Real Shirt da - Box Illa da - Sleeve + Waist Taper da
  var shirt;
  if(a.shirtStyle==='dress'){
    shirt='<path d="M74 108 C78 100 92 94 110 94 C128 94 142 100 146 108 L150 124 L144 126 L146 210 L74 210 L76 126 L70 124 Z" fill="'+a.shirtColor+'"/><path d="M74 210 L146 210 L154 248 L66 248 Z" fill="'+a.shirtColor+'"/>';
  } else if(a.shirtStyle==='hoodie'){
    shirt='<path d="M72 108 C76 98 92 92 110 92 C128 92 144 98 148 108 L152 130 L144 134 L146 214 L74 214 L76 134 L68 130 Z" fill="'+a.shirtColor+'"/><path d="M92 94 Q110 114 128 94 L124 104 Q110 116 96 104 Z" fill="#000" opacity="0.12"/>';
  } else {
    shirt='<path d="M72 108 C76 98 92 92 110 92 C128 92 144 98 148 108 L156 128 L146 134 L148 214 L72 214 L74 134 L64 128 Z" fill="'+a.shirtColor+'"/><path d="M72 214 L148 214 L148 222 L72 222 Z" fill="#000" opacity="0.08"/>';
  }
  var pose=a.pose||'stand';
  var rightArm = (!outside && pose==='hi')
    ? '<g class="pixoro-arm-hi"><path d="M148 118 C158 98 166 82 172 68 L180 72 L164 118 L154 122 Z" fill="'+a.skin+'"/><circle cx="176" cy="64" r="9" fill="'+a.skin+'"/><path d="M170 54 L168 42 M176 50 L176 38 M182 54 L186 44" stroke="'+a.skin+'" stroke-width="4" stroke-linecap="round"/></g>'
    : '<path d="M148 118 C158 136 162 156 160 172 L152 173 L144 146 L140 122 Z" fill="'+a.skin+'"/><circle cx="156" cy="179" r="9" fill="'+a.skin+'"/>';
  var hiBubble = (!outside && pose==='hi') ? '<g class="pixoro-hi-bubble"><rect x="148" y="6" width="52" height="22" rx="11" fill="#fff"/><text x="174" y="21" text-anchor="middle" font-size="12" font-weight="800" fill="#111">Hi 👋</text></g>' : '';
  var lips = (!outside && pose==='hi') ? '<g class="pixoro-mouth"><path d="M96 74 Q110 86 124 74 Q110 78 96 74 Z" fill="#B03A3A"/></g>' : a.lips==='lipstick' ? '<path d="M96 74 Q110 86 124 74 Q110 78 96 74 Z" fill="#E91E63"/>' : '<path d="M96 74 Q110 84 124 74" stroke="#8A3A3A" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
  var vb='0 0 220 360';
  if(zoomMode==='face') vb='55 -5 110 110';
  if(zoomMode==='hair') vb='45 -10 130 130';
  if(zoomMode==='body') vb='50 80 120 180';
  if(zoomMode==='closet') vb='50 85 120 160';
  return '<svg viewBox="'+vb+'" width="100%" height="100%" style="background:transparent;display:block" preserveAspectRatio="xMidYMid meet"><g class="'+(outside?'':'pixoro-anim-body')+' pixoro-pose-'+pose+'">'
    + legs + '<ellipse cx="101" cy="336" rx="15" ry="7" fill="'+a.shoes+'"/><ellipse cx="123" cy="336" rx="15" ry="7" fill="'+a.shoes+'"/>'
    + shirt + '<rect x="100" y="82" width="20" height="18" rx="8" fill="'+a.skin+'"/>'
    + '<path d="M72 118 C62 136 58 156 60 172 L68 173 L76 146 L80 122 Z" fill="'+a.skin+'"/><circle cx="64" cy="179" r="9" fill="'+a.skin+'"/>'
    + rightArm
    + '<ellipse cx="68" cy="52" rx="7" ry="10" fill="'+a.skin+'"/><ellipse cx="152" cy="52" rx="7" ry="10" fill="'+a.skin+'"/>'
    + '<ellipse cx="110" cy="52" rx="42" ry="44" fill="'+a.skin+'"/>'
    + hair
    + '<g class="'+(outside?'':'pixoro-anim-eyes')+'"><ellipse cx="94" cy="52" rx="4.2" ry="5.2" fill="#111"/><ellipse cx="126" cy="52" rx="4.2" ry="5.2" fill="#111"/><circle cx="95" cy="50" r="1.4" fill="#fff"/><circle cx="127" cy="50" r="1.4" fill="#fff"/></g>'
    + '<path d="M84 40 Q94 34 104 40" stroke="#111" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M116 40 Q126 34 136 40" stroke="#111" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
    + '<path d="M110 52 L106 64 Q110 68 114 64" stroke="#C88A5A" stroke-width="1.5" fill="none" stroke-linecap="round"/>'
    + lips
    + '<ellipse cx="86" cy="66" rx="6" ry="3" fill="#FF8FAB" opacity="0.55"/><ellipse cx="134" cy="66" rx="6" ry="3" fill="#FF8FAB" opacity="0.55"/>'
    + hiBubble + '</g></svg>';
};
window.pixoroGetFullBodyAvatar=window.pixoroGetHumanAvatar;
window.pixoroRenderFullAvatar=function(){
  var p=document.getElementById('pixoroFullPreview');
  if(p) p.innerHTML=window.pixoroGetHumanAvatar(window.pixoroFull,false,window._pixoroCurrentZoom||'full');
  var b=document.querySelector('.pixoro-flip-back'); if(b) b.innerHTML='';
  window.pixoroShowBehindAvatar();
  window.pixoroRenderEditTwoPhotos();
};
window.pixoroShowBehindAvatar=function(){
  var wrap=document.getElementById('profilePfpWrap'); if(!wrap) return;
  if(localStorage.getItem('pixoro_avatar_behind_photo')!=='1') return;
  wrap.style.width='84px'; wrap.style.height='84px'; wrap.style.borderRadius='50%'; wrap.style.overflow='hidden'; wrap.style.position='relative';
  var old=wrap.querySelector('.pixoro-behind-avatar'); if(old) old.remove();
  var back=document.createElement('div'); back.className='pixoro-behind-avatar';
  back.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;display:flex;align-items:flex-end;justify-content:center;background:'+(window.pixoroFull.bg||'#2B3FE0');
  back.innerHTML=window.pixoroGetHumanAvatar(window.pixoroFull,true,'full');
  wrap.prepend(back);
  var img=document.getElementById('pfpImg'); if(img){ img.style.position='relative'; img.style.zIndex='2'; img.style.width='100%'; img.style.height='100%'; img.style.objectFit='cover'; img.style.borderRadius='50%'; }
};
window.pixoroRenderEditTwoPhotos=function(){
  var wrap=document.getElementById('editTwoPhotos'); if(!wrap) return;
  var photo=window.pixoroMyPhotoUrl||window.MY_PFP||window.ME_PFP||(window.VIEW_PROFILE&&(window.VIEW_PROFILE.avatar_url||window.VIEW_PROFILE.profile_pic))||'';
  wrap.innerHTML='<div style="display:flex;gap:16px;justify-content:center;align-items:flex-end">'
    +'<div onclick="pixoroOpenPhotoPicker()" class="pixoro-edit-photo-box" style="width:84px;height:84px;border-radius:50%;overflow:hidden;background:#222;cursor:pointer;border:2px solid #333;flex-shrink:0">'
    +(photo?'<img src="'+photo+'" style="width:100%;height:100%;object-fit:cover;display:block">':'<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:#888;font-size:11px;text-align:center">Photo<br>Poduu</div>')
    +'</div>'
    +'<div onclick="pixoroGoAvatarEditor()" class="pixoro-edit-avatar-box" style="width:92px;height:130px;border-radius:14px;overflow:hidden;background:'+(window.pixoroFull.bg||'#FF8FAB')+';cursor:pointer;border:2px solid #333;flex-shrink:0;display:flex;align-items:flex-end;justify-content:center">'
    +window.pixoroGetHumanAvatar(window.pixoroFull,true,'full')
    +'</div></div>'
    +'<div style="display:flex;gap:16px;justify-content:center;margin-top:6px">'
    +'<div style="width:84px;text-align:center;font-size:11px;color:#aaa">Photo</div>'
    +'<div style="width:92px;text-align:center;font-size:11px;color:#aaa">Avatar Edit</div></div>';
};
window.pixoroBox=function(override,onclick,zoomMode){
  var tmp=Object.assign({},window.pixoroFull,override||{});
  var outside = !(override&&override.pose);
  return '<div class="pixoro-mini-box" onclick="'+onclick+'"><div class="pixoro-mini-box-top"><div style="width:100%;height:100%;display:flex;align-items:flex-end;justify-content:center">'+window.pixoroGetHumanAvatar(tmp,outside,zoomMode||'full')+'</div></div></div>';
};
window.pixoroShowEditorTab=function(tab){
  document.querySelectorAll('.pixoro-tab').forEach(function(b){ b.classList.remove('active'); });
  var btns=document.querySelectorAll('.pixoro-tab');
  var idx={style:0,hair:1,makeup:2,face:3,body:4,closet:5,pose:6,bg:7}[tab]; if(btns[idx]) btns[idx].classList.add('active');
  var zoomMap={style:'full',hair:'hair',makeup:'face',face:'face',body:'body',closet:'closet',pose:'full',bg:'full'};
  window._pixoroCurrentZoom = zoomMap[tab]||'full';
  window.pixoroRenderFullAvatar();
  var c=document.getElementById('pixoroEditorContent'); if(!c) return;
  var grid=function(html){ return '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:4px 0">'+html+'</div>'; };
  if(tab==='style') c.innerHTML=grid(window.pixoroBox({gender:'boy'},"pixoroSetGender('boy')",'full')+window.pixoroBox({gender:'girl'},"pixoroSetGender('girl')",'full'));
  if(tab==='hair') c.innerHTML='<div style="font-size:12px;color:#aaa">Hair Style - Thala Zoom da</div>'+grid(['short','long','puff','ponytail','bun','braid','side','curly','buzz','twoBun'].map(function(s){ return window.pixoroBox({hairStyle:s},"pixoroSetHairStyle('"+s+"')",'hair'); }).join(''))+'<div style="font-size:12px;color:#aaa;margin-top:8px">Hair Photo - Colour Dot Illa da</div>'+grid(['#1A1A1A','#3A2415','#5C3A00','#FFD700','#FF6B6B','#0095F6','#FF8FAB','#888888'].map(function(col){ return window.pixoroBox({hairColor:col},"pixoroSetHairColor('"+col+"')",'hair'); }).join(''));
  if(tab==='face') c.innerHTML='<div style="font-size:12px;color:#aaa">Face - Zoom da</div>'+grid(['#F1C27D','#E8B88A','#C68642','#8D5524','#FFDAB9','#A0522D','#FFE0BD','#6B4226'].map(function(s){ return window.pixoroBox({skin:s},"pixoroSetFull('skin','"+s+"')",'face'); }).join(''));
  if(tab==='makeup') c.innerHTML=grid([window.pixoroBox({lips:'smile'},"pixoroSetFull('lips','smile')",'face'), window.pixoroBox({lips:'lipstick'},"pixoroSetFull('lips','lipstick')",'face'), window.pixoroBox({lips:'line'},"pixoroSetFull('lips','line')",'face')]);
  if(tab==='body') c.innerHTML=grid([window.pixoroBox({pantsStyle:'slim'},"pixoroSetFull('pantsStyle','slim')",'body'), window.pixoroBox({pantsStyle:'pant'},"pixoroSetFull('pantsStyle','pant')",'body'), window.pixoroBox({pantsStyle:'skirt'},"pixoroSetFull('pantsStyle','skirt')",'body')]);
  if(tab==='closet') c.innerHTML='<div style="font-size:12px;color:#aaa">Shirt - Body Zoom da</div>'+grid(['#0095F6','#FF8FAB','#FFFFFF','#111111','#FFD700','#00C853','#FF6B00','#8E24AA','#FF5252','#00BCD4'].map(function(col){ return window.pixoroBox({shirtColor:col},"pixoroSetFull('shirtColor','"+col+"')",'closet'); }).join(''))+'<div style="font-size:12px;color:#aaa;margin-top:8px">Pant - Body Zoom da</div>'+grid(['#222222','#111111','#0095F6','#FF8FAB','#FFFFFF','#5C3A00','#FFD700','#00C853'].map(function(col){ return window.pixoroBox({pantsColor:col},"pixoroSetFull('pantsColor','"+col+"')",'closet'); }).join(''))+'<div style="font-size:12px;color:#aaa;margin-top:8px">Shoes - Photo Paaru da</div>'+grid(['#FFFFFF','#111111','#FF5252','#0095F6','#FFD700','#FF8FAB'].map(function(col){ return window.pixoroBox({shoes:col},"pixoroSetFull('shoes','"+col+"')",'body'); }).join(''));
  if(tab==='pose') c.innerHTML=grid([window.pixoroBox({pose:'hi'},"pixoroSetPose('hi')",'full'), window.pixoroBox({pose:'wave'},"pixoroSetPose('wave')",'full'), window.pixoroBox({pose:'stand'},"pixoroSetPose('stand')",'full'), window.pixoroBox({pose:'dance'},"pixoroSetPose('dance')",'full')]);
  if(tab==='bg') c.innerHTML=grid(['#00C853','#2B3FE0','#FF8FAB','#FFD700','#8E24AA','#111111','#FF6B00','#0095F6'].map(function(col){ return window.pixoroBox({bg:col},"pixoroSetFull('bg','"+col+"');document.getElementById('pixoroBgBox').style.background='"+col+"'",'full'); }).join(''));
};
window.pixoroSaveAvatarEditor=function(){
  window.pixoroSaveLocal(); window.pixoroRenderFullAvatar();
  location.href='profile.html';
};
window.pixoroProfilePfpClick=function(){ var w=document.getElementById('profilePfpWrap'); if(w) w.classList.toggle('pixoro-fullscreen'); };
window.pixoroFlipAvatar=function(){}; window.pixoroPopOut=function(){};
document.addEventListener('DOMContentLoaded',function(){
  try{ var v=localStorage.getItem('pixoro_full_v1276')||localStorage.getItem('pixoro_full_v1275')||localStorage.getItem('pixoro_full_v1274'); if(v) window.pixoroFull=JSON.parse(v); }catch(e){}
  window.pixoroFull.pose='stand';
  var bg=document.getElementById('pixoroBgBox'); if(bg) bg.style.background=window.pixoroFull.bg||'#FF8FAB';
  window.pixoroShowEditorTab('style');
  window.pixoroRenderFullAvatar();
  setTimeout(function(){ window.pixoroPlayHiOnce(); }, 400);
});
