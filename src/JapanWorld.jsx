
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  useGLTF,
  Html,
  Stars,
  ContactShadows
} from "@react-three/drei";
import * as THREE from "three";
import Player from "./Player.jsx";

const BASE = `${import.meta.env.BASE_URL}models/Japan/japanese-town/`;

// ===================================
// GROUND
// ===================================

function createStoneTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;

  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#29272e";
  ctx.fillRect(0, 0, 1024, 1024);

  const colors = [
    "#48434a", "#514b51", "#454149",
    "#575057", "#4a454c", "#524d53",
    "#413e46"
  ];

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const x = col * 128 + (row % 2 ? -7 : 0) + 5;
      const y = row * 128 + 5;

      ctx.fillStyle =
        colors[Math.floor(Math.random() * colors.length)];

      ctx.fillRect(x, y, 116, 116);

      ctx.strokeStyle = "#29262e";
      ctx.lineWidth = 7;
      ctx.strokeRect(x, y, 116, 116);

      ctx.strokeStyle = "rgba(255,255,255,0.055)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 5, y + 5);
      ctx.lineTo(x + 110, y + 5);
      ctx.stroke();
    }
  }

  for (let i = 0; i < 2400; i++) {
    ctx.fillStyle = Math.random() > 0.5
      ? "rgba(255,255,255,0.035)"
      : "rgba(0,0,0,0.06)";

    ctx.fillRect(
      Math.random() * 1024,
      Math.random() * 1024,
      2,
      2
    );
  }

  const texture = new THREE.CanvasTexture(canvas);

  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(18, 19);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  return texture;
}

