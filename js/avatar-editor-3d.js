import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const viewer = document.getElementById('pixoro3dViewer');
if (viewer) {
  viewer.style.position = 'relative';
  const box = document.createElement('div');
  box.id = 'pixoro3dCanvasBox';
  box.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:5;';
  viewer.appendChild(box);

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

  function hide2D(){ const p=document.getElementById('pixoroFullPreview'); if(p) p.style.setProperty('display','none','important'); }
  hide2D(); setInterval(hide2D,300);

  let group=new THREE.Group(); scene.add(group);
  let bones={}, pose='stand', t=0;

  function findBones(root){ root.traverse(o=>{ if(o.isBone) bones[o.name.toLowerCase()]=o; }); }
  function setArm(side,x,y,z){
    const a=bones['mixamorig'+side+'arm']||bones[side.toLowerCase()+'arm'];
    if(a) a.rotation.set(x,y,z);
    const f=bones['mixamorig'+side+'forearm']||bones[side.toLowerCase()+'forearm'];
    if(f) f.rotation.set(x*0.3,y,z);
  }
  window.pixoroSetPose=function(p){ pose=p; const st=document.getElementById('pixoro3dStatus'); if(st) st.innerText='Pose: '+p+' da 🔥'; };

  new GLTFLoader().load('https://threejs.org/examples/models/gltf/Michelle.glb', (g)=>{
    const m=g.scene; m.position.set(0,0,0); group.add(m); group.rotation.y=Math.PI/2;
    findBones(m); hide2D();
    const st=document.getElementById('pixoro3dStatus'); if(st) st.innerText='Real 3D Avatar Ready da 🔥';
  }, undefined, (e)=>{ console.log(e); });

  const clock=new THREE.Clock();
  (function loop(){
    requestAnimationFrame(loop); t+=clock.getDelta();
    if(pose==='hi'||pose==='wave'){ setArm('Right',-2.4+Math.sin(t*6)*0.4,0,-0.4); setArm('Left',0,0,1.35); group.rotation.z=0; }
    else if(pose==='dance'){ setArm('Right',Math.sin(t*4)*0.8-0.8,0,-1.2+Math.cos(t*4)*0.5); setArm('Left',Math.cos(t*4)*0.8-0.8,0,1.2+Math.sin(t*4)*0.5); group.rotation.z=Math.sin(t*4)*0.08; }
    else if(pose==='walk'){ setArm('Right',Math.sin(t*5)*0.6,0,-0.2); setArm('Left',-Math.sin(t*5)*0.6,0,0.2); group.rotation.z=0; }
    else { setArm('Right',0,0,-1.35); setArm('Left',0,0,1.35); group.rotation.z=0; }
    renderer.render(scene,camera);
  })();

  window.Pixoro3D={ rotate:(d)=>{ group.rotation.y+=d*0.7; } };
  window.pixoroZoomCamera=function(d){ camera.position.z=Math.max(2.5,Math.min(10,camera.position.z+d*0.8)); camera.lookAt(0,1,0); };
}
