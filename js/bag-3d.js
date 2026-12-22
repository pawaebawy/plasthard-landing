import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

(function () {
  var stage = document.getElementById("bagStage");
  var canvas = document.getElementById("bagCanvas");
  if (!stage || !canvas) {
    return;
  }

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
      powerPreference: "high-performance",
    });
  } catch (err) {
    return;
  }

  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.toneMappingExposure = 1;

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(28, 1, 0.05, 40);

  var pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(
    new RoomEnvironment(),
    0.04,
  ).texture;
  pmrem.dispose();

  var key = new THREE.DirectionalLight(0xffffff, 0.85);
  key.position.set(2.4, 3.6, 4.2);
  scene.add(key);

  var fill = new THREE.DirectionalLight(0xffffff, 0.18);
  fill.position.set(-3.2, 1.6, 2.4);
  scene.add(fill);

  var rim = new THREE.DirectionalLight(0xffffff, 0.22);
  rim.position.set(-1.2, 2.2, -3.4);
  scene.add(rim);

  var group = new THREE.Group();
  scene.add(group);

  var bagSize = null;
  var reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  var pointerX = 0;
  var pointerY = 0;
  var running = true;
  var baseYaw = 0.38;

  function pixelRatio() {
    var dpr = window.devicePixelRatio || 1;
    var width = stage.clientWidth || 0;
    if (width >= 400) {
      dpr = Math.max(dpr, 2);
    }
    return Math.min(dpr, 2);
  }

  function resize() {
    var width = stage.clientWidth;
    var height = stage.clientHeight;
    if (!width || !height) {
      return;
    }
    renderer.setPixelRatio(pixelRatio());
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    fitCamera();
  }

  function fitCamera() {
    if (!bagSize) {
      return;
    }
    var s = group.scale.x || 1;
    var yaw = 1.15;
    var pitch = 0.24;
    var halfW =
      0.5 *
      (Math.abs(bagSize.x * Math.cos(yaw)) +
        Math.abs(bagSize.z * Math.sin(yaw))) *
      s;
    var halfH = 0.5 * bagSize.y * s + halfW * Math.sin(pitch);
    halfW *= 1.08;
    halfH *= 1.22;
    var vFov = THREE.MathUtils.degToRad(camera.fov);
    var hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
    var dist = Math.max(
      halfH / Math.tan(vFov / 2),
      halfW / Math.tan(hFov / 2),
    );
    camera.position.set(dist * 0.28, dist * 0.02, dist * 0.96);
    camera.lookAt(0, -halfH * 0.1, 0);
  }

  new GLTFLoader().load("/models/plasthard-bag.glb", function (gltf) {
    var model = gltf.scene;
    var box = new THREE.Box3().setFromObject(model);
    var size = box.getSize(new THREE.Vector3());
    var center = box.getCenter(new THREE.Vector3());
    model.position.sub(center);
    group.add(model);

    bagSize = size;
    group.scale.setScalar(1.21);
    var maxAniso = renderer.capabilities.getMaxAnisotropy();
    model.traverse(function (obj) {
      if (!obj.isMesh) {
        return;
      }
      var mats = Array.isArray(obj.material)
        ? obj.material
        : [obj.material];
      mats.forEach(function (mat) {
        if (!mat) {
          return;
        }
        if (mat.envMapIntensity !== undefined) {
          mat.envMapIntensity = 0.1;
        }
        if (mat.specularIntensity !== undefined) {
          mat.specularIntensity = 0.15;
        }
        [
          "map",
          "normalMap",
          "roughnessMap",
          "metalnessMap",
          "emissiveMap",
          "aoMap",
        ].forEach(function (key) {
          var tex = mat[key];
          if (!tex) {
            return;
          }
          tex.anisotropy = maxAniso;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.needsUpdate = true;
        });
      });
    });

    resize();
    stage.classList.add("is-ready");
    renderer.render(scene, camera);
  });

  document.addEventListener(
    "mousemove",
    function (e) {
      pointerX = e.clientX / window.innerWidth - 0.5;
      pointerY = e.clientY / window.innerHeight - 0.5;
    },
    { passive: true },
  );

  if ("ResizeObserver" in window) {
    new ResizeObserver(resize).observe(stage);
  } else {
    window.addEventListener("resize", resize);
  }
  resize();

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      function (entries) {
        running = entries[0].isIntersecting;
      },
      { threshold: 0.05 },
    ).observe(stage);
  }

  var rotX = 0;
  var rotY = baseYaw;
  function frame(now) {
    window.requestAnimationFrame(frame);
    if (!running || !bagSize) {
      return;
    }
    var t = now * 0.001;
    var sway = reduceMotion ? 0 : Math.sin(t * 0.45) * 0.2;
    var targetY = baseYaw + sway + (reduceMotion ? 0 : pointerX * 0.55);
    var targetX =
      (reduceMotion ? -0.04 : -0.06) +
      (reduceMotion ? 0 : pointerY * -0.16);
    rotY += (targetY - rotY) * 0.08;
    rotX += (targetX - rotX) * 0.08;
    group.rotation.y = rotY;
    group.rotation.x = rotX;
    renderer.render(scene, camera);
  }
  window.requestAnimationFrame(frame);
})();
