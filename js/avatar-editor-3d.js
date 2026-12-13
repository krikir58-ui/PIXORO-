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
  camera.position.set(0, 1.2, 4);
  const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  canvasBox.appendChild(renderer.domElement);
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;';

  scene.add(new THREE.AmbientLight(0xffffff, 2.2));
  const light = new THREE.DirectionalLight(0xffffff, 2);
  light.position.set(2,3,3); scene.add(light);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0,1,0); controls.enablePan = false;

  function resize(){
    const w = canvasBox.clientWidth || 300, h = canvasBox.clientHeight || 400;
    renderer.setSize(w,h,false); camera.aspect = w/h; camera.updateProjectionMatrix();
  }
  resize(); addEventListener('resize', resize);

  let current = null, mixer = null, lastGender = '';
  function loadAvatar(){
    const isGirl = window.pixoroFull && window.pixoroFull.gender === 'girl';
    const url = isGirl ? 'https://krikir58-ui.github.io/PIXORO-/michelle.glb' : 'https://krikir58-ui.github.io/PIXORO-/Xbot.glb';
    const key = isGirl ? 'girl' : 'boy';
    if (key === lastGender) return; lastGender = key;
    if (current) { scene.remove(current); current = null; }
    new GLTFLoader().load(url, (gltf)=>{
      current = gltf.scene;
      const box = new THREE.Box3().setFromObject(current);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      current.position.x -= center.x; current.position.z -= center.z;
      current.position.y -= box.min.y;
      const s = 1.8 / (size.y || 1); current.scale.setScalar(s);
      scene.add(current);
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
  loadAvatar(); setInterval(loadAvatar, 800);

  const clock = new THREE.Clock();
  (function loop(){
    requestAnimationFrame(loop);
    if (mixer) mixer.update(clock.getDelta());
    controls.update(); renderer.render(scene, camera);
  })();
  window.Pixoro3D = { rotate:(d)=>{ camera.position.x += d*0.5; camera.lookAt(0,1,0); } };
}
