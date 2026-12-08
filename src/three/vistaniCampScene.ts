import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { TribeId } from '../types/vistani';

export type CampTimeOfDay = 'twilight' | 'moonrise' | 'mist-dawn';
export type CampCameraPreset = 'overview' | 'raunie' | 'doroq' | 'gate';

export interface CampLandmarkInfo {
  id: string;
  title: string;
  chapterRef: string;
  summary: string;
  vistaniRule: string;
}

export interface TribeVisualTheme {
  label: string;
  tasque: string;
  bodyHex: number;
  trimHex: number;
  roofHex: number;
  lanternHex: number;
  drapeHex: number;
}

export const TRIBE_3D_THEMES: Record<TribeId, TribeVisualTheme> = {
  kamii: {
    label: 'Kamii Forge Camp',
    tasque: 'Kaldresh',
    bodyHex: 0x5c3c2e,
    trimHex: 0xb87a3d,
    roofHex: 0xd8cfc2,
    lanternHex: 0xffa84c,
    drapeHex: 0x7c3e2b,
  },
  equaar: {
    label: 'Equaar Meadow Encampment',
    tasque: 'Kaldresh',
    bodyHex: 0x3b5241,
    trimHex: 0xc9a35b,
    roofHex: 0xdfd8c9,
    lanternHex: 0xffbc68,
    drapeHex: 0x4b634e,
  },
  vatraska: {
    label: 'Vatraska Apothecary Circle',
    tasque: 'Kaldresh',
    bodyHex: 0x3d4d4c,
    trimHex: 0xb59c6b,
    roofHex: 0xd7d6cd,
    lanternHex: 0xe6c86e,
    drapeHex: 0x4f6460,
  },
  naiat: {
    label: 'Naiat Lantern Pavilion',
    tasque: 'Boem',
    bodyHex: 0x862c3d,
    trimHex: 0xd9a84e,
    roofHex: 0xf1e6d2,
    lanternHex: 0xffb347,
    drapeHex: 0x9b2f43,
  },
  corvara: {
    label: 'Corvara Shadow Clearing',
    tasque: 'Boem',
    bodyHex: 0x4b384f,
    trimHex: 0xa6895a,
    roofHex: 0xc9c3cb,
    lanternHex: 0xf2a65a,
    drapeHex: 0x5c4160,
  },
  canjar: {
    label: 'Canjar Arcane Sanctuary',
    tasque: 'Manusa',
    bodyHex: 0x333c52,
    trimHex: 0xb8c0d4,
    roofHex: 0xd3d7e2,
    lanternHex: 0x9fc2ff,
    drapeHex: 0x3e4b6b,
  },
  zarovan: {
    label: 'Zarovan Tser Pool Vigil',
    tasque: 'Manusa',
    bodyHex: 0x31384f,
    trimHex: 0xc8b27c,
    roofHex: 0xd9d4c7,
    lanternHex: 0xebd28a,
    drapeHex: 0x4c2d42,
  },
  mortu: {
    label: 'Mortu Outcast Clearing',
    tasque: 'Outlier',
    bodyHex: 0x57524c,
    trimHex: 0x7d766d,
    roofHex: 0xbbb5aa,
    lanternHex: 0xd49b5a,
    drapeHex: 0x625a52,
  },
};

export const CAMP_LANDMARKS: Record<string, CampLandmarkInfo> = {
  raunie_vardo: {
    id: 'raunie_vardo',
    title: "The Raunie's Vardo",
    chapterRef: 'Ch. II: Vistani Life · Leadership & Sanctuary',
    summary:
      'Positioned at the crown of the defensive horseshoe facing the central hearth, the Raunie’s arched vardo serves as spiritual sanctuary, council chamber, and repository of tribal memory.',
    vistaniRule:
      'Entering any vardo without explicit invitation from its family is a grave breach of Vistani honor—instantly dropping camp Standing to Red.',
  },
  doroq_hearth: {
    id: 'doroq_hearth',
    title: 'Central Campfire & Doroq Ring',
    chapterRef: 'Ch. I & Ch. II · The Doroq & Open-Flame Cuisine',
    summary:
      'All Vistani cooking happens over open flame in iron kettles suspended above birch logs. After dusk, once giorgios depart, the log ring hosts the private doroq council of lament and oral legend.',
    vistaniRule:
      'Sharing salt, flatbread, and spiced stew at this hearth seals formal Hospitality—protecting guests from harm so long as they bring none.',
  },
  tarokka_table: {
    id: 'tarokka_table',
    title: 'Tarokka Divination Table',
    chapterRef: 'Ch. V: Prescient Sight & The Tribal Seer',
    summary:
      'Draped in woven cloth beside the Raunie’s steps, this low folding table holds candles and the 54-card Tarokka deck used to read fate’s threads when the Sight awakens.',
    vistaniRule:
      'True readings cannot be coerced with threats or trivial coin; Zarovan and Manusa seers demand sincerity, secrets, or a pivotal choice.',
  },
  trail_paatern: {
    id: 'trail_paatern',
    title: 'Roadside Paatern Marker',
    chapterRef: 'Ch. II: Vistani Life · Trail Signs',
    summary:
      'Stacked cairn stones, notched pine bark, and knotted wool cords placed near the camp entrance communicate warnings, water quality, and local burgomaster hostility to arriving caravans.',
    vistaniRule:
      'To giorgios it looks like driftwood; to any Vistana scout—or bitter Mortu exile—it reads as clearly as a herald’s banner.',
  },
  caravan_vardo: {
    id: 'caravan_vardo',
    title: 'Family Caravan Vardo',
    chapterRef: 'Ch. II & Ch. III · Nomadism & Static Burn',
    summary:
      'Each barrel-topped wagon is painted in its tasque’s distinctive palette and outfitted for its tribe’s daily craft—ready to harness and roll before Static Burn strikes on the seventh day.',
    vistaniRule:
      'Every wheel hub, chimney pipe, and painted shutter is maintained daily so the entire camp can vanish into the Barovian Mists within minutes.',
  },
};

