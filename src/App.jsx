
import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState
} from "react";

import { Canvas } from "@react-three/fiber";

import World from "./JapanWorld.jsx";
import DirectionPad from "./DirectionPad.jsx";
import MapWidget from "./MapWidget.jsx";

import "./App.css";
import "./Mobile.css";

// ===================================
// MAP DESTINATIONS
// ===================================

const MAP_DESTINATIONS = {
  projects: { x: -19, z: -10, rotationY: Math.PI },
  contact: { x: 19, z: -10, rotationY: Math.PI },
  about: { x: -19, z: 25, rotationY: Math.PI },
  skills: { x: 19, z: 25, rotationY: Math.PI },
  github: { x: 0, z: -28, rotationY: Math.PI }
};

// ===================================
// PORTFOLIO CONTENT
// ===================================

const CONTENT = {
  about: {
    eyebrow: "ABOUT ME",
    title: "Hello, I'm Sarah KARA.",

    description:
      "I'm a second-year computer science student passionate about web development, programming and creative digital experiences. I enjoy turning ideas into useful and interactive projects, exploring new technologies and continuously improving my skills.",

    bullets: [
      "Second-year computer science student",
      "Interested in front-end and full-stack development",
      "Enjoy creating interactive web experiences",
      "Experienced with C++ and Object-Oriented Programming",
      "Interested in technology and problem-solving"
    ]
  },

  projects: {
    eyebrow: "MY WORK",
    title: "Projects I've Built",

    description:
      "A selection of my university and personal projects.",

    projects: [
      {
        number: "01",
        title: "Rent Easy",
        category: "WEB PLATFORM",
        description:
          "A rental platform connecting tenants with property owners, allowing users to browse apartments and houses, save favorites and manage rental requests."
      },
      {
        number: "02",
        title: "Children's Word Library",
        category: "EDUCATIONAL PLATFORM",
        description:
          "An educational library for kids featuring 100 simple words, easy definitions, categories and vocabulary games."
      },
      {
        number: "03",
        title: "Embedded Weather Station",
        category: "EMBEDDED SYSTEMS",
        description:
          "A microcontroller-based project exploring weather monitoring through sensors and embedded systems."
      },
      {
        number: "04",
        title: "Conway's Game of Life",
        category: "PROGRAMMING PROJECT",
        description:
          "A programming project simulating cellular evolution through Conway's famous rules."
      },
      {
        number: "05",
        title: "Funky Town",
        category: "NETWORKS & SYSTEMS",
        description:
          "A collaborative university project exploring how network components and systems are structured, connected and work together. Currently in development."
      }
    ]
  },

  skills: {
    eyebrow: "MY SKILLS",
    title: "What I Can Work With",

    groups: [
      {
        title: "Frontend",
        items: ["HTML", "CSS", "JavaScript", "React.js"]
      },
      {
        title: "Backend",
        items: ["Node.js", "Express.js", "MongoDB"]
      },
      {
        title: "Programming & OOP",
        items: [
          "C++",
          "C",
          "Java",
          "Object-Oriented Programming"
        ]
      },
      {
        title: "Tools & Technologies",
        items: [
          "Git",
          "GitHub",
          "Arduino",
          "STM32",
          "Networks"
        ]
      }
    ]
  },

  contact: {
    eyebrow: "CONTACT",
    title: "Let's Connect",

    description:
      "I am open to internship opportunities and collaborations. Feel free to get in touch.",

    links: [
      {
        title: "EMAIL",
        value: "sarahkaraicloud@gmail.com",
        href: "mailto:sarahkaraicloud@gmail.com"
      },
      {
        title: "GITHUB",
        value: "github.com/saaraahkr",
        href: "https://github.com/saaraahkr"
      }
    ]
  },

  github: {
    eyebrow: "GITHUB",
    title: "My Developer Space",

    description:
      "Explore my GitHub profile to discover my repositories, experiments and development projects.",

    links: [
      {
        title: "GITHUB PROFILE",
        value: "github.com/saaraahkr",
        href: "https://github.com/saaraahkr"
      }
    ]
  }
};

// ===================================
// WELCOME SCREEN
// ===================================

