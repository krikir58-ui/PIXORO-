
/* PIXORO REALISTIC AVATAR - V1 */

(function () {
  "use strict";

  const KEY = "pixoro_3d_avatar_settings";

  const state = {
    rotation: 0,
    colors: {
      Skin: "#c68642",
      Hair: "#17120f",
      Top: "#ffffff",
      Bottom: "#222222"
    }
  };

  let scene, camera, renderer;
  let controls, avatar, mixer;
  let ready = false;

  const container = document.getElementById(
    "pixoro3dViewer"
  );

  if (!container) return;

  function loadSaved() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(KEY) || "{}"
      );

      if (typeof saved.rotation === "number") {
        state.rotation = saved.rotation;
      }

      if (saved.colors) {
        Object.assign(state.colors, saved.colors);
      }
    } catch (e) {
      console.warn("PIXORO saved settings error", e);
    }
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        rotation: state.rotation,
        colors: state.colors
      }));

      showStatus("Avatar settings saved!");
    } catch (e) {
      showStatus("Save failed");
    }
  }

  function showStatus(message) {
    const el = document.getElementById(
      "pixoro3dStatus"
    );

    if (el) el.textContent = message;
  }

  async function init() {
    try {
      const THREE = await import(
        "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js"
      );

      const { GLTFLoader } = await import(
        "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js"
      );

      const { OrbitControls } = await import(
        "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js"
      );

      scene = new THREE.Scene();
      scene.background = new THREE.Color("#15151d");

      camera = new THREE.PerspectiveCamera(
        35,
        container.clientWidth /
        container.clientHeight,
        0.1,
        100
      );

      camera.position.set(0, 1.4, 5);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false
      });

      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
      );

      renderer.setSize(
        container.clientWidth,
        container.clientHeight
      );

      renderer.outputColorSpace =
        THREE.SRGBColorSpace;

      renderer.toneMapping =
        THREE.ACESFilmicToneMapping;

      container.replaceChildren(
        renderer.domElement
      );

      scene.add(
        new THREE.HemisphereLight(
          0xffffff,
          0x444455,
          2
        )
      );

      const light = new THREE.DirectionalLight(
        0xffffff,
        3
      );

      light.position.set(3, 5, 5);
      scene.add(light);

      const fill = new THREE.DirectionalLight(
        0xffb6d0,
        1
      );

      fill.position.set(-3, 2, -3);
      scene.add(fill);

      controls = new OrbitControls(
        camera,
        renderer.domElement
      );

      controls.enableDamping = true;
      controls.enablePan = false;
      controls.minDistance = 2;
      controls.maxDistance = 8;
      controls.target.set(0, 1.15, 0);

      const loader = new GLTFLoader();

      loader.load(
        "assets/pixoro-human.glb",

        function (gltf) {
          avatar = gltf.scene;

          const box = new THREE.Box3()
            .setFromObject(avatar);

          const size = box.getSize(
            new THREE.Vector3()
          );

          const center = box.getCenter(
            new THREE.Vector3()
          );

          if (!size.y) {
            showStatus("Invalid 3D Model");
            return;
          }

          avatar.position.x = -center.x;
          avatar.position.y = -box.min.y;
          avatar.position.z = -center.z;

          avatar.scale.setScalar(2.4 / size.y);

          scene.add(avatar);

          if (gltf.animations.length) {
            mixer = new THREE.AnimationMixer(avatar);

            const action = mixer.clipAction(
              gltf.animations[0]
            );

            action.play();
          }

          applyColors();

          avatar.rotation.y = state.rotation;

          ready = true;

          showStatus("3D Avatar Loaded");
        },

        undefined,

        function (error) {
          console.error(
            "PIXORO MODEL ERROR",
            error
          );

          showStatus(
            "Model load failed. Check GLB file."
          );
        }
      );

      const clock = new THREE.Clock();

      function animate() {
        requestAnimationFrame(animate);

        const delta = clock.getDelta();

        if (mixer) mixer.update(delta);

        controls.update();
        renderer.render(scene, camera);
      }

      animate();

      window.addEventListener("resize", resize);

    } catch (error) {
      console.error("PIXORO 3D ERROR", error);
      showStatus("3D initialization failed");
    }
  }

  function resize() {
    if (!renderer || !camera) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
  }

  function applyColors() {
    if (!avatar) return;

    avatar.traverse(function (obj) {
      if (!obj.isMesh) return;

      const materials = Array.isArray(obj.material)
        ? obj.material
        : [obj.material];

      materials.forEach(function (mat) {
        const name = mat.name.toLowerCase();

        Object.keys(state.colors).forEach(function (key) {
          if (name === key.toLowerCase()) {
            mat.color.set(state.colors[key]);
            mat.needsUpdate = true;
          }
        });
      });
    });
  }

  window.Pixoro3D = {
    rotate(direction) {
      if (!avatar) return;

      avatar.rotation.y +=
        direction * Math.PI / 4;

      state.rotation = avatar.rotation.y;
    },

    reset() {
      if (!avatar) return;

      avatar.rotation.y = 0;
      state.rotation = 0;

      camera.position.set(0, 1.4, 5);
      controls.target.set(0, 1.15, 0);
      controls.update();
    },

    color(name, value) {
      if (!state.colors.hasOwnProperty(name)) return;

      state.colors[name] = value;
      applyColors();
    },

    save,

    isReady() {
      return ready;
    }
  };

  loadSaved();

  init();

})();