const CAMERA_PRESETS: Record<
  CampCameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  overview: { pos: [17, 11.5, 18.5], target: [0, 1.4, 0] },
  raunie: { pos: [4.8, 3.6, 4.2], target: [0, 2.0, -7.2] },
  doroq: { pos: [6.8, 3.4, 6.2], target: [0, 1.0, 0] },
  gate: { pos: [-8.5, 4.0, 14.5], target: [-2.8, 1.2, 8.2] },
};

const TIME_SETTINGS: Record<
  CampTimeOfDay,
  {
    skyHex: number;
    fogHex: number;
    fogDensity: number;
    hemiSky: number;
    hemiGround: number;
    hemiIntensity: number;
    keyColor: number;
    keyIntensity: number;
    keyPos: [number, number, number];
    fireBase: number;
    exposure: number;
  }
> = {
  twilight: {
    skyHex: 0x364054,
    fogHex: 0x3b455a,
    fogDensity: 0.022,
    hemiSky: 0x8ea4cc,
    hemiGround: 0x4f4338,
    hemiIntensity: 0.65,
    keyColor: 0xcfd9f0,
    keyIntensity: 1.05,
    keyPos: [-16, 18, -12],
    fireBase: 6.2,
    exposure: 1.05,
  },
  moonrise: {
    skyHex: 0x2b3345,
    fogHex: 0x313a4d,
    fogDensity: 0.026,
    hemiSky: 0x7b95c4,
    hemiGround: 0x3f3730,
    hemiIntensity: 0.55,
    keyColor: 0xb7cef5,
    keyIntensity: 0.9,
    keyPos: [14, 22, -16],
    fireBase: 7.4,
    exposure: 1.0,
  },
  'mist-dawn': {
    skyHex: 0x8a95a3,
    fogHex: 0x9aa4b0,
    fogDensity: 0.032,
    hemiSky: 0xe6ecf5,
    hemiGround: 0x6b6052,
    hemiIntensity: 1.05,
    keyColor: 0xffebd1,
    keyIntensity: 1.45,
    keyPos: [18, 15, 10],
    fireBase: 3.4,
    exposure: 1.12,
  },
};

export interface VistaniCampController {
  setTribeTheme: (tribeId: TribeId) => void;
  setTimeOfDay: (time: CampTimeOfDay) => void;
  setCameraPreset: (preset: CampCameraPreset) => void;
  setMistLevel: (level: number) => void;
  dispose: () => void;
}

