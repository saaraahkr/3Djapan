
import { useCallback, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Html, Sky, ContactShadows, Loader } from "@react-three/drei";
import * as THREE from "three";
import Player from "./Player";
import DirectionPad from "./DirectionPad";
import "./App.css";

const BUILDINGS = [
  { id: "about", x: -7, z: -7, color: "#e8c3a4", roof: "#a9654f", title: "ABOUT", subtitle: "MY STUDIO", rotation: 0 },
  { id: "projects", x: 7, z: -7, color: "#e7d3ad", roof: "#557769", title: "PROJECTS", subtitle: "GALLERY", rotation: -Math.PI / 2 },
  { id: "skills", x: -7, z: 7, color: "#cbb9d3", roof: "#82678d", title: "SKILLS", subtitle: "WORKSHOP", rotation: Math.PI / 2 },
  { id: "contact", x: 7, z: 7, color: "#edc99b", roof: "#b47b48", title: "CONTACT", subtitle: "COFFEE HOUSE", rotation: Math.PI }
];

const CONTENT = {
  about: {
    eyebrow: "GET TO KNOW ME",
    title: "Hey, I'm Sarah.",
    description: "I'm a junior web developer looking for an internship opportunity. I enjoy creating interactive interfaces, building useful applications and turning ideas into digital experiences.",
    bullets: [
      "Frontend development with React.js",
      "Backend development with Node.js and Express.js",
      "MongoDB and database management",
      "Programming with C and Java",
      "Git, GitHub and embedded systems"
    ]
  },
  projects: {
    eyebrow: "MY SELECTED WORK",
    title: "Things I've built.",
    projects: [
      {
        title: "Embedded Weather Station",
        category: "Embedded systems",
        description: "A weather monitoring station programmed in C using an STM32 microcontroller.",
        tags: ["C", "STM32", "Embedded"]
      },
      {
        title: "Conway's Game of Life",
        category: "Academic project",
        description: "A simulation of cellular evolution using object-oriented programming.",
        tags: ["OOP", "Algorithms", "Simulation"]
      }
    ]
  },
  skills: {
    eyebrow: "MY TECHNICAL TOOLBOX",
    title: "What I work with.",
    groups: [
      { title: "Frontend", skills: ["HTML", "CSS", "JavaScript", "React.js"] },
      { title: "Backend", skills: ["Node.js", "Express.js", "MongoDB"] },
      { title: "Programming", skills: ["C", "Java"] },
      { title: "Tools", skills: ["Git", "GitHub", "Arduino", "STM32", "Networks"] }
    ]
  },
  contact: {
    eyebrow: "LET'S CONNECT",
    title: "Let's talk.",
    description: "I'm currently looking for an internship in web development. Have an opportunity or an interesting project? Feel free to contact me.",
    links: [
      { title: "EMAIL", value: "sarahkaraicloud@gmail.com", href: "mailto:sarahkaraicloud@gmail.com" },
      { title: "GITHUB", value: "github.com/saaraahkr", href: "https://github.com/saaraahkr" }
    ]
  }
};

const INTERACTABLES = BUILDINGS.map(({ id, x, z }) => ({ id, x, z }));

function isBlocked(x, z) {
  for (const building of BUILDINGS) {
    if (Math.hypot(x - building.x, z - building.z) < 2.5) return true;
  }

  // River is passable only through the central bridge.
  if (Math.abs(z) < 1.35 && Math.abs(x) > 2.2) return true;

  return false;
}

/* =========================================
   WINDOWS
========================================= */

function Window({ position }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <boxGeometry args={[0.92, 1.08, 0.14]} />
        <meshStandardMaterial color="#f3dfc0" />
      </mesh>

      <mesh position={[0, 0, 0.085]}>
        <boxGeometry args={[0.72, 0.87, 0.04]} />
        <meshPhysicalMaterial
          color="#86b9c4"
          roughness={0.2}
          metalness={0.08}
        />
      </mesh>

      <mesh position={[0, 0, 0.12]}>
        <boxGeometry args={[0.045, 0.88, 0.04]} />
        <meshStandardMaterial color="#f6e9d2" />
      </mesh>

      <mesh position={[0, 0, 0.12]}>
        <boxGeometry args={[0.73, 0.045, 0.04]} />
        <meshStandardMaterial color="#f6e9d2" />
      </mesh>
    </group>
  );
}