function Ground() {
  const groundTexture = useMemo(createStoneTexture, []);

  const makePathTexture = (repeatX, repeatY) => {
    const texture = groundTexture.clone();
    texture.repeat.set(repeatX, repeatY);
    texture.needsUpdate = true;
    return texture;
  };

  const mainPathTexture = useMemo(
    () => makePathTexture(2, 19),
    [groundTexture]
  );

  const sidePathTexture = useMemo(
    () => makePathTexture(1.2, 17),
    [groundTexture]
  );

  const crossPathTexture = useMemo(
    () => makePathTexture(14, 1.8),
    [groundTexture]
  );

  return (
    <group>
      <mesh
        position={[0, -0.25, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[110, 115]} />
        <meshStandardMaterial
          map={groundTexture}
          color="#c3b8b7"
          roughness={1}
        />
      </mesh>

      <mesh
        position={[0, -0.17, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[10, 100]} />
        <meshStandardMaterial
          map={mainPathTexture}
          color="#c5b8b3"
          roughness={1}
        />
      </mesh>

      <mesh
        position={[-20, -0.16, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[6, 92]} />
        <meshStandardMaterial
          map={sidePathTexture}
          color="#a89c9d"
          roughness={1}
        />
      </mesh>

      <mesh
        position={[20, -0.16, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[6, 92]} />
        <meshStandardMaterial
          map={sidePathTexture}
          color="#a89c9d"
          roughness={1}
        />
      </mesh>

      <mesh
        position={[0, -0.16, 18]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[70, 8]} />
        <meshStandardMaterial
          map={crossPathTexture}
          color="#b3a8a6"
          roughness={1}
        />
      </mesh>
    </group>
  );
}

// ===================================
// GLB MODEL LOADER
// ===================================

function GLBModel({
  file,
  position = [0, 0, 0],
  targetSize = 10,
  rotation = [0, 0, 0],
  modelRef
}) {
  const { scene } = useGLTF(BASE + file);

  const model = useMemo(() => {
    const clone = scene.clone(true);

    clone.updateMatrixWorld(true);

    const bounds = new THREE.Box3().setFromObject(clone);
    const dimensions = bounds.getSize(new THREE.Vector3());

    const maxDimension = Math.max(
      dimensions.x,
      dimensions.y,
      dimensions.z,
      0.001
    );

    clone.scale.setScalar(targetSize / maxDimension);
    clone.updateMatrixWorld(true);

    const scaledBounds = new THREE.Box3().setFromObject(clone);
    const center = scaledBounds.getCenter(new THREE.Vector3());

    clone.position.set(
      -center.x,
      -scaledBounds.min.y,
      -center.z
    );

    clone.traverse(object => {
      if (object.isMesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });

    clone.updateMatrixWorld(true);

    return clone;
  }, [scene, targetSize]);

  return (
    <group
      ref={modelRef}
      position={position}
      rotation={rotation}
    >
      <primitive object={model} />
    </group>
  );
}

// ===================================
// PORTFOLIO LANDMARKS
// ===================================

function Landmark({ item, onOpen }) {
  return (
    <group position={item.position}>
      <GLBModel
        file={item.file}
        targetSize={item.size}
      />

      <Html
        position={[0, item.size * 0.58, item.size * 0.35]}
        center
        distanceFactor={19}
      >
        <button
          className="world-sign"
          style={{ "--sign-color": item.color }}
          onClick={() => onOpen(item.id)}
        >
          <span>{item.jp}</span>
          <strong>{item.label}</strong>
          <small>EXPLORE ↗</small>
        </button>
      </Html>
    </group>
  );
}

// ===================================
// LANTERNS
// ===================================

function Lantern({
  position,
  color = "#ff9b67",
  power = 1
}) {
  return (
    <group position={position}>
      <mesh>
        <cylinderGeometry args={[0.25, 0.25, 0.58, 20]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.4}
        />
      </mesh>

      <mesh position={[0, 0.3, 0]}>
        <torusGeometry args={[0.24, 0.035, 8, 24]} />
        <meshStandardMaterial color="#44302d" />
      </mesh>

      <mesh position={[0, -0.3, 0]}>
        <torusGeometry args={[0.24, 0.035, 8, 24]} />
        <meshStandardMaterial color="#44302d" />
      </mesh>

      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 0.2, 8]} />
        <meshStandardMaterial color="#46302e" />
      </mesh>

      <pointLight
        color={color}
        intensity={power}
        distance={8}
      />
    </group>
  );
}

function LanternStreet() {
  return (
    <group>
      {[-23, -15, -7, 7, 15, 23].map((z, index) => (
        <group key={z}>
          <Lantern
            position={[-5.5, 6, z]}
            color={index % 2 ? "#ed789a" : "#ffb27b"}
            power={1.4}
          />

          <Lantern
            position={[5.5, 6, z]}
            color={index % 2 ? "#ffb27b" : "#ed789a"}
            power={1.4}
          />
        </group>
      ))}
    </group>
  );
}

// ===================================
// RIVER
// ===================================

function WaterRipple({ position, delay = 0 }) {
  const ring = useRef();

  useFrame(({ clock }) => {
    if (!ring.current) return;

    const t = (clock.elapsedTime * 0.32 + delay) % 1;

    ring.current.scale.setScalar(0.4 + t * 1.7);
    ring.current.material.opacity = (1 - t) * 0.35;
  });

  return (
    <mesh
      ref={ring}
      position={position}
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <ringGeometry args={[0.6, 0.66, 32]} />
      <meshBasicMaterial
        color="#a9eaff"
        transparent
        opacity={0.3}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function River() {
  return (
    <group>
      <mesh
        position={[0, -0.08, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[100, 12]} />
        <meshPhysicalMaterial
          color="#174d69"
          metalness={0.48}
          roughness={0.16}
          clearcoat={1}
          clearcoatRoughness={0.1}
        />
      </mesh>

      {[-4.7, 4.7].map(x => (
        <mesh key={x} position={[x, 0.02, 0]}>
          <boxGeometry args={[0.3, 0.25, 12]} />
          <meshStandardMaterial color="#92735e" />
        </mesh>
      ))}

      {[-35, -23, -11, 11, 23, 35].map((x, i) => (
        <WaterRipple
          key={x}
          position={[x, 0.015, Math.sin(i) * 2]}
          delay={i * 0.14}
        />
      ))}
    </group>
  );
}

// ===================================
// LIGHT POLES
// ===================================

function LightPole({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 2, 0]}>
        <cylinderGeometry args={[0.09, 0.14, 4, 10]} />
        <meshStandardMaterial color="#29232a" />
      </mesh>

      <Lantern
        position={[0, 4.6, 0]}
        color="#ffad78"
        power={2}
      />
    </group>
  );
}

// ===================================
// FALLING SAKURA
// ===================================

function SakuraParticles() {
  const ref = useRef();

  const positions = useMemo(() => {
    const values = new Float32Array(240 * 3);

    for (let i = 0; i < 240; i++) {
      values[i * 3] = (Math.random() - 0.5) * 85;
      values[i * 3 + 1] = Math.random() * 15;
      values[i * 3 + 2] = (Math.random() - 0.5) * 90;
    }

    return values;
  }, []);

  useFrame((state, delta) => {
    if (!ref.current) return;

    const array = ref.current.geometry.attributes.position.array;

    for (let i = 0; i < 240; i++) {
      const j = i * 3;

      array[j + 1] -= delta * 0.65;
      array[j] +=
        Math.sin(state.clock.elapsedTime + i) * delta * 0.16;

      if (array[j + 1] < 0) {
        array[j + 1] = 14;
      }
    }

    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          array={positions}
          count={240}
          itemSize={3}
        />
      </bufferGeometry>

      <pointsMaterial
        color="#ffb5d0"
        size={0.16}
        transparent
        opacity={0.8}
        sizeAttenuation
      />
    </points>
  );
}

// ===================================
// PORTFOLIO DESTINATIONS
// ===================================

const LANDMARKS = [
  {
    id: "projects",
    label: "PROJECTS",
    jp: "作品",
    file: "japanese-machiya-townhouse.glb",
    position: [-19, 0, -18],
    size: 13,
    color: "#ffadbd"
  },
  {
    id: "contact",
    label: "CONTACT",
    jp: "連絡先",
    file: "traditional-japanese-inn.glb",
    position: [19, 0, -18],
    size: 13,
    color: "#ffc17c"
  },
  {
    id: "about",
    label: "ABOUT",
    jp: "私について",
    file: "japanese-tea-house.glb",
    position: [-19, 0, 18],
    size: 10,
    color: "#f2a8c4"
  },
  {
    id: "skills",
    label: "SKILLS",
    jp: "技術",
    file: "martial-arts-dojo.glb",
    position: [19, 0, 18],
    size: 12,
    color: "#8ce5dc"
  },
  {
    id: "github",
    label: "GITHUB",
    jp: "開発記録",
    file: "five-storey-pagoda.glb",
    position: [0, 0, -39],
    size: 18,
    color: "#f2d395"
  }
];

const OBSTACLES = [
  { x: -19, z: -18, rx: 5.5, rz: 5 },
  { x: 19, z: -18, rx: 5.5, rz: 5 },
  { x: -19, z: 18, rx: 5, rz: 4 },
  { x: 19, z: 18, rx: 5, rz: 5 },
  { x: 0, z: -39, rx: 6, rz: 6 }
];

const INTERACTABLES = [
  { id: "projects", x: -19, z: -10 },
  { id: "contact", x: 19, z: -10 },
  { id: "about", x: -19, z: 25 },
  { id: "skills", x: 19, z: 25 },
  { id: "github", x: 0, z: -28 }
];

// ===================================
// COMPLETE WORLD
// ===================================

function World({ keysRef, onNearby, onOpen }) {

  // Reference to the actual bridge model.
  const bridgeRef = useRef(null);

  // ===================================
  // COLLISION DETECTION
  // ===================================

  const isBlocked = (x, z) => {

    if (
      x < -46 || x > 46 ||
      z < -54 || z > 48
    ) {
      return true;
    }

    // The bridge crosses the river along the Z axis.
    // Keep the character inside the bridge's width.
    const insideBridge =
      Math.abs(x) <= 2.4;

    const insideRiver =
      Math.abs(z) < 5.4;

    if (insideRiver && !insideBridge) {
      return true;
    }

    // Buildings and other obstacles.
    for (const item of OBSTACLES) {
      if (
        Math.abs(x - item.x) < item.rx &&
        Math.abs(z - item.z) < item.rz
      ) {
        return true;
      }
    }

    return false;
  };

  return (
    <>
      <color attach="background" args={["#090c1a"]} />
      <fog attach="fog" args={["#11152a", 55, 110]} />

      <ambientLight intensity={0.75} />

      <hemisphereLight
        args={["#aab9ed", "#32202e", 1]}
      />

      <directionalLight
        position={[-20, 30, 15]}
        color="#b5baff"
        intensity={1.5}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />

      <pointLight
        position={[-18, 8, 10]}
        color="#ff9cbd"
        intensity={28}
        distance={35}
      />

      <pointLight
        position={[20, 8, -15]}
        color="#ffb47c"
        intensity={25}
        distance={32}
      />

      <Stars
        radius={100}
        depth={60}
        count={1600}
        factor={3}
        fade
        speed={0.25}
      />

      <Ground />

      {/* RIVER */}
      <River />

      {/* BRIDGE - KEEP ITS REF FOR PLAYER */}
      <GLBModel
        modelRef={bridgeRef}
        file="red-arched-garden-bridge.glb"
        position={[0, 0, 0]}
        targetSize={15}
        rotation={[0, Math.PI / 2, 0]}
      />

      {/* FESTIVAL MARKET */}
      <GLBModel
        file="japanese-street-market.glb"
        position={[0, 0, 29]}
        targetSize={19}
      />

      <GLBModel
        file="japanese-festival-set.glb"
        position={[-31, 0, 4]}
        targetSize={17}
      />

      <GLBModel
        file="japanese-snack-shop.glb"
        position={[-12, 0, 29]}
        targetSize={9}
      />

      <GLBModel
        file="ramen-street-stall.glb"
        position={[12, 0, 29]}
        targetSize={9}
      />

      {/* PORTFOLIO BUILDINGS */}
      {LANDMARKS.map(item => (
        <Landmark
          key={item.id}
          item={item}
          onOpen={onOpen}
        />
      ))}

      {/* JAPANESE DISTRICTS */}
      <GLBModel
        file="cherry-blossom-set.glb"
        position={[-35, 0, 27]}
        targetSize={15}
      />

      <GLBModel
        file="japanese-bamboo-garden-set.glb"
        position={[35, 0, 26]}
        targetSize={17}
      />

      <GLBModel
        file="japanese-koi-garden.glb"
        position={[35, 0, -20]}
        targetSize={16}
      />

      <GLBModel
        file="fox-shrine-set.glb"
        position={[-35, 0, -20]}
        targetSize={15}
      />

      <GLBModel
        file="shrine-courtyard-set.glb"
        position={[-34, 0, -43]}
        targetSize={15}
      />

      <GLBModel
        file="japanese-castle-keep.glb"
        position={[0, 0, -54]}
        targetSize={17}
      />

      <GLBModel
        file="low-poly-shinto-shrine.glb"
        position={[35, 0, -44]}
        targetSize={12}
      />

      <GLBModel
        file="sakura-public-bathhouse.glb"
        position={[35, 0, 4]}
        targetSize={15}
      />

      <GLBModel
        file="zen-rock-garden.glb"
        position={[-35, 0, 4]}
        targetSize={12}
      />

      <GLBModel
        file="japanese-garden-props.glb"
        position={[30, 0, 35]}
        targetSize={9}
      />

      <GLBModel
        file="japanese-rickshaw.glb"
        position={[5, 0, 35]}
        targetSize={4}
      />

      <GLBModel
        file="samurai-armour-display.glb"
        position={[-7, 0, 28]}
        targetSize={4}
      />

      <GLBModel
        file="torii-shrine-gate-set.glb"
        position={[0, 0, 43]}
        targetSize={14}
      />

      {/* LANTERNS */}
      <LanternStreet />

      {[-27, 27].map(x =>
        [-30, -12, 12, 32].map(z => (
          <LightPole
            key={`${x}-${z}`}
            position={[x, 0, z]}
          />
        ))
      )}

      <SakuraParticles />

      {/* PLAYER */}
      <Player
        keysRef={keysRef}
        onNearby={onNearby}
        interactables={INTERACTABLES}
        isBlocked={isBlocked}
        bridgeRef={bridgeRef}
        spawn={[0, 0, 36]}
        speed={9.5}
      />

      <ContactShadows
        position={[0, -0.12, 0]}
        opacity={0.28}
        scale={70}
        blur={3}
        far={30}
      />
    </>
  );
}

export default World;