function WelcomeOverlay({ onEnter }) {
  return (
    <div className="welcome-overlay">
      <div className="welcome-backdrop" />

      <div className="welcome-card">
        <span className="welcome-kicker">
          桜 · SARAH KARA
        </span>

        <h1>Welcome to my world</h1>

        <p>
          Explore my Japanese-inspired 3D world.
          Walk through the village, discover my projects
          and visit each destination.
        </p>

        <div className="welcome-tags">
          <span>Projects</span>
          <span>About</span>
          <span>Skills</span>
          <span>Contact</span>
        </div>

        <div className="welcome-controls">
          <span>PC: WASD / ARROWS</span>
          <span>PHONE: TOUCH JOYSTICK</span>
        </div>

        <button
          className="enter-world-button"
          onClick={onEnter}
        >
          Enter the World
        </button>
      </div>
    </div>
  );
}

// ===================================
// MUSIC CONTROL
// ===================================

function MusicControl({
  audioRef,
  musicOn,
  musicError,
  onToggle
}) {
  return (
    <>
      <style>{`
        .sakura-music-button {
          position: fixed;
          top: 20px;
          right: 20px;
          z-index: 65;

          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;

          min-height: 43px;
          padding: 0 17px;

          border: 1px solid rgba(255,190,211,.48);
          border-radius: 30px;

          background: rgba(25,17,35,.88);
          color: #ffe5ef;

          font-family: Inter, Arial, sans-serif;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1.2px;

          backdrop-filter: blur(14px);
          box-shadow: 0 6px 22px rgba(0,0,0,.3);

          cursor: pointer;
          transition: .2s;
          touch-action: manipulation;
        }

        .sakura-music-button:hover {
          background: rgba(125,65,98,.95);
          border-color: #ffb5d0;
          transform: translateY(-2px);
        }

        .sakura-music-icon {
          font-size: 17px;
          color: #ffb5d0;
        }

        .sakura-music-button.is-playing {
          border-color: rgba(255,181,208,.8);
          box-shadow:
            0 0 15px rgba(255,150,195,.18),
            0 6px 22px rgba(0,0,0,.3);
        }

        .sakura-music-status {
          color: #e6a7c1;
        }

        @media (max-width: 900px) {
          .sakura-music-button {
            top: 10px;
            right: 10px;
            min-height: 37px;
            padding: 0 11px;
            gap: 6px;
            font-size: 9px;
          }

          .sakura-music-icon {
            font-size: 15px;
          }
        }
      `}</style>

      <button
        className={`sakura-music-button ${
          musicOn ? "is-playing" : ""
        }`}
        onClick={onToggle}
        aria-label={musicOn ? "Pause music" : "Play music"}
        title={musicError ? "Check your music file" : "Toggle Japanese background music"}
      >
        <span className="sakura-music-icon">
          {musicOn ? "♫" : "♪"}
        </span>

        <span>
          {musicError
            ? "MUSIC UNAVAILABLE"
            : musicOn
              ? "MUSIC ON"
              : "MUSIC OFF"}
        </span>

        <span className="sakura-music-status">
          {musicOn ? "●" : "○"}
        </span>
      </button>
    </>
  );
}

// ===================================
// DETAILS PANEL
// ===================================

