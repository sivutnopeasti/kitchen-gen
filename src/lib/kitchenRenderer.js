import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const SCALE = 0.001; // mm -> meters (Three.js units)

export function initScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf0f0f0);

  const camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight, 0.01, 100);
  camera.position.set(3, 3, 4);
  camera.lookAt(1.5, 0.5, 1.5);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;

  // Lighting
  const ambient = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambient);
  const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
  dirLight.position.set(5, 8, 5);
  dirLight.castShadow = true;
  scene.add(dirLight);

  // Grid
  const grid = new THREE.GridHelper(10, 20, 0xaaaaaa, 0xcccccc);
  scene.add(grid);

  let animId;
  function animate() {
    animId = requestAnimationFrame(animate);
    controls.update();
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  animate();

  return {
    scene,
    camera,
    renderer,
    controls,
    dispose: () => {
      cancelAnimationFrame(animId);
      controls.dispose();
      renderer.dispose();
    },
  };
}

export function renderKitchen(scene, layout, catalog) {
  // Remove previous kitchen objects
  const toRemove = scene.children.filter((c) => c.userData.isKitchen);
  toRemove.forEach((c) => {
    scene.remove(c);
    c.traverse((ch) => { if (ch.geometry) ch.geometry.dispose(); if (ch.material) ch.material.dispose(); });
  });

  if (!layout) return;

  const { huone, kaapit, tyotaso, kaapisto_vari } = layout;

  const cabinetColor = new THREE.Color(kaapisto_vari || '#FFFFFF');
  const worktopColor = new THREE.Color(tyotaso?.vari || '#D4A96A');

  // Floor
  const floorGeo = new THREE.PlaneGeometry(huone.leveys * SCALE, huone.syvyys * SCALE);
  const floorMat = new THREE.MeshLambertMaterial({ color: 0xdddddd });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set((huone.leveys / 2) * SCALE, 0, (huone.syvyys / 2) * SCALE);
  floor.receiveShadow = true;
  floor.userData.isKitchen = true;
  scene.add(floor);

  // All cabinets from catalog lookup
  const allItems = Object.values(catalog.tuotteet).flat();

  kaapit.forEach((k) => {
    const catalogItem = allItems.find((c) => c.id === k.id);
    if (!catalogItem) return;

    const w = catalogItem.leveys * SCALE;
    const d = catalogItem.syvyys * SCALE;
    const h = catalogItem.korkeus * SCALE;

    const geo = new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshLambertMaterial({ color: cabinetColor });
    const mesh = new THREE.Mesh(geo, mat);

    const cx = (k.x + catalogItem.leveys / 2) * SCALE;
    const cy = (k.z + catalogItem.korkeus / 2) * SCALE;
    const cz = (k.y + catalogItem.syvyys / 2) * SCALE;
    mesh.position.set(cx, cy, cz);
    mesh.rotation.y = ((k.rotaatio || 0) * Math.PI) / 180;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.isKitchen = true;
    scene.add(mesh);

    // Cabinet edges
    const edges = new THREE.EdgesGeometry(geo);
    const lineMat = new THREE.LineBasicMaterial({ color: 0x333333, linewidth: 1 });
    const wireframe = new THREE.LineSegments(edges, lineMat);
    wireframe.position.copy(mesh.position);
    wireframe.rotation.copy(mesh.rotation);
    wireframe.userData.isKitchen = true;
    scene.add(wireframe);

    // Worktop for base cabinets
    if (k.tyyppi === 'alakaappi') {
      const wtGeo = new THREE.BoxGeometry(w, 0.04, d);
      const wtMat = new THREE.MeshLambertMaterial({ color: worktopColor });
      const wt = new THREE.Mesh(wtGeo, wtMat);
      wt.position.set(cx, cy + h / 2 + 0.02, cz);
      wt.castShadow = true;
      wt.userData.isKitchen = true;
      scene.add(wt);
    }
  });
}