/* =========================================
   BUILDINGS
========================================= */

function Building({ data, onOpen }) {
  return (
    <group
      position={[data.x, 0, data.z]}
      rotation={[0, data.rotation, 0]}
    >
      {/* Foundation */}

      <mesh position={[0, 0.12, 0]} receiveShadow castShadow>
        <boxGeometry args={[3.8, 0.24, 3.7]} />
        <meshStandardMaterial color="#b9a38b" />
      </mesh>

      {/* Main building */}

      <mesh
        position={[0, 2.15, 0]}
        castShadow
        receiveShadow
        onClick={(event) => {
          event.stopPropagation();
          onOpen(data.id);
        }}
      >
        <boxGeometry args={[3.45, 3.85, 3.35]} />
        <meshStandardMaterial
          color={data.color}
          roughness={0.88}
        />
      </mesh>

      {/* Roof */}

      <mesh position={[0, 4.55, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[2.65, 1.45, 4]} />
        <meshStandardMaterial color={data.roof} roughness={0.9} />
      </mesh>

      {/* Chimney */}

      <mesh position={[1.05, 5.05, -0.65]} castShadow>
        <boxGeometry args={[0.45, 1.1, 0.48]} />
        <meshStandardMaterial color="#a87963" />
      </mesh>

      {/* Windows */}

      <Window position={[-0.95, 2.7, 1.72]} />
      <Window position={[0.95, 2.7, 1.72]} />
      <Window position={[-0.95, 1.35, 1.72]} />

      {/* Front door */}

      <mesh position={[0.95, 0.95, 1.73]} castShadow>
        <boxGeometry args={[0.85, 1.65, 0.18]} />
        <meshStandardMaterial color="#79513d" />
      </mesh>

      <mesh position={[1.23, 0.95, 1.84]}>
        <sphereGeometry args={[0.055, 12, 12]} />
        <meshStandardMaterial color="#edc57d" metalness={0.65} />
      </mesh>

      {/* Entrance steps */}

      <mesh position={[0.95, 0.12, 2.02]} receiveShadow>
        <boxGeometry args={[1.15, 0.2, 0.55]} />
        <meshStandardMaterial color="#d2bca0" />
      </mesh>

      {/* Interactive sign */}

      <Html
        position={[0, 5.55, 1.9]}
        center
        distanceFactor={10}
      >
        <button
          className="building-sign"
          onClick={() => onOpen(data.id)}
        >
          {data.title}
          <span>{data.subtitle}</span>
        </button>
      </Html>

      {/* Awning */}

      <mesh position={[0, 1.65, 1.95]} castShadow>
        <boxGeometry args={[1.8, 0.22, 0.55]} />
        <meshStandardMaterial color="#f0e1c8" />
      </mesh>
    </group>
  );
}

/* =========================================
   TREES
========================================= */

function Tree({ position, variant = 0 }) {
  const colors = ["#547b55", "#718f5b", "#a4a85e", "#66876a"];
  const leafColor = colors[variant % colors.length];

  return (
    <group position={position}>
      <mesh position={[0, 0.85, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.23, 1.7, 9]} />
        <meshStandardMaterial color="#79543b" />
      </mesh>

      <mesh position={[0, 1.9, 0]} castShadow>
        <icosahedronGeometry args={[0.95, 1]} />
        <meshStandardMaterial color={leafColor} roughness={0.95} />
      </mesh>

      <mesh position={[-0.45, 1.65, 0.1]} castShadow>
        <icosahedronGeometry args={[0.57, 1]} />
        <meshStandardMaterial color={leafColor} roughness={0.95} />
      </mesh>

      <mesh position={[0.45, 1.65, -0.1]} castShadow>
        <icosahedronGeometry args={[0.58, 1]} />
        <meshStandardMaterial color={leafColor} roughness={0.95} />
      </mesh>
    </group>
  );
}

/* =========================================
   FLOWERS
========================================= */

function Flowers({ position }) {
  return (
    <group position={position}>
      {Array.from({ length: 7 }, (_, i) => {
        const angle = (i / 7) * Math.PI * 2;

        return (
          <group
            key={i}
            position={[Math.cos(angle) * 0.45, 0, Math.sin(angle) * 0.45]}
          >
            <mesh position={[0, 0.22, 0]}>
              <cylinderGeometry args={[0.025, 0.035, 0.42, 6]} />
              <meshStandardMaterial color="#527b4c" />
            </mesh>

            <mesh position={[0, 0.43, 0]}>
              <sphereGeometry args={[0.12, 10, 10]} />
              <meshStandardMaterial color={["#e7a1a0", "#f1d37b", "#f3e8d8"][i % 3]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/* =========================================
   STREET LIGHT
========================================= */

function Lamp({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.09, 3, 10]} />
        <meshStandardMaterial color="#394e43" metalness={0.3} />
      </mesh>

      <mesh position={[0, 3.05, 0]}>
        <boxGeometry args={[0.45, 0.38, 0.45]} />
        <meshStandardMaterial
          color="#f6e4b7"
          emissive="#e5b967"
          emissiveIntensity={0.4}
        />
      </mesh>

      <mesh position={[0, 3.3, 0]}>
        <coneGeometry args={[0.34, 0.18, 4]} />
        <meshStandardMaterial color="#394e43" />
      </mesh>
    </group>
  );
}

/* =========================================
   BENCH
========================================= */

function Bench({ position, rotation = 0 }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {[-0.65, 0.65].map(x => (
        <mesh key={x} position={[x, 0.35, 0]} castShadow>
          <boxGeometry args={[0.12, 0.7, 0.12]} />
          <meshStandardMaterial color="#394b43" />
        </mesh>
      ))}

      {[0.3, 0.5, 0.7].map(y => (
        <mesh key={y} position={[0, y, 0]}>
          <boxGeometry args={[1.65, 0.09, 0.4]} />
          <meshStandardMaterial color="#9a6b47" roughness={0.85} />
        </mesh>
      ))}

      <mesh position={[0, 1.05, -0.17]} rotation={[0.12, 0, 0]}>
        <boxGeometry args={[1.65, 0.09, 0.09]} />
        <meshStandardMaterial color="#9a6b47" />
      </mesh>
    </group>
  );
}

/* =========================================
   BRIDGE
========================================= */

function Bridge() {
  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, 0.2, 0]} receiveShadow castShadow>
        <boxGeometry args={[4.3, 0.35, 4]} />
        <meshStandardMaterial color="#c2a98a" roughness={0.95} />
      </mesh>

      {[-1.85, 1.85].map(x => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.75, 0]} castShadow>
            <boxGeometry args={[0.22, 1.1, 4]} />
            <meshStandardMaterial color="#b79a7d" />
          </mesh>

          {[-1.3, 0, 1.3].map(z => (
            <mesh key={z} position={[0, 1.35, z]}>
              <sphereGeometry args={[0.17, 12, 12]} />
              <meshStandardMaterial color="#d7c1a0" />
            </mesh>
          ))}
        </group>
      ))}

      <mesh position={[0, 1.15, 0]}>
        <boxGeometry args={[3.9, 0.15, 0.15]} />
        <meshStandardMaterial color="#d1b899" />
      </mesh>
    </group>
  );
}