function DetailsPanel({ section, onClose }) {
  if (!section) return null;

  return (
    <aside className="details-panel">
      <div className="panel-top">
        <div>
          <span className="panel-brand">
            SARAH KARA
          </span>

          <span className="panel-location">
            SAKURA SPIRIT MARKET
          </span>
        </div>

        <button
          className="panel-close"
          onClick={onClose}
          aria-label="Close panel"
        >
          ×
        </button>
      </div>

      <div className="panel-content">
        <p className="panel-eyebrow">
          {section.eyebrow}
        </p>

        <h2>{section.title}</h2>

        {section.description && (
          <p className="panel-description">
            {section.description}
          </p>
        )}

        {section.bullets && (
          <div className="about-list">
            {section.bullets.map(item => (
              <div className="about-item" key={item}>
                <span>✿</span>
                {item}
              </div>
            ))}
          </div>
        )}

        {section.projects && (
          <div className="project-showcase">
            {section.projects.map(project => (
              <article
                className="project-feature-card"
                key={project.number}
              >
                <div className="project-feature-top">
                  <span className="project-feature-number">
                    {project.number}
                  </span>

                  <span className="project-feature-category">
                    {project.category}
                  </span>
                </div>

                <h3>{project.title}</h3>
                <p>{project.description}</p>
              </article>
            ))}
          </div>
        )}

        {section.groups && (
          <div className="skills-grid">
            {section.groups.map(group => (
              <div className="skill-card" key={group.title}>
                <h3>{group.title}</h3>

                <div className="tags">
                  {group.items.map(item => (
                    <span key={item}>{item}</span>
                  ))}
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
                target={
                  link.href.startsWith("http")
                    ? "_blank"
                    : undefined
                }
                rel="noreferrer"
              >
                <span>{link.title}</span>
                <strong>{link.value}</strong>
                <span className="external-arrow">↗</span>
              </a>
            ))}
          </div>
        )}
      </div>

      <div className="panel-footer">
        SARAH KARA · INTERACTIVE PORTFOLIO
      </div>
    </aside>
  );
}

// ===================================
// MAIN APP
// ===================================

