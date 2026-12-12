
import {
  useEffect,
  useMemo,
  useRef
} from "react";

import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// ===================================
// FLOWER DECORATION
// ===================================

function Flower({
  position,
  scale = 1,
  color = "#e99bb9"
}) {
  return (
    <group position={position} scale={scale}>
      {Array.from({ length: 5 }, (_, i) => {
        const angle = i * Math.PI * 2 / 5;

        return (
          <mesh
            key={i}
            position={[
              Math.cos(angle) * 0.11,
              Math.sin(angle) * 0.11,
              0
            ]}
          >
            <sphereGeometry args={[0.09, 16, 12]} />
            <meshStandardMaterial color={color} />
          </mesh>
        );
      })}

      <mesh position={[0, 0, 0.04]}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshStandardMaterial color="#f5d28a" />
      </mesh>
    </group>
  );
}

// ===================================
// CHARACTER
// ===================================

function KimonoDoll({
  dollRef,
  leftSleeve,
  rightSleeve
}) {
  const bodyGeometry = useMemo(() => {
    const points = [
      new THREE.Vector2(0.23, 0.08),
      new THREE.Vector2(0.35, 0.22),
      new THREE.Vector2(0.46, 0.55),
      new THREE.Vector2(0.48, 0.95),
      new THREE.Vector2(0.42, 1.3),
      new THREE.Vector2(0.32, 1.65),
      new THREE.Vector2(0.2, 1.82)
    ];

    return new THREE.LatheGeometry(points, 48);
  }, []);

  return (
    <group ref={dollRef}>

      {/* KIMONO */}
      <mesh geometry={bodyGeometry} castShadow>
        <meshStandardMaterial
          color="#f1e8da"
          roughness={0.78}
        />
      </mesh>

      {/* COLLAR */}
      <mesh
        position={[-0.08, 1.67, 0.36]}
        rotation={[0, 0, -0.3]}
      >
        <boxGeometry args={[0.13, 0.58, 0.04]} />
        <meshStandardMaterial color="#fff7ec" />
      </mesh>

      <mesh
        position={[0.08, 1.67, 0.36]}
        rotation={[0, 0, 0.3]}
      >
        <boxGeometry args={[0.13, 0.58, 0.04]} />
        <meshStandardMaterial color="#dba5b8" />
      </mesh>

      {/* OBI */}
      <mesh position={[0, 1.08, 0]}>
        <cylinderGeometry args={[0.47, 0.47, 0.2, 40]} />
        <meshStandardMaterial color="#b87c94" />
      </mesh>

      <mesh position={[0, 1.08, 0.47]}>
        <boxGeometry args={[0.3, 0.26, 0.12]} />
        <meshStandardMaterial color="#f4cbd6" />
      </mesh>

      {/* SLEEVES */}
      <group ref={leftSleeve} position={[-0.5, 1.42, 0]}>
        <mesh scale={[0.35, 0.47, 0.34]}>
          <sphereGeometry args={[1, 24, 20]} />
          <meshStandardMaterial color="#f1e8da" />
        </mesh>

        <Flower position={[-0.1, 0.05, 0.3]} scale={0.8} />
      </group>

      <group ref={rightSleeve} position={[0.5, 1.42, 0]}>
        <mesh scale={[0.35, 0.47, 0.34]}>
          <sphereGeometry args={[1, 24, 20]} />
          <meshStandardMaterial color="#f1e8da" />
        </mesh>
      </group>

      {/* KIMONO FLOWERS */}
      <Flower position={[-0.14, 1.48, 0.35]} />
      <Flower
        position={[0.17, 1.2, 0.42]}
        scale={0.75}
        color="#d78ba8"
      />
      <Flower position={[-0.17, 0.72, 0.44]} scale={0.75} />
      <Flower
        position={[0.17, 0.45, 0.42]}
        scale={0.65}
        color="#e7b5be"
      />

      {/* NECK */}
      <mesh position={[0, 1.92, 0]}>
        <cylinderGeometry args={[0.18, 0.2, 0.3, 24]} />
        <meshStandardMaterial color="#f1ddd2" />
      </mesh>

      {/* FACE */}
      <mesh
        position={[0, 2.62, 0]}
        scale={[0.76, 0.84, 0.67]}
        castShadow
      >
        <sphereGeometry args={[1, 48, 40]} />
        <meshStandardMaterial
          color="#f5e6dc"
          roughness={0.4}
        />
      </mesh>

      {/* HAIR */}
      <mesh
        position={[0, 2.6, -0.2]}
        scale={[0.8, 0.85, 0.66]}
      >
        <sphereGeometry args={[1, 40, 32]} />
        <meshStandardMaterial color="#171319" />
      </mesh>

      <mesh
        position={[0, 2.96, 0]}
        scale={[0.76, 0.78, 0.69]}
      >
        <sphereGeometry args={[1, 40, 32]} />
        <meshStandardMaterial color="#171319" />
      </mesh>

      <mesh
        position={[0, 2.98, 0.44]}
        scale={[0.58, 0.17, 0.16]}
      >
        <sphereGeometry args={[1, 32, 20]} />
        <meshStandardMaterial color="#171319" />
      </mesh>

      {[-1, 1].map(side => (
        <mesh
          key={side}
          position={[side * 0.6, 2.48, 0.02]}
          scale={[0.19, 0.56, 0.28]}
        >
          <sphereGeometry args={[1, 24, 20]} />
          <meshStandardMaterial color="#171319" />
        </mesh>
      ))}

      {/* EYES */}
      {[-1, 1].map(side => (
        <mesh
          key={side}
          position={[side * 0.25, 2.65, 0.57]}
          scale={[0.17, 0.018, 0.015]}
        >
          <sphereGeometry args={[1, 16, 12]} />
          <meshBasicMaterial color="#30252b" />
        </mesh>
      ))}

      {/* CHEEKS */}
      {[-1, 1].map(side => (
        <mesh
          key={side}
          position={[side * 0.37, 2.43, 0.49]}
          scale={[0.09, 0.04, 0.015]}
        >
          <sphereGeometry args={[1, 16, 12]} />
          <meshBasicMaterial
            color="#e8a6a8"
            transparent
            opacity={0.55}
          />
        </mesh>
      ))}

      <mesh
        position={[0, 2.37, 0.57]}
        scale={[0.035, 0.015, 0.012]}
      >
        <sphereGeometry args={[1, 16, 12]} />
        <meshBasicMaterial color="#a96776" />
      </mesh>

      {/* HAIR ACCESSORY */}
      <Flower
        position={[-0.58, 2.9, 0.37]}
        scale={1.2}
        color="#fff5e9"
      />

      <Flower
        position={[-0.68, 2.72, 0.35]}
        scale={0.7}
        color="#e9a4bd"
      />

      {/* SHOES */}
      {[-1, 1].map(side => (
        <mesh
          key={side}
          position={[side * 0.19, 0.06, 0.08]}
        >
          <boxGeometry args={[0.24, 0.13, 0.4]} />
          <meshStandardMaterial color="#9c596d" />
        </mesh>
      ))}

    </group>
  );
}