/* =========================================
   WATER
========================================= */

function Water() {
  const ref = useRef();

  useFrame(({ clock }) => {
    if (!ref.current) return;

    ref.current.material.opacity =
      0.85 + Math.sin(clock.elapsedTime * 1.2) * 0.04;
  });

  return (
    <group>
      <mesh
        ref={ref}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.025, 0]}
      >
        <planeGeometry args={[28, 2.5, 40, 8]} />
        <meshStandardMaterial
          color="#4c9ca5"
          roughness={0.2}
          metalness={0.15}
          transparent
          opacity={0.88}
        />
      </mesh>

      {[-9, -6, -3, 3, 6, 9].map((x, i) => (
        <WaterLine key={i} x={x} />
      ))}
    </group>
  );
}

function WaterLine({ x }) {
  const ref = useRef();

  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.position.x = x + Math.sin(clock.elapsedTime + x) * 0.35;
  });

  return (
    <mesh
      ref={ref}
      position={[x, 0.045, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <planeGeometry args={[0.8, 0.035]} />
      <meshBasicMaterial color="#d9ffff" transparent opacity={0.4} />
    </mesh>
  );
}

/* =========================================
   WORLD
========================================= */

function World({ keysRef, onOpen, onNearby }) {
  const trees = [
    [-11, 0, -10], [-11, 0, -4], [-11, 0, 5],
    [11, 0, -10], [11, 0, -4], [11, 0, 5],
    [-4, 0, -11], [4, 0, -11],
    [-4, 0, 11], [4, 0, 11],
    [-9, 0, 1.8], [9, 0, 1.8]
  ];

  return (
    <>
      <Sky
        distance={450000}
        sunPosition={[-30, 40, 20]}
        turbidity={7}
        rayleigh={1.7}
      />

      <fog attach="fog" args={["#cbded6", 28, 55]} />

      <ambientLight intensity={0.8} />

      <hemisphereLight
        skyColor="#e9f5ff"
        groundColor="#82966f"
        intensity={0.85}
      />

      <directionalLight
        castShadow
        position={[-12, 20, 10]}
        intensity={2.1}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
      />

      {/* Grass */}

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.15, 0]}
        receiveShadow
      >
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#9bbd86" roughness={1} />
      </mesh>

      {/* Town platform */}

      <mesh position={[0, -0.32, 0]} receiveShadow>
        <boxGeometry args={[25, 0.55, 25]} />
        <meshStandardMaterial color="#826b55" />
      </mesh>

      {/* Cobblestone streets */}

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <planeGeometry args={[3.6, 24]} />
        <meshStandardMaterial color="#c9bba6" roughness={1} />
      </mesh>

      {[-5.5, 5.5].map(z => (
        <mesh
          key={z}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.012, z]}
        >
          <planeGeometry args={[24, 2.2]} />
          <meshStandardMaterial color="#d0c0a8" roughness={1} />
        </mesh>
      ))}

      {/* River */}

      <Water />

      {/* Bridge */}

      <Bridge />

      {/* Buildings */}

      {BUILDINGS.map(building => (
        <Building
          key={building.id}
          data={building}
          onOpen={onOpen}
        />
      ))}

      {/* Trees */}

      {trees.map((position, i) => (
        <Tree
          key={i}
          position={position}
          variant={i % 4}
        />
      ))}

      {/* Flower gardens */}

      <Flowers position={[-4.5, 0, -4.5]} />
      <Flowers position={[4.5, 0, -4.5]} />
      <Flowers position={[-4.5, 0, 4.5]} />
      <Flowers position={[4.5, 0, 4.5]} />

      {/* Street lamps */}

      {[
        [-3.5, 0, -5],
        [3.5, 0, -5],
        [-3.5, 0, 5],
        [3.5, 0, 5]
      ].map((position, i) => (
        <Lamp key={i} position={position} />
      ))}

      {/* Benches */}

      <Bench position={[-4.3, 0, 2.5]} />
      <Bench position={[4.3, 0, -2.5]} rotation={Math.PI} />

      {/* Character */}

      <Player
        keysRef={keysRef}
        onNearby={onNearby}
        interactables={INTERACTABLES}
        isBlocked={isBlocked}
      />

      <ContactShadows
        position={[0, -0.12, 0]}
        opacity={0.25}
        scale={27}
        blur={2.5}
        far={10}
      />
    </>
  );
}