export default function App() {
  const keysRef = useRef(new Set());
  const audioRef = useRef(null);

  const [nearby, setNearby] = useState(null);
  const [activeSection, setActiveSection] = useState(null);
  const [hasEntered, setHasEntered] = useState(false);

  const [musicOn, setMusicOn] = useState(false);
  const [musicError, setMusicError] = useState(false);

  const [playerPosition, setPlayerPosition] = useState({
    x: 0,
    z: 36
  });

  const [viewport, setViewport] = useState({
    touch: false,
    portrait: false
  });

  // ===================================
  // MUSIC FUNCTIONS
  // ===================================

  const startMusic = useCallback(() => {
    const audio = audioRef.current;

    if (!audio) return;

    audio.volume = 0.35;

    const playback = audio.play();

    if (playback && typeof playback.then === "function") {
      playback
        .then(() => {
          setMusicOn(true);
          setMusicError(false);
        })
        .catch(error => {
          console.warn("Music playback failed:", error);
          setMusicOn(false);
        });
    }
  }, []);

  const enterWorld = useCallback(() => {
    setHasEntered(true);

    // Start music directly from the visitor's click.
    startMusic();
  }, [startMusic]);

  const toggleMusic = useCallback(() => {
    const audio = audioRef.current;

    if (!audio) return;

    if (audio.paused) {
      startMusic();
    } else {
      audio.pause();
      setMusicOn(false);
    }
  }, [startMusic]);

  // ===================================
  // DETECT DEVICE AND ORIENTATION
  // ===================================

  useEffect(() => {
    const updateViewport = () => {
      const touch =
        window.matchMedia("(pointer: coarse)").matches ||
        window.innerWidth <= 900;

      setViewport({
        touch,
        portrait: window.innerHeight > window.innerWidth
      });
    };

    updateViewport();

    window.addEventListener("resize", updateViewport);
    window.addEventListener("orientationchange", updateViewport);

    return () => {
      window.removeEventListener("resize", updateViewport);
      window.removeEventListener("orientationchange", updateViewport);
    };
  }, []);

  // ===================================
  // PLAYER POSITION FOR MAP
  // ===================================

  useEffect(() => {
    const handlePosition = event => {
      if (!event.detail) return;

      setPlayerPosition({
        x: event.detail.x,
        z: event.detail.z
      });
    };

    window.addEventListener(
      "sakura-player-position",
      handlePosition
    );

    return () => {
      window.removeEventListener(
        "sakura-player-position",
        handlePosition
      );
    };
  }, []);

  // ===================================
  // OPEN SECTION
  // ===================================

  const openSection = useCallback(id => {
    if (!CONTENT[id]) return;

    keysRef.current.clear();
    setActiveSection(id);
  }, []);

  // ===================================
  // CLOSE SECTION
  // ===================================

  const closeSection = useCallback(() => {
    keysRef.current.clear();
    setActiveSection(null);
  }, []);

  // ===================================
  // MAP FAST TRAVEL
  // ===================================

  const handleMapNavigate = useCallback(id => {
    const destination = MAP_DESTINATIONS[id];

    if (!destination) return;

    keysRef.current.clear();
    setNearby(null);
    setActiveSection(null);

    window.dispatchEvent(
      new CustomEvent("sakura-fast-travel", {
        detail: destination
      })
    );
  }, []);

  // ===================================
  // KEYBOARD CONTROLS
  // ===================================

  useEffect(() => {
    const movementKeys = [
      "w", "a", "s", "d",
      "arrowup", "arrowdown",
      "arrowleft", "arrowright"
    ];

    const handleKeyDown = event => {
      const key = event.key.toLowerCase();

      if (!hasEntered) return;

      if (movementKeys.includes(key) && !activeSection) {
        event.preventDefault();
        keysRef.current.add(key);
      }

      if (key === "e" && nearby && !activeSection) {
        openSection(nearby);
      }

      if (key === "escape") {
        closeSection();
      }
    };

    const handleKeyUp = event => {
      keysRef.current.delete(event.key.toLowerCase());
    };

    const clearKeys = () => {
      keysRef.current.clear();
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", clearKeys);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", clearKeys);
    };
  }, [
    nearby,
    activeSection,
    openSection,
    closeSection,
    hasEntered
  ]);

  // ===================================
  // CLEAN UP AUDIO
  // ===================================

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  // ===================================
  // RENDER
  // ===================================

  return (
    <main className="portfolio-shell">

      {/* JAPANESE BACKGROUND MUSIC */}

      <audio
        ref={audioRef}
        src={`${import.meta.env.BASE_URL}audio/japanese-ambient.mp3`}
        loop
        preload="none"
        onPlay={() => {
          setMusicOn(true);
          setMusicError(false);
        }}
        onPause={() => setMusicOn(false)}
        onError={() => {
          setMusicError(true);
          setMusicOn(false);
          console.error(
            "Music file not found. Check public/audio/japanese-ambient.mp3"
          );
        }}
      />

      {/* 3D WORLD */}

      <div className="scene-layer">
        <Canvas
          shadows={!viewport.touch}
          dpr={viewport.touch ? [0.8, 1.15] : [1, 1.5]}
          camera={{
            position: [0, 10, 47],
            fov: viewport.touch
              ? viewport.portrait ? 68 : 60
              : 50,
            near: 0.1,
            far: 180
          }}
          gl={{
            antialias: !viewport.touch,
            powerPreference: "high-performance"
          }}
        >
          <Suspense fallback={null}>
            <World
              keysRef={keysRef}
              onNearby={setNearby}
              onOpen={openSection}
            />
          </Suspense>
        </Canvas>
      </div>

      {/* WELCOME SCREEN */}

      {!hasEntered && (
        <WelcomeOverlay onEnter={enterWorld} />
      )}

      {/* MUSIC BUTTON */}

      {hasEntered && (
        <MusicControl
          audioRef={audioRef}
          musicOn={musicOn}
          musicError={musicError}
          onToggle={toggleMusic}
        />
      )}

      {/* PORTFOLIO INTERFACE */}

      {hasEntered && (
        <>
          <MapWidget
            onNavigate={handleMapNavigate}
            playerPosition={playerPosition}
          />

          <div className="movement-hud">
            <span>W A S D</span>
            <small>MOVE</small>
            <span>E</span>
            <small>OPEN</small>
            <span>ESC</span>
            <small>CLOSE</small>
          </div>

          {!activeSection && (
            <DirectionPad
              keysRef={keysRef}
              canInteract={Boolean(nearby)}
              onInteract={() => {
                if (nearby) openSection(nearby);
              }}
            />
          )}

          {nearby && !activeSection && (
            <div className="nearby-prompt">
              <strong>PRESS E / OPEN</strong>
              <span>EXPLORE DESTINATION</span>
            </div>
          )}

          <DetailsPanel
            section={
              activeSection
                ? CONTENT[activeSection]
                : null
            }
            onClose={closeSection}
          />
        </>
      )}
    </main>
  );
}
