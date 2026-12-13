import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const viewer = document.getElementById('pixoro3dViewer');
if (viewer) {
  viewer.style.position = 'relative';
  const box = document.createElement('div');
  box.id = 'pixoro3dCanvasBox';
  box.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:5;touch-action:none;cursor:grab;';
  viewer.appendChild(box);

  const bubble=document.createElement('div');
  bubble.style.cssText='position:absolute;top:70px;left:50%;transform:translateX(-50%);background:white;color:black;padding:8px 18px;border-radius:20px;font-weight:bold;z-index:20;display:none;font-size:18px;';
  viewer.appendChild(bubble);
  function say(txt){ bubble.innerText=txt; bubble.style.display='block'; try{ speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(txt)); }catch(e){} setTimeout(()=>bubble.style.display='none',2000); }
  function hideOnly2D(){ const p=document.getElementById('pixoroFullPreview'); if(p) p.style.setProperty('display','none','important'); }
  hideOnly2D(); setInterval(hideOnly2D,300);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 1, 4); camera.lookAt(0,1,0);
  const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  box.appendChild(renderer.domElement);
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;';

  scene.add(new THREE.AmbientLight(0xffffff, 2.4));
  const l = new THREE.DirectionalLight(0xffffff, 2); l.position.set(2,3,4); scene.add(l);

  function resize(){ const w=box.clientWidth||300,h=box.clientHeight||400; renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix(); }
  resize(); addEventListener('resize', resize);

  let group=new THREE.Group(); scene.add(group);
  let bones={}, pose='stand', t=0;

  function findBones(root){ root.traverse(o=>{ if(o.isBone){ o.userData.bind=o.rotation.clone(); bones[o.name.toLowerCase()]=o; } }); }
  function getBone(want){ return Object.values(bones).find(b=>b.name.toLowerCase().includes(want)); }
  function setArm(side,x,y,z){
    const s=side.toLowerCase();
    const a=getBone(s+'uparm')||getBone(s+'arm');
    if(a && a.userData.bind) a.rotation.set(a.userData.bind.x+x, a.userData.bind.y+y, a.userData.bind.z+z);
    const f=getBone(s+'forearm')||getBone(s+'lowarm');
    if(f && f.userData.bind) f.rotation.set(f.userData.bind.x+x*0.3, f.userData.bind.y+y, f.userData.bind.z+z*0.3);
  }
  function setPose3D(p){
    pose=p;
    if(p==='hi'||p==='wave') say('Hi da');
    else if(p==='bye') say('Bye da');
    else if(p==='dance') say('Dance da');
    else if(p==='walk') say('Walk da');
  }
  window._pixoro3DSetPose=setPose3D;
  window.pixoroSetPose=setPose3D;

  window.pixoroZoomPart=function(part){
    if(part==='face'||part==='eye'||part==='hair'||part==='makeup'){ camera.position.set(0,1.55,1.5); camera.lookAt(0,1.55,0); }
    else if(part==='leg'||part==='legs'){ camera.position.set(0,0.5,2.2); camera.lookAt(0,0.5,0); }
    else if(part==='arm'||part==='arms'){ camera.position.set(0,1.2,2.2); camera.lookAt(0,1.2,0); }
    else if(part==='closet'){ camera.position.set(0,1.1,2.4); camera.lookAt(0,1.1,0); }
    else { camera.position.set(0,1,4); camera.lookAt(0,1,0); }
  };

  let dragging=false,lastX=0,lastY=0,moved=0;
  box.addEventListener('pointerdown',e=>{ dragging=true; moved=0; lastX=e.clientX; lastY=e.clientY; box.setPointerCapture(e.pointerId); });
  box.addEventListener('pointermove',e=>{ if(!dragging) return; const dx=e.clientX-lastX, dy=e.clientY-lastY; moved+=Math.abs(dx)+Math.abs(dy); group.rotation.y+=dx*0.01; camera.position.y=Math.max(0.3,Math.min(2,camera.position.y+dy*0.005)); camera.lookAt(0,camera.position.y,0); lastX=e.clientX; lastY=e.clientY; });
  box.addEventListener('pointerup',()=>{ dragging=false; if(moved<5) setPose3D('hi'); });

  new GLTFLoader().load('https://threejs.org/examples/models/gltf/Michelle.glb', (g)=>{
    const m=g.scene; m.position.set(0,0,0); group.add(m); group.rotation.y=Math.PI/2;
    findBones(m); hideOnly2D();
  }, undefined, (e)=>{ console.log(e); });

  const clock=new THREE.Clock();
  (function loop(){
    requestAnimationFrame(loop); t+=clock.getDelta();
    if(pose==='hi'||pose==='wave'||pose==='bye'){ setArm('Right',0,0,2.4+Math.sin(t*6)*0.3); setArm('Left',0,0,-1.2); group.rotation.z=0; }
    else if(pose==='dance'){ setArm('Right',Math.sin(t*4)*0.5,0,1.6+Math.cos(t*4)*0.4); setArm('Left',Math.cos(t*4)*0.5,0,-1.6+Math.sin(t*4)*0.4); group.rotation.z=Math.sin(t*4)*0.08; }
    else if(pose==='walk'){ setArm('Right',Math.sin(t*5)*0.5,0,1.2); setArm('Left',-Math.sin(t*5)*0.5,0,-1.2); group.rotation.z=0; }
    else { setArm('Right',0,0,1.2); setArm('Left',0,0,-1.2); group.rotation.z=0; }
    renderer.render(scene,camera);
  })();

  window.Pixoro3D={ rotate:(d)=>{ group.rotation.y+=d*0.7; } };
  function zoom3D(d){ camera.position.z=Math.max(1.4,Math.min(10,camera.position.z+d*0.8)); camera.lookAt(0,camera.position.y,0); }
  window._pixoro3DZoom=zoom3D;
  window.pixoroZoomCamera=zoom3D;
}