/* =========================================
   DETAILS PANEL
========================================= */

function DetailsPanel({ section, onClose }) {
  if (!section) return null;

  return (
    <div className="panel-backdrop" onClick={onClose}>
      <section
        className="details-panel"
        role="dialog"
        aria-modal="true"
        onClick={e => e.stopPropagation()}
      >
        <div className="panel-top">
          <span>SARAH KARA / PORTFOLIO</span>
          <button className="panel-close" onClick={onClose}>أ—</button>
        </div>

        <p className="panel-eyebrow">{section.eyebrow}</p>
        <h2>{section.title}</h2>

        {section.description && (
          <p className="panel-description">{section.description}</p>
        )}

        {section.bullets && (
          <ul className="about-list">
            {section.bullets.map(item => <li key={item}>{item}</li>)}
          </ul>
        )}

        {section.projects && (
          <div className="project-list">
            {section.projects.map(project => (
              <article className="project-card" key={project.title}>
                <span className="project-category">{project.category}</span>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <div className="tags">
                  {project.tags.map(tag => <span key={tag}>{tag}</span>)}
                </div>
              </article>
            ))}

            <a
              className="github-button"
              href="https://github.com/saaraahkr"
              target="_blank"
              rel="noreferrer"
            >
              EXPLORE MY GITHUB â†—
            </a>
          </div>
        )}

        {section.groups && (
          <div className="skills-grid">
            {section.groups.map(group => (
              <div className="skill-card" key={group.title}>
                <h3>{group.title}</h3>
                <div className="tags">
                  {group.skills.map(skill => <span key={skill}>{skill}</span>)}
                </div>
              </div>
            ))}
          </div>
        )}

        {section.links && (
          <div className="contact-list">
            {section.links.map(link => (
              <a
                key={link.title}
                href={link.href}
                target={link.href.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
              >
                <span>{link.title}</span>
                <strong>{link.value} â†—</strong>
              </a>
            ))}
          </div>
        )}

        <footer className="panel-footer">
          SARAH KARA آ· JUNIOR WEB DEVELOPER
        </footer>
      </section>
    </div>
  );
}

/* =========================================
   MAIN APP
========================================= */

export default function App() {
  const keysRef = useRef(new Set());

  const [nearby, setNearby] = useState(null);
  const [activeSection, setActiveSection] = useState(null);

  const openSection = useCallback(id => {
    keysRef.current.clear();
    setActiveSection(id);
  }, []);

  const closeSection = useCallback(() => {
    keysRef.current.clear();
    setActiveSection(null);
  }, []);

  const handleNearby = useCallback(id => {
    setNearby(id);
  }, []);

  useEffect(() => {
    const movementKeys = [
      "w", "a", "s", "d",
      "arrowup", "arrowdown",
      "arrowleft", "arrowright"
    ];

    const down = event => {
      const key = event.key.toLowerCase();

      if (movementKeys.includes(key)) {
        if (!activeSection) {
          event.preventDefault();
          keysRef.current.add(key);
        }
        return;
      }

      if (key === "e" && nearby && !activeSection) {
        event.preventDefault();
        openSection(nearby);
      }

      if (key === "escape" && activeSection) {
        closeSection();
      }
    };

    const up = event => {
      keysRef.current.delete(event.key.toLowerCase());
    };

    const clear = () => keysRef.current.clear();

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);

    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, [nearby, activeSection, openSection, closeSection]);

  return (
    <main className="portfolio-shell">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{
          position: [0, 9, 20],
          fov: 43,
          near: 0.1,
          far: 100
        }}
        gl={{
          antialias: true,
          powerPreference: "high-performance"
        }}
      >
        <World
          keysRef={keysRef}
          onOpen={openSection}
          onNearby={handleNearby}
        />
      </Canvas>

      <Loader />

      <header className="portfolio-header">
        <div className="brand">
          <div className="brand-logo">SK</div>
          <div>
            <h1>SARAH KARA</h1>
            <p>CREATIVE WEB DEVELOPER</p>
          </div>
        </div>

        <nav className="quick-links">
          <a href="https://github.com/saaraahkr" target="_blank" rel="noreferrer">GITHUB â†—</a>
          <a href="mailto:sarahkaraicloud@gmail.com">EMAIL â†—</a>
        </nav>
      </header>

      <div className="movement-hint">
        <span>W A S D</span>
        <span>OR USE THE ARROWS TO WALK</span>
      </div>

      <DirectionPad keysRef={keysRef} />

      {nearby && !activeSection && (
        <div className="nearby-prompt">
          <strong>PRESS E</strong>
          <span>TO EXPLORE {nearby.toUpperCase()}</span>
        </div>
      )}

      <DetailsPanel
        section={activeSection ? CONTENT[activeSection] : null}
        onClose={closeSection}
      />
    </main>
  );
}

