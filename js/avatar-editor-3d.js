import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const viewer = document.getElementById('pixoro3dViewer');
if (viewer) {
  viewer.style.position = 'relative';
  const canvasBox = document.createElement('div');
  canvasBox.id = 'pixoro3dCanvasBox';
  canvasBox.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:5;';
  viewer.appendChild(canvasBox);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 1.0, 7);
  camera.lookAt(0,0.9,0);
  const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  canvasBox.appendChild(renderer.domElement);
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;';

  scene.add(new THREE.AmbientLight(0xffffff, 2.4));
  const light = new THREE.DirectionalLight(0xffffff, 2);
  light.position.set(2,3,3); scene.add(light);

  function resize(){
    const w = canvasBox.clientWidth || 300, h = canvasBox.clientHeight || 400;
    renderer.setSize(w,h,false); camera.aspect = w/h; camera.updateProjectionMatrix();
  }
  resize(); addEventListener('resize', resize);

  function hide2D(){
    const prev = document.getElementById('pixoroFullPreview');
    if (prev) prev.style.setProperty('display','none','important');
  }
  hide2D(); setInterval(hide2D, 300);

  new GLTFLoader().load('https://threejs.org/examples/models/gltf/Michelle.glb', (gltf)=>{
    const model = gltf.scene;
    model.rotation.y = Math.PI;
    const box1 = new THREE.Box3().setFromObject(model);
    const size1 = box1.getSize(new THREE.Vector3());
    const s = 1.8 / (size1.y || 1);
    model.scale.setScalar(s);
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    model.position.x -= center.x;
    model.position.z -= center.z;
    model.position.y -= center.y;
    model.position.y += 0.9;
    scene.add(model);
    hide2D();
    const st = document.getElementById('pixoro3dStatus');
    if (st) st.innerText = 'Real 3D Avatar Ready da 🔥';
  }, undefined, (e)=>{
    const st = document.getElementById('pixoro3dStatus');
    if (st) st.innerText = 'Load Aagala da';
    console.log(e);
  });

  (function loop(){
    requestAnimationFrame(loop);
    renderer.render(scene, camera);
  })();
  window.Pixoro3D = { rotate:(d)=>{ camera.position.x += d*0.4; camera.lookAt(0,0.9,0); } };
}