export function mountVistaniCampScene(
  container: HTMLElement,
  initialTribe: TribeId,
  initialTime: CampTimeOfDay,
  onSelectLandmark: (landmark: CampLandmarkInfo) => void,
): VistaniCampController {
  const width = Math.max(container.clientWidth, 320);
  const height = Math.max(container.clientHeight, 320);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
  });

  // Software WebGL probe (per threejs skill guidance: adjust rendering cost only, never strip scene objects)
  const gl = renderer.getContext();
  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  const gpuRenderer = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
  const isSoftwareGl = /SwiftShader|llvmpipe|Software/i.test(gpuRenderer);

  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = TIME_SETTINGS[initialTime].exposure;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const initLighting = TIME_SETTINGS[initialTime];
  scene.background = new THREE.Color(initLighting.skyHex);
  const fog = new THREE.FogExp2(initLighting.fogHex, initLighting.fogDensity);
  scene.fog = fog;

  // PBR IBL environment via RoomEnvironment
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(46, width / height, 0.25, 160);
  camera.position.set(...CAMERA_PRESETS.overview.pos);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI * 0.475;
  controls.minPolarAngle = 0.22;
  controls.minDistance = 5.5;
  controls.maxDistance = 36;
  controls.target.set(...CAMERA_PRESETS.overview.target);

  // Lights
  const hemiLight = new THREE.HemisphereLight(
    initLighting.hemiSky,
    initLighting.hemiGround,
    initLighting.hemiIntensity,
  );
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(initLighting.keyColor, initLighting.keyIntensity);
  keyLight.position.set(...initLighting.keyPos);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 55;
    keyLight.shadow.camera.left = -22;
    keyLight.shadow.camera.right = 22;
    keyLight.shadow.camera.top = 22;
    keyLight.shadow.camera.bottom = -22;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.025;
  }
  scene.add(keyLight);

  const fireLight = new THREE.PointLight(0xff9442, initLighting.fireBase, 22, 1.7);
  fireLight.position.set(0, 1.45, 0);
  scene.add(fireLight);

  // Track disposables cleanly
  const geometriesToDispose: THREE.BufferGeometry[] = [];
  const materialsToDispose: THREE.Material[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometriesToDispose.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materialsToDispose.push(m);
    return m;
  };

  // Shared Dynamic Tribe Materials (updated cleanly when active tribe changes)
  const initialPalette = TRIBE_3D_THEMES[initialTribe];
  const vardoBodyMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: initialPalette.bodyHex,
      roughness: 0.62,
      metalness: 0.06,
    }),
  );
  const vardoTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: initialPalette.trimHex,
      roughness: 0.4,
      metalness: 0.35,
    }),
  );
  const vardoRoofMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: initialPalette.roofHex,
      roughness: 0.85,
      metalness: 0.02,
    }),
  );
  const lanternGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: initialPalette.lanternHex,
      emissive: initialPalette.lanternHex,
      emissiveIntensity: 1.9,
      roughness: 0.25,
    }),
  );
  const drapeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: initialPalette.drapeHex,
      roughness: 0.78,
      metalness: 0.04,
    }),
  );

  // Static Architectural Materials
  const darkTimberMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x45362c, roughness: 0.85, metalness: 0.05 }),
  );
  const wheelIronMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b404a, roughness: 0.42, metalness: 0.72 }),
  );
  const brassMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb9924d, roughness: 0.32, metalness: 0.82 }),
  );
  const stoneMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x6c6e73, roughness: 0.92, metalness: 0.04 }),
  );
  const meadowMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x434d3e, roughness: 0.95, metalness: 0.0 }),
  );
  const dirtPathMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x5c5145, roughness: 0.95, metalness: 0.0 }),
  );

  // Ground Plane (slightly contoured clearing)
  const groundGeo = trackGeo(new THREE.CircleGeometry(46, 48));
  groundGeo.rotateX(-Math.PI / 2);
  const groundMesh = new THREE.Mesh(groundGeo, meadowMat);
  groundMesh.receiveShadow = true;
  scene.add(groundMesh);

  // Central trodden dirt clearing + approach road
  const clearingGeo = trackGeo(new THREE.CircleGeometry(10.5, 36));
  clearingGeo.rotateX(-Math.PI / 2);
  const clearingMesh = new THREE.Mesh(clearingGeo, dirtPathMat);
  clearingMesh.position.y = 0.015;
  clearingMesh.receiveShadow = true;
  scene.add(clearingMesh);

  const roadGeo = trackGeo(new THREE.PlaneGeometry(4.2, 22));
  roadGeo.rotateX(-Math.PI / 2);
  const roadMesh = new THREE.Mesh(roadGeo, dirtPathMat);
  roadMesh.position.set(0, 0.012, 16);
  roadMesh.receiveShadow = true;
  scene.add(roadMesh);

  // Clickable registry for raycasting
  const clickableTargets: THREE.Object3D[] = [];
  const registerClickable = (root: THREE.Object3D, landmarkId: string) => {
    root.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.userData.landmarkId = landmarkId;
      }
    });
    clickableTargets.push(root);
  };

  // Shared geometries for composite Vardo builder (3–12 part procedural Group)
  const wheelRimGeo = trackGeo(new THREE.TorusGeometry(0.58, 0.055, 10, 20));
  const wheelHubGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.16, 10));
  wheelHubGeo.rotateX(Math.PI / 2);
  const spokeGeo = trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 1.12, 6));
  const chassisGeo = trackGeo(new THREE.BoxGeometry(2.1, 0.24, 4.1));
  const bodyGeo = trackGeo(new THREE.BoxGeometry(2.05, 1.38, 3.6));
  const trimBandGeo = trackGeo(new THREE.BoxGeometry(2.14, 0.18, 3.68));
  const roofGeo = trackGeo(new THREE.CylinderGeometry(1.06, 1.06, 3.75, 16, 1, false, 0, Math.PI));
  roofGeo.rotateZ(Math.PI / 2);
  roofGeo.rotateY(Math.PI / 2);
  const roofRibGeo = trackGeo(new THREE.TorusGeometry(1.08, 0.038, 6, 16, Math.PI));
  const windowGeo = trackGeo(new THREE.BoxGeometry(0.08, 0.48, 0.62));
  const chimneyGeo = trackGeo(new THREE.CylinderGeometry(0.085, 0.1, 0.72, 10));
  const doorGeo = trackGeo(new THREE.BoxGeometry(0.84, 1.24, 0.08));
  const stairGeo = trackGeo(new THREE.BoxGeometry(0.95, 0.1, 0.32));
  const lanternBodyGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.09, 0.24, 8));
  const hitchShaftGeo = trackGeo(new THREE.CylinderGeometry(0.04, 0.045, 1.6, 8));
  hitchShaftGeo.rotateX(Math.PI / 2);

  function buildVardo(isRaunie: boolean): THREE.Group {
    const group = new THREE.Group();
    const scale = isRaunie ? 1.12 : 1.0;

    // 1. Timber chassis
    const chassis = new THREE.Mesh(chassisGeo, darkTimberMat);
    chassis.position.y = 0.72;
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    group.add(chassis);

    // 2. Painted wooden wagon hull
    const body = new THREE.Mesh(bodyGeo, vardoBodyMat);
    body.position.set(0, 1.52, -0.1);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // 3. Carved trim waist-band
    const trim = new THREE.Mesh(trimBandGeo, vardoTrimMat);
    trim.position.set(0, 1.12, -0.1);
    group.add(trim);

    // 4. Arched barrel canvas roof
    const roof = new THREE.Mesh(roofGeo, vardoRoofMat);
    roof.position.set(0, 2.2, -0.1);
    roof.castShadow = true;
    group.add(roof);

    // 5. Roof ribs (3 arched bands)
    for (const zOff of [-1.75, -0.1, 1.55]) {
      const rib = new THREE.Mesh(roofRibGeo, darkTimberMat);
      rib.position.set(0, 2.2, zOff);
      group.add(rib);
    }

    // 6. Glowing shuttered side windows
    for (const side of [-1, 1]) {
      const win = new THREE.Mesh(windowGeo, lanternGlowMat);
      win.position.set(side * 1.04, 1.62, -0.15);
      group.add(win);
    }

    // 7. Iron chimney stovepipe
    const chimney = new THREE.Mesh(chimneyGeo, wheelIronMat);
    chimney.position.set(0.52, 3.22, -0.95);
    chimney.castShadow = true;
    group.add(chimney);

    // 8. Rear wooden door & steps
    const door = new THREE.Mesh(doorGeo, darkTimberMat);
    door.position.set(0, 1.48, -1.92);
    group.add(door);

    for (let s = 0; s < 2; s++) {
      const step = new THREE.Mesh(stairGeo, darkTimberMat);
      step.position.set(0, 0.56 - s * 0.28, -2.14 - s * 0.28);
      group.add(step);
    }

    // 9. Front hitch shafts
    for (const side of [-0.62, 0.62]) {
      const shaft = new THREE.Mesh(hitchShaftGeo, darkTimberMat);
      shaft.position.set(side, 0.68, 2.7);
      group.add(shaft);
    }

    // 10. Hanging brass lantern at front brow
    const lantern = new THREE.Mesh(lanternBodyGeo, lanternGlowMat);
    lantern.position.set(0, 2.58, 1.92);
    group.add(lantern);

    // 11. Four spoked iron-rimmed wheels
    const wheelOffsets: [number, number][] = [
      [-1.12, -1.25],
      [1.12, -1.25],
      [-1.12, 1.2],
      [1.12, 1.2],
    ];
    for (const [wx, wz] of wheelOffsets) {
      const wheelGroup = new THREE.Group();
      wheelGroup.position.set(wx, 0.6, wz);
      wheelGroup.rotation.y = Math.PI / 2;

      const rim = new THREE.Mesh(wheelRimGeo, wheelIronMat);
      rim.castShadow = true;
      wheelGroup.add(rim);

      const hub = new THREE.Mesh(wheelHubGeo, brassMat);
      wheelGroup.add(hub);

      for (let sp = 0; sp < 4; sp++) {
        const spoke = new THREE.Mesh(spokeGeo, darkTimberMat);
        spoke.rotation.z = (sp * Math.PI) / 4;
        wheelGroup.add(spoke);
      }
      group.add(wheelGroup);
    }

    // Extra banner awning on Raunie's Vardo
    if (isRaunie) {
      const awningGeo = trackGeo(new THREE.BoxGeometry(2.3, 0.08, 1.15));
      const awning = new THREE.Mesh(awningGeo, drapeMat);
      awning.position.set(0, 2.15, 2.25);
      awning.rotation.x = 0.25;
      awning.castShadow = true;
      group.add(awning);
    }

    group.scale.setScalar(scale);
    return group;
  }

  // Place 5 Vardos in canonical defensive horseshoe around central campfire
  const vardoPlacements: { x: number; z: number; rotY: number; isRaunie: boolean }[] = [
    { x: 0, z: -8.2, rotY: 0, isRaunie: true },
    { x: -7.4, z: -4.6, rotY: Math.PI * 0.34, isRaunie: false },
    { x: 7.4, z: -4.6, rotY: -Math.PI * 0.34, isRaunie: false },
    { x: -8.0, z: 3.2, rotY: Math.PI * 0.64, isRaunie: false },
    { x: 8.0, z: 3.2, rotY: -Math.PI * 0.64, isRaunie: false },
  ];

  for (const cfg of vardoPlacements) {
    const vardo = buildVardo(cfg.isRaunie);
    vardo.position.set(cfg.x, 0, cfg.z);
    vardo.rotation.y = cfg.rotY;
    scene.add(vardo);
    registerClickable(vardo, cfg.isRaunie ? 'raunie_vardo' : 'caravan_vardo');
  }

  // Central Campfire & Doroq Ring Group
  const hearthGroup = new THREE.Group();
  const hearthStoneGeo = trackGeo(new THREE.DodecahedronGeometry(0.28, 0));
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const stone = new THREE.Mesh(hearthStoneGeo, stoneMat);
    stone.position.set(Math.cos(ang) * 1.15, 0.16, Math.sin(ang) * 1.15);
    stone.scale.set(1.1, 0.65, 1.0);
    stone.rotation.y = ang;
    hearthGroup.add(stone);
  }

  // Crossed firewood logs
  const fireLogGeo = trackGeo(new THREE.CylinderGeometry(0.09, 0.11, 1.35, 8));
  for (let i = 0; i < 5; i++) {
    const log = new THREE.Mesh(fireLogGeo, darkTimberMat);
    const a = (i / 5) * Math.PI * 2;
    log.position.set(Math.cos(a) * 0.25, 0.22, Math.sin(a) * 0.25);
    log.rotation.z = 0.62;
    log.rotation.y = a;
    hearthGroup.add(log);
  }

  // Animated layered flame cones
  const outerFlameMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xf27d35, transparent: true, opacity: 0.88 }),
  );
  const innerFlameMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xffd275, transparent: true, opacity: 0.94 }),
  );
  const outerFlame = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.52, 1.45, 9)), outerFlameMat);
  outerFlame.position.y = 0.82;
  hearthGroup.add(outerFlame);

  const innerFlame = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.28, 0.95, 8)), innerFlameMat);
  innerFlame.position.y = 0.64;
  hearthGroup.add(innerFlame);

  // Iron kettle tripod + stew cauldron (Van Richten Ch. II open-flame cuisine)
  const tripodLegGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.038, 2.4, 6));
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    const leg = new THREE.Mesh(tripodLegGeo, wheelIronMat);
    leg.position.set(Math.cos(a) * 0.56, 1.05, Math.sin(a) * 0.56);
    leg.rotation.z = Math.cos(a) * 0.26;
    leg.rotation.x = -Math.sin(a) * 0.26;
    hearthGroup.add(leg);
  }
  const cauldron = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.36, 14, 10)), wheelIronMat);
  cauldron.position.y = 1.15;
  cauldron.scale.set(1, 0.78, 1);
  hearthGroup.add(cauldron);

  // Six Doroq seating logs around the fire
  const benchLogGeo = trackGeo(new THREE.CylinderGeometry(0.22, 0.24, 1.75, 10));
  benchLogGeo.rotateZ(Math.PI / 2);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.25;
    const bench = new THREE.Mesh(benchLogGeo, darkTimberMat);
    bench.position.set(Math.cos(a) * 3.15, 0.22, Math.sin(a) * 3.15);
    bench.rotation.y = -a + Math.PI / 2;
    bench.castShadow = true;
    bench.receiveShadow = true;
    hearthGroup.add(bench);
  }

  scene.add(hearthGroup);
  registerClickable(hearthGroup, 'doroq_hearth');

  // Raunie's Tarokka Divination Table beside the Raunie's Vardo
  const tarokkaGroup = new THREE.Group();
  tarokkaGroup.position.set(2.8, 0, -5.0);
  const tableTop = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.75, 0.78, 0.1, 16)), drapeMat);
  tableTop.position.y = 0.85;
  tableTop.castShadow = true;
  tarokkaGroup.add(tableTop);

  const tableCloth = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.76, 0.88, 0.58, 16, 1, true)), drapeMat);
  tableCloth.position.y = 0.56;
  tarokkaGroup.add(tableCloth);

  const tablePedestal = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.3, 0.82, 10)), darkTimberMat);
  tablePedestal.position.y = 0.41;
  tarokkaGroup.add(tablePedestal);

  // Five miniature Tarokka cards laid in cross spread
  const cardMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf4efe4, roughness: 0.5 }));
  const cardGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.015, 0.21));
  const cardCoords: [number, number, number][] = [
    [0, 0.91, 0],
    [-0.24, 0.91, 0],
    [0.24, 0.91, 0],
    [0, 0.91, -0.26],
    [0, 0.91, 0.26],
  ];
  for (const [cx, cy, cz] of cardCoords) {
    const card = new THREE.Mesh(cardGeo, cardMat);
    card.position.set(cx, cy, cz);
    tarokkaGroup.add(card);
  }
  const candle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.045, 0.22, 8)), lanternGlowMat);
  candle.position.set(0.42, 1.01, -0.22);
  tarokkaGroup.add(candle);

  scene.add(tarokkaGroup);
  registerClickable(tarokkaGroup, 'tarokka_table');

  // Roadside Paatern Trail Marker Post at Camp Gate
  const paaternGroup = new THREE.Group();
  paaternGroup.position.set(-3.1, 0, 8.6);
  const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.11, 2.25, 8)), darkTimberMat);
  post.position.y = 1.12;
  post.castShadow = true;
  paaternGroup.add(post);

  const arm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 0.14, 0.08)), vardoTrimMat);
  arm.position.set(0.35, 1.92, 0);
  arm.rotation.z = -0.14;
  paaternGroup.add(arm);

  const gateLantern = new THREE.Mesh(lanternBodyGeo, lanternGlowMat);
  gateLantern.position.set(0.72, 1.66, 0);
  paaternGroup.add(gateLantern);

  for (let i = 0; i < 4; i++) {
    const cairn = new THREE.Mesh(hearthStoneGeo, stoneMat);
    cairn.position.set(-0.3 + i * 0.22, 0.14 + (i % 2) * 0.12, 0.22);
    cairn.scale.setScalar(0.75);
    paaternGroup.add(cairn);
  }
  scene.add(paaternGroup);
  registerClickable(paaternGroup, 'trail_paatern');

  // InstancedMesh Svalich Pine Forest Perimeter (56 pines -> 3 draw calls total)
  const treeCount = 56;
  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.22, 0.34, 2.6, 7));
  const lowerConeGeo = trackGeo(new THREE.ConeGeometry(1.85, 4.6, 8));
  const upperConeGeo = trackGeo(new THREE.ConeGeometry(1.3, 3.8, 8));

  const trunkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x47382e, roughness: 0.94 }));
  const pineMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2f4338, roughness: 0.88 }));

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const lowerCones = new THREE.InstancedMesh(lowerConeGeo, pineMat, treeCount);
  const upperCones = new THREE.InstancedMesh(upperConeGeo, pineMat, treeCount);

  const dummy = new THREE.Object3D();
  for (let i = 0; i < treeCount; i++) {
    // Deterministic seeded distribution around clearing perimeter, keeping southern approach road clear
    const ring = i < 30 ? 0 : 1;
    const baseAngle = (i / (ring === 0 ? 30 : 26)) * Math.PI * 2;
    const jitter = Math.sin(i * 12.9898) * 0.14;
    let angle = baseAngle + jitter;
    // Push trees away from the southern road corridor (z > 0, |x| < 4)
    const radius = (ring === 0 ? 15.2 : 21.8) + (Math.cos(i * 7.23) * 2.4);
    let tx = Math.cos(angle) * radius;
    let tz = Math.sin(angle) * radius;
    if (tz > 7 && Math.abs(tx) < 4.5) {
      angle += 0.35;
      tx = Math.cos(angle) * radius;
      tz = Math.sin(angle) * radius;
    }
    const sc = 0.85 + Math.abs(Math.sin(i * 3.17)) * 0.65;

    dummy.position.set(tx, 1.3 * sc, tz);
    dummy.rotation.set(0, i * 1.1, 0);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, 3.8 * sc, tz);
    dummy.updateMatrix();
    lowerCones.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, 6.2 * sc, tz);
    dummy.updateMatrix();
    upperCones.setMatrixAt(i, dummy.matrix);
  }
  trunks.instanceMatrix.needsUpdate = true;
  lowerCones.instanceMatrix.needsUpdate = true;
  upperCones.instanceMatrix.needsUpdate = true;
  scene.add(trunks, lowerCones, upperCones);

  // Rising Campfire Embers (InstancedMesh)
  const emberCount = isSoftwareGl ? 18 : 42;
  const emberGeo = trackGeo(new THREE.SphereGeometry(0.045, 6, 6));
  const emberMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xffb357 }));
  const embers = new THREE.InstancedMesh(emberGeo, emberMat, emberCount);
  const emberSeeds = Array.from({ length: emberCount }, (_, i) => ({
    phase: (i / emberCount) * 6.28,
    speed: 0.45 + (i % 5) * 0.14,
    radius: 0.15 + (i % 7) * 0.08,
    height: 3.4 + (i % 4) * 0.9,
  }));
  scene.add(embers);

  // Drifting Barovian Mist Banks along the forest rim
  const mistGroup = new THREE.Group();
  const mistMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xbac4d4,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  const mistGeo = trackGeo(new THREE.PlaneGeometry(11, 3.2));
  const mistCards: { mesh: THREE.Mesh; baseAngle: number; radius: number; speed: number }[] = [];
  const mistCount = 12;
  for (let i = 0; i < mistCount; i++) {
    const ang = (i / mistCount) * Math.PI * 2;
    const rad = 12.8 + (i % 3) * 2.2;
    const m = new THREE.Mesh(mistGeo, mistMat);
    m.position.set(Math.cos(ang) * rad, 1.35 + (i % 2) * 0.4, Math.sin(ang) * rad);
    m.lookAt(0, 1.35, 0);
    mistGroup.add(m);
    mistCards.push({ mesh: m, baseAngle: ang, radius: rad, speed: 0.02 + (i % 3) * 0.008 });
  }
  scene.add(mistGroup);

  // Smooth damped camera preset transitions
  let desiredPos: THREE.Vector3 | null = null;
  let desiredTarget: THREE.Vector3 | null = null;
  const cancelAutoCamera = () => {
    desiredPos = null;
    desiredTarget = null;
  };
  controls.addEventListener('start', cancelAutoCamera);

  // Raycasting click & hover selection
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerDownPos = { x: 0, y: 0 };

  const updatePointerFromEvent = (ev: PointerEvent) => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
  };

  const onPointerDown = (ev: PointerEvent) => {
    pointerDownPos = { x: ev.clientX, y: ev.clientY };
  };

  const onPointerUp = (ev: PointerEvent) => {
    const dist = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
    if (dist > 6) return; // Ignore orbit drags
    updatePointerFromEvent(ev);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickableTargets, true);
    if (hits.length > 0) {
      const lid = hits[0].object.userData.landmarkId as string | undefined;
      if (lid && CAMP_LANDMARKS[lid]) {
        onSelectLandmark(CAMP_LANDMARKS[lid]);
      }
    }
  };

  let lastHoverCheck = 0;
  const onPointerMove = (ev: PointerEvent) => {
    const now = performance.now();
    if (now - lastHoverCheck < 65) return;
    lastHoverCheck = now;
    updatePointerFromEvent(ev);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickableTargets, true);
    renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
  };

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);
  renderer.domElement.addEventListener('pointermove', onPointerMove);

  // Responsive ResizeObserver on isolated container
  const resizeObserver = new ResizeObserver((entries) => {
    const entry = entries[0];
    if (!entry) return;
    const w = Math.max(entry.contentRect.width, 200);
    const h = Math.max(entry.contentRect.height, 200);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
  resizeObserver.observe(container);

  // Animation loop with software-WebGL pacing (afterDraw)
  let currentFireBase = initLighting.fireBase;
  let currentMistFactor = 1.0;
  let currentTimeMode: CampTimeOfDay = initialTime;
  let disposed = false;
  let rafId = 0;
  let timerId = 0;
  const clock = new THREE.Clock();
  const emberDummy = new THREE.Object3D();

  const afterDraw = (fn: () => void) => {
    if (isSoftwareGl) {
      timerId = window.setTimeout(() => {
        rafId = window.requestAnimationFrame(fn);
      }, 28);
    } else {
      rafId = window.requestAnimationFrame(fn);
    }
  };

  const tick = () => {
    if (disposed) return;
    const dt = Math.min(clock.getDelta(), 0.1);
    const elapsed = clock.getElapsedTime();

    // Campfire flicker & flame dance
    const flicker =
      Math.sin(elapsed * 9.5) * 0.45 + Math.cos(elapsed * 15.2) * 0.25 + Math.sin(elapsed * 4.3) * 0.3;
    fireLight.intensity = Math.max(1.5, currentFireBase + flicker);
    outerFlame.scale.set(
      1 + Math.sin(elapsed * 8.1) * 0.08,
      1 + Math.cos(elapsed * 11.4) * 0.14,
      1 + Math.cos(elapsed * 7.6) * 0.08,
    );
    innerFlame.scale.set(
      1 + Math.cos(elapsed * 10.2) * 0.1,
      1 + Math.sin(elapsed * 13.7) * 0.16,
      1 + Math.sin(elapsed * 9.3) * 0.1,
    );

    // Rising embers
    for (let i = 0; i < emberCount; i++) {
      const seed = emberSeeds[i];
      const cycle = ((elapsed * seed.speed + seed.phase) % 1 + 1) % 1;
      const y = 0.65 + cycle * seed.height;
      const spiral = seed.phase + elapsed * 1.4;
      const r = seed.radius + cycle * 0.45;
      emberDummy.position.set(Math.cos(spiral) * r, y, Math.sin(spiral) * r);
      const sc = Math.max(0.01, (1 - cycle) * 1.15);
      emberDummy.scale.setScalar(sc);
      emberDummy.updateMatrix();
      embers.setMatrixAt(i, emberDummy.matrix);
    }
    embers.instanceMatrix.needsUpdate = true;

    // Drifting Mist banks
    for (const card of mistCards) {
      const a = card.baseAngle + Math.sin(elapsed * card.speed * 2 + card.baseAngle) * 0.12;
      card.mesh.position.x = Math.cos(a) * card.radius;
      card.mesh.position.z = Math.sin(a) * card.radius;
      card.mesh.lookAt(0, card.mesh.position.y, 0);
    }

    // Smooth exponential camera preset transition
    if (desiredPos && desiredTarget) {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPos.x, 4.5, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPos.y, 4.5, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPos.z, 4.5, dt);
      controls.target.x = THREE.MathUtils.damp(controls.target.x, desiredTarget.x, 4.5, dt);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, desiredTarget.y, 4.5, dt);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, desiredTarget.z, 4.5, dt);
      if (
        camera.position.distanceTo(desiredPos) < 0.08 &&
        controls.target.distanceTo(desiredTarget) < 0.08
      ) {
        desiredPos = null;
        desiredTarget = null;
      }
    }

    controls.update();
    renderer.render(scene, camera);
    afterDraw(tick);
  };

  rafId = window.requestAnimationFrame(tick);

  return {
    setTribeTheme(tribeId: TribeId) {
      const theme = TRIBE_3D_THEMES[tribeId];
      vardoBodyMat.color.setHex(theme.bodyHex);
      vardoTrimMat.color.setHex(theme.trimHex);
      vardoRoofMat.color.setHex(theme.roofHex);
      lanternGlowMat.color.setHex(theme.lanternHex);
      lanternGlowMat.emissive.setHex(theme.lanternHex);
      drapeMat.color.setHex(theme.drapeHex);
    },
    setTimeOfDay(time: CampTimeOfDay) {
      currentTimeMode = time;
      const cfg = TIME_SETTINGS[time];
      (scene.background as THREE.Color).setHex(cfg.skyHex);
      fog.color.setHex(cfg.fogHex);
      fog.density = cfg.fogDensity * currentMistFactor;
      hemiLight.color.setHex(cfg.hemiSky);
      hemiLight.groundColor.setHex(cfg.hemiGround);
      hemiLight.intensity = cfg.hemiIntensity;
      keyLight.color.setHex(cfg.keyColor);
      keyLight.intensity = cfg.keyIntensity;
      keyLight.position.set(...cfg.keyPos);
      currentFireBase = cfg.fireBase;
      renderer.toneMappingExposure = cfg.exposure;
      mistMat.opacity = Math.min(0.32, (time === 'mist-dawn' ? 0.22 : 0.14) * currentMistFactor);
    },
    setCameraPreset(preset: CampCameraPreset) {
      const p = CAMERA_PRESETS[preset];
      desiredPos = new THREE.Vector3(...p.pos);
      desiredTarget = new THREE.Vector3(...p.target);
    },
    setMistLevel(level: number) {
      currentMistFactor = THREE.MathUtils.clamp(level, 0.35, 1.85);
      const cfg = TIME_SETTINGS[currentTimeMode];
      fog.density = cfg.fogDensity * currentMistFactor;
      mistMat.opacity = Math.min(0.34, (currentTimeMode === 'mist-dawn' ? 0.22 : 0.14) * currentMistFactor);
    },
    dispose() {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', cancelAutoCamera);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      controls.dispose();
      for (const g of geometriesToDispose) g.dispose();
      for (const m of materialsToDispose) m.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
