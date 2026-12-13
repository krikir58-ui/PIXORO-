// ===== PIXORO REALISTIC AVATAR - V1 - v1278 FIX da =====
// ✅ GLB Illana Pazhaya Real Aalu SVG Varum da - Blank Varadhu da
// ✅ Colour Maathuna Marubadiyum Oru Time Hi da
// ✅ Profile ku Save Aagum da

(function () {
  "use strict";
  const KEY = "pixoro_3d_avatar_settings";
  const state = { rotation: 0, colors: { Skin: "#F1C27D", Hair: "#3A2415", Top: "#FFFFFF", Bottom: "#FF8FAB" } };
  let scene, camera, renderer, controls, avatar, mixer, ready = false;
  const container = document.getElementById("pixoro3dViewer");
  if (!container) return;

  function loadSaved(){
    try{
      const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
      if(typeof saved.rotation==="number") state.rotation=saved.rotation;
      if(saved.colors) Object.assign(state.colors, saved.colors);
      const old = JSON.parse(localStorage.getItem('pixoro_full_v1278')||localStorage.getItem('pixoro_full_v1276')||"{}");
      if(old.skin) state.colors.Skin=old.skin;
      if(old.hairColor) state.colors.Hair=old.hairColor;
      if(old.shirtColor) state.colors.Top=old.shirtColor;
      if(old.pantsColor) state.colors.Bottom=old.pantsColor;
    }catch(e){}
  }
  function showStatus(m){ const el=document.getElementById("pixoro3dStatus"); if(el) el.textContent=m; }
  function saveLocal(){
    try{ localStorage.setItem(KEY, JSON.stringify({rotation:state.rotation, colors:state.colors})); }catch(e){}
    try{
      const old = JSON.parse(localStorage.getItem('pixoro_full_v1278')||"{}");
      old.skin=state.colors.Skin; old.hairColor=state.colors.Hair; old.shirtColor=state.colors.Top; old.pantsColor=state.colors.Bottom;
      if(!old.gender) old.gender='girl'; if(!old.hairStyle) old.hairStyle='puff'; if(!old.shirtStyle) old.shirtStyle='dress';
      if(!old.pantsStyle) old.pantsStyle='skirt'; if(!old.shoes) old.shoes='#111111'; if(!old.bg) old.bg='#FF8FAB'; if(!old.pose) old.pose='stand';
      localStorage.setItem('pixoro_full_v1278', JSON.stringify(old));
      localStorage.setItem('pixoro_avatar_behind_photo','1');
    }catch(e){}
  }
  function save(){ saveLocal(); showStatus("Avatar settings saved! 🔥"); setTimeout(()=>{ location.href='profile.html'; },600); }

  // ✅ FALLBACK - GLB Illana Real Aalu Mari SVG da - Pazhaya Mari da
  function showFallbackAvatar(){
    container.innerHTML = '<div id="pixoroFullPreview" style="width:230px;height:430px;display:flex;align-items:flex-end;justify-content:center"></div>';
    if(typeof window.pixoroGetHumanAvatar==='function'){
      const p=document.getElementById('pixoroFullPreview');
      if(p) p.innerHTML = window.pixoroGetHumanAvatar({gender:'girl',skin:state.colors.Skin,hairStyle:'puff',hairColor:state.colors.Hair,lips:'smile',pose:window._pixoroFallbackPose||'stand',shirtStyle:'dress',shirtColor:state.colors.Top,pantsStyle:'skirt',pantsColor:state.colors.Bottom,shoes:'#111111',bg:'#FF8FAB'}, false);
    }
    showStatus("Real Avatar Ready da - GLB Illa da");
  }
  window._pixoroFallbackPose='stand';
  window.pixoro3dFallbackHiOnce = function(){
    window._pixoroFallbackPose='hi'; showFallbackAvatar();
    setTimeout(function(){ window._pixoroFallbackPose='stand'; showFallbackAvatar(); },1800);
  };

  async function init(){
    try{
      const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js");
      const { GLTFLoader } = await import("https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js");
      const { OrbitControls } = await import("https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js");

      scene = new THREE.Scene(); scene.background = new THREE.Color("#15151d");
      camera = new THREE.PerspectiveCamera(35, container.clientWidth/container.clientHeight, 0.1, 100);
      camera.position.set(0,1.4,5);
      renderer = new THREE.WebGLRenderer({antialias:true, alpha:false});
      renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
      renderer.setSize(container.clientWidth, container.clientHeight);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      container.replaceChildren(renderer.domElement);
      scene.add(new THREE.HemisphereLight(0xffffff,0x444455,2));
      const light=new THREE.DirectionalLight(0xffffff,3); light.position.set(3,5,5); scene.add(light);
      const fill=new THREE.DirectionalLight(0xffb6d0,1); fill.position.set(-3,2,-3); scene.add(fill);
      controls=new OrbitControls(camera, renderer.domElement);
      controls.enableDamping=true; controls.enablePan=false; controls.minDistance=2; controls.maxDistance=8; controls.target.set(0,1.15,0);

      const loader=new GLTFLoader();
      loader.load("assets/pixoro-human.glb",
        function(gltf){
          avatar=gltf.scene;
          const box=new THREE.Box3().setFromObject(avatar);
          const size=box.getSize(new THREE.Vector3());
          const center=box.getCenter(new THREE.Vector3());
          if(!size.y){ showFallbackAvatar(); return; }
          avatar.position.x=-center.x; avatar.position.y=-box.min.y; avatar.position.z=-center.z;
          avatar.scale.setScalar(2.4/size.y);
          scene.add(avatar);
          if(gltf.animations.length){ mixer=new THREE.AnimationMixer(avatar); mixer.clipAction(gltf.animations[0]).play(); }
          applyColors(); avatar.rotation.y=state.rotation; ready=true; showStatus("3D Avatar Loaded");
        },
        undefined,
        function(error){
          console.error("PIXORO MODEL ERROR",error);
          showFallbackAvatar(); // ✅ Blank Illa da - Real Aalu Varum da
          setTimeout(()=>window.pixoro3dFallbackHiOnce(),400);
        }
      );
      const clock=new THREE.Clock();
      function animate(){ requestAnimationFrame(animate); const d=clock.getDelta(); if(mixer) mixer.update(d); if(controls) controls.update(); if(renderer) renderer.render(scene,camera); }
      animate();
      window.addEventListener("resize", resize);
    }catch(e){
      console.error("PIXORO 3D ERROR",e);
      showFallbackAvatar();
      setTimeout(()=>window.pixoro3dFallbackHiOnce(),400);
    }
  }
  function resize(){ if(!renderer||!camera) return; const w=container.clientWidth,h=container.clientHeight; if(!w||!h) return; camera.aspect=w/h; camera.updateProjectionMatrix(); renderer.setSize(w,h); }
  function applyColors(){
    if(!avatar) { showFallbackAvatar(); return; }
    avatar.traverse(function(obj){
      if(!obj.isMesh) return;
      const mats=Array.isArray(obj.material)?obj.material:[obj.material];
      mats.forEach(function(mat){
        if(!mat) return; const name=(mat.name||"").toLowerCase();
        Object.keys(state.colors).forEach(function(key){ if(name===key.toLowerCase()){ mat.color.set(state.colors[key]); mat.needsUpdate=true; } });
      });
    });
  }
  window.Pixoro3D={
    rotate(d){ if(avatar) avatar.rotation.y+=d*Math.PI/4; state.rotation=avatar?avatar.rotation.y:state.rotation; },
    reset(){ if(avatar) avatar.rotation.y=0; state.rotation=0; if(camera){camera.position.set(0,1.4,5);} if(controls){controls.target.set(0,1.15,0); controls.update();} },
    color(name,value){ if(!state.colors.hasOwnProperty(name)) return; state.colors[name]=value; applyColors(); saveLocal(); if(!avatar) window.pixoro3dFallbackHiOnce(); },
    save, isReady(){return ready;}
  };
  // Colour Inputs ah Connect Pannu da
  function bindColor(id,key){
    const el=document.getElementById(id); if(!el) return;
    el.value=state.colors[key];
    el.addEventListener('input', function(){ state.colors[key]=el.value; window.Pixoro3D.color(key, el.value); });
  }
  loadSaved();
  bindColor('pixoroSkinColor','Skin'); bindColor('pixoroHairColor','Hair'); bindColor('pixoroShirtColor','Top'); bindColor('pixoroPantsColor','Bottom');
  init();
})();
