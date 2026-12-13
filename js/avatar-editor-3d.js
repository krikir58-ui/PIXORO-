import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const viewer = document.getElementById('pixoro3dViewer') || document.getElementById('pixoroFullPreview');
if (viewer) {
  viewer.style.position = 'relative';
  const canvasBox = document.createElement('div');
  canvasBox.id = 'pixoro3dCanvasBox';
  canvasBox.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:5;';
  viewer.appendChild(canvasBox);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 1.0, 4.2);
  const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  canvasBox.appendChild(renderer.domElement);
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;';

  scene.add(new THREE.AmbientLight(0xffffff, 2.2));
  const light = new THREE.DirectionalLight(0xffffff, 2);
  light.position.set(2,3,3); scene.add(light);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0,0.9,0); controls.enablePan = false;
  controls.minDistance = 2; controls.maxDistance = 8;

  function resize(){
    const w = canvasBox.clientWidth || 300, h = canvasBox.clientHeight || 400;
    renderer.setSize(w,h,false); camera.aspect = w/h; camera.updateProjectionMatrix();
  }
  resize(); addEventListener('resize', resize);

  let current = null, mixer = null, lastGender = '';
  function hide2D(){
    const prev = document.getElementById('pixoroFullPreview');
    if (prev) prev.style.setProperty('display','none','important');
  }
  function loadAvatar(){
    const url = 'https://krikir58-ui.github.io/PIXORO-/Xbot.glb';
    const key = 'boy';
    if (key === lastGender) return; lastGender = key;
    hide2D();
    if (current) { scene.remove(current); current = null; }
    new GLTFLoader().load(url, (gltf)=>{
      current = gltf.scene;
      current.rotation.y = Math.PI;
      const box1 = new THREE.Box3().setFromObject(current);
      const size1 = box1.getSize(new THREE.Vector3());
      const s = 1.8 / (size1.y || 1);
      current.scale.setScalar(s);
      current.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(current);
      const center = box.getCenter(new THREE.Vector3());
      current.position.x -= center.x;
      current.position.z -= center.z;
      current.position.y -= box.min.y;
      scene.add(current);
      hide2D();
      if (gltf.animations && gltf.animations.length) {
        mixer = new THREE.AnimationMixer(current);
        mixer.clipAction(gltf.animations[0]).play();
      }
      const st = document.getElementById('pixoro3dStatus');
      if (st) st.innerText = 'Real 3D Avatar Ready da 🔥';
    }, undefined, (e)=>{
      const st = document.getElementById('pixoro3dStatus');
      if (st) st.innerText = 'Load Aagala: ' + url;
      console.log(e);
    });
  }
  loadAvatar(); setInterval(loadAvatar, 800); setInterval(hide2D, 300);

  const clock = new THREE.Clock();
  (function loop(){
    requestAnimationFrame(loop);
    hide2D();
    if (mixer) mixer.update(clock.getDelta());
    controls.update(); renderer.render(scene, camera);
  })();
  window.Pixoro3D = { rotate:(d)=>{ camera.position.x += d*0.5; camera.lookAt(0,0.9,0); } };
}