// ===================================
// PLAYER CONTROLLER
// ===================================

export default function Player({
  keysRef,
  onNearby,
  interactables = [],
  isBlocked = () => false,
  bridgeRef,
  spawn = [0, 0, 36],
  speed = 9.5
}) {
  const root = useRef();
  const doll = useRef();

  const leftSleeve = useRef();
  const rightSleeve = useRef();

  const velocity = useRef({
    x: 0,
    z: 0
  });

  const lastNearby = useRef(null);

  const cameraTarget = useMemo(
    () => new THREE.Vector3(),
    []
  );

  const cameraLook = useMemo(
    () => new THREE.Vector3(),
    []
  );

  // Bridge raycasting references.
  const bridgeRaycaster = useMemo(
    () => new THREE.Raycaster(),
    []
  );

  const bridgeRayOrigin = useMemo(
    () => new THREE.Vector3(),
    []
  );

  const bridgeRayDown = useMemo(
    () => new THREE.Vector3(0, -1, 0),
    []
  );

  const positionTimer = useRef(0);
  const cameraSnap = useRef(false);

  // ===================================
  // FAST TRAVEL
  // ===================================

  useEffect(() => {
    const handleFastTravel = event => {
      const destination = event.detail;

      if (
        !root.current ||
        !destination ||
        !Number.isFinite(destination.x) ||
        !Number.isFinite(destination.z)
      ) {
        return;
      }

      root.current.position.set(
        destination.x,
        0,
        destination.z
      );

      root.current.rotation.y =
        destination.rotationY ?? Math.PI;

      velocity.current.x = 0;
      velocity.current.z = 0;

      keysRef?.current?.clear?.();

      lastNearby.current = null;
      cameraSnap.current = true;
    };

    window.addEventListener(
      "sakura-fast-travel",
      handleFastTravel
    );

    return () => {
      window.removeEventListener(
        "sakura-fast-travel",
        handleFastTravel
      );
    };
  }, [keysRef]);

  // ===================================
  // MOVEMENT + BRIDGE + CAMERA
  // ===================================

  useFrame((state, delta) => {
    if (!root.current || !doll.current) return;

    const dt = Math.min(delta, 0.04);
    const keys = keysRef?.current;

    if (!keys) return;

    // -----------------------------------
    // MOVEMENT INPUT
    // -----------------------------------

    const forward =
      Number(keys.has("w") || keys.has("arrowup")) -
      Number(keys.has("s") || keys.has("arrowdown"));

    const sideways =
      Number(keys.has("d") || keys.has("arrowright")) -
      Number(keys.has("a") || keys.has("arrowleft"));

    const inputLength = Math.hypot(
      forward,
      sideways
    );

    const moving = inputLength > 0;

    const desiredX = moving
      ? (sideways / inputLength) * speed
      : 0;

    const desiredZ = moving
      ? (-forward / inputLength) * speed
      : 0;

    const response = moving ? 18 : 24;
    const blend = 1 - Math.exp(-response * dt);

    velocity.current.x +=
      (desiredX - velocity.current.x) * blend;

    velocity.current.z +=
      (desiredZ - velocity.current.z) * blend;

    // -----------------------------------
    // COLLISION-SAFE MOVEMENT
    // -----------------------------------

    const moveX = velocity.current.x * dt;
    const moveZ = velocity.current.z * dt;

    const distance = Math.hypot(moveX, moveZ);

    const steps = Math.max(
      1,
      Math.ceil(distance / 0.12)
    );

    const stepX = moveX / steps;
    const stepZ = moveZ / steps;

    for (let i = 0; i < steps; i++) {

      const nextX =
        root.current.position.x + stepX;

      if (
        !isBlocked(
          nextX,
          root.current.position.z
        )
      ) {
        root.current.position.x = nextX;
      } else {
        velocity.current.x = 0;
      }

      const nextZ =
        root.current.position.z + stepZ;

      if (
        !isBlocked(
          root.current.position.x,
          nextZ
        )
      ) {
        root.current.position.z = nextZ;
      } else {
        velocity.current.z = 0;
      }
    }

    // -----------------------------------
    // BRIDGE SURFACE FOLLOWING
    // -----------------------------------

    const onBridge =
      Math.abs(root.current.position.x) <= 2.4 &&
      Math.abs(root.current.position.z) <= 8.5;

    if (onBridge && bridgeRef?.current) {

      bridgeRef.current.updateMatrixWorld(true);

      bridgeRayOrigin.set(
        root.current.position.x,
        20,
        root.current.position.z
      );

      bridgeRaycaster.set(
        bridgeRayOrigin,
        bridgeRayDown
      );

      bridgeRaycaster.far = 25;

      const hits = bridgeRaycaster.intersectObject(
        bridgeRef.current,
        true
      );

      // Find horizontal upward-facing surfaces.
      const deckHits = hits.filter(hit => {

        if (!hit.face) return false;

        const normal = hit.face.normal
          .clone()
          .transformDirection(hit.object.matrixWorld);

        return (
          normal.y > 0.65 &&
          hit.point.y > -0.1 &&
          hit.point.y < 3.5
        );
      });

      // Prefer the lowest upward-facing surface:
      // this avoids placing the character on the railing.
      deckHits.sort(
        (a, b) => a.point.y - b.point.y
      );

      const deckHit = deckHits[0];

      const targetY = deckHit
        ? deckHit.point.y + 0.06
        : 0;

      root.current.position.y =
        THREE.MathUtils.damp(
          root.current.position.y,
          targetY,
          18,
          dt
        );

    } else {

      // Return to normal ground level.
      root.current.position.y =
        THREE.MathUtils.damp(
          root.current.position.y,
          0,
          18,
          dt
        );
    }

    // -----------------------------------
    // CHARACTER ROTATION
    // -----------------------------------

    const actualSpeed = Math.hypot(
      velocity.current.x,
      velocity.current.z
    );

    if (actualSpeed > 0.25) {

      const targetRotation = Math.atan2(
        velocity.current.x,
        velocity.current.z
      );

      const difference = Math.atan2(
        Math.sin(
          targetRotation - root.current.rotation.y
        ),
        Math.cos(
          targetRotation - root.current.rotation.y
        )
      );

      root.current.rotation.y +=
        difference * (1 - Math.exp(-16 * dt));
    }

    // -----------------------------------
    // WALKING ANIMATION
    // -----------------------------------

    const time = state.clock.elapsedTime;

    const walkIntensity = Math.min(
      1,
      actualSpeed / speed
    );

    const walk =
      Math.sin(time * 12) * walkIntensity;

    doll.current.position.y =
      Math.abs(walk) * 0.055;

    doll.current.rotation.z =
      walk * 0.025;

    if (leftSleeve.current) {
      leftSleeve.current.rotation.z =
        walk * 0.12;
    }

    if (rightSleeve.current) {
      rightSleeve.current.rotation.z =
        -walk * 0.12;
    }

    // -----------------------------------
    // NEAREST BUILDING
    // -----------------------------------

    let nearest = null;
    let nearestDistance = 5;

    for (const item of interactables) {

      const distanceToItem = Math.hypot(
        root.current.position.x - item.x,
        root.current.position.z - item.z
      );

      if (distanceToItem < nearestDistance) {
        nearestDistance = distanceToItem;
        nearest = item.id;
      }
    }

    if (nearest !== lastNearby.current) {
      lastNearby.current = nearest;
      onNearby?.(nearest);
    }

    // -----------------------------------
    // UPDATE MAP POSITION
    // -----------------------------------

    positionTimer.current += dt;

    if (positionTimer.current >= 0.15) {

      positionTimer.current = 0;

      window.dispatchEvent(
        new CustomEvent("sakura-player-position", {
          detail: {
            x: root.current.position.x,
            z: root.current.position.z
          }
        })
      );
    }

    // -----------------------------------
    // CAMERA FOLLOW
    // -----------------------------------

    cameraTarget.set(
      root.current.position.x,
      root.current.position.y + 7.5,
      root.current.position.z + 11.5
    );

    cameraLook.set(
      root.current.position.x,
      root.current.position.y + 1.6,
      root.current.position.z - 1.2
    );

    if (cameraSnap.current) {

      state.camera.position.copy(cameraTarget);
      state.camera.lookAt(cameraLook);

      cameraSnap.current = false;

    } else {

      const cameraBlend = 1 - Math.exp(-8 * dt);

      state.camera.position.lerp(
        cameraTarget,
        cameraBlend
      );

      state.camera.lookAt(cameraLook);
    }
  });

  return (
    <group ref={root} position={spawn}>
      <KimonoDoll
        dollRef={doll}
        leftSleeve={leftSleeve}
        rightSleeve={rightSleeve}
      />
    </group>
  );
}
