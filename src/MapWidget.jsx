
import { useState } from "react";

const LOCATIONS = [
  { id: "github", label: "GITHUB", x: 50, y: 25 },
  { id: "projects", label: "PROJECTS", x: 29, y: 43 },
  { id: "contact", label: "CONTACT", x: 71, y: 43 },
  { id: "about", label: "ABOUT", x: 29, y: 77 },
  { id: "skills", label: "SKILLS", x: 71, y: 77 }
];

export default function MapWidget({
  onNavigate,
  playerPosition = { x: 0, z: 36 }
}) {
  const [collapsed, setCollapsed] = useState(false);

  const clamp = value =>
    Math.min(96, Math.max(4, value));

  // Convert actual 3D world coordinates to map positions.
  const playerX = clamp(
    ((playerPosition.x + 46) / 92) * 100
  );

  const playerY = clamp(
    ((playerPosition.z + 54) / 102) * 100
  );

  const navigate = id => {
    if (typeof onNavigate === "function") {
      onNavigate(id);
    }
  };

  return (
    <section className="sakura-map-widget">
      <style>{`
        .sakura-map-widget {
          position: fixed;
          z-index: 28;
          top: 105px;
          left: 20px;
          width: 255px;
          padding: 13px;
          border: 1px solid rgba(255,190,211,.3);
          border-radius: 15px;
          background: rgba(17,16,31,.94);
          color: #fff0f5;
          backdrop-filter: blur(18px);
          box-shadow: 0 12px 35px rgba(0,0,0,.35);
          font-family: Inter, Arial, sans-serif;
          box-sizing: border-box;
        }

        .sakura-map-widget * {
          box-sizing: border-box;
        }

        .sakura-map-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: 10px;
        }

        .sakura-map-heading {
          display: flex;
          flex-direction: column;
          gap: 4px;
          min-width: 0;
        }

        .sakura-map-heading small {
          color: #d7a6bc;
          font-size: 7px;
          font-weight: 900;
          letter-spacing: 1.8px;
        }

        .sakura-map-heading strong {
          font-family: Georgia, serif;
          font-size: 14px;
          letter-spacing: 1px;
        }

        .sakura-map-toggle {
          flex-shrink: 0;
          width: 30px;
          height: 30px;
          border: 1px solid rgba(255,190,211,.3);
          border-radius: 8px;
          background: #493044;
          color: #fff0f5;
          font-size: 18px;
          cursor: pointer;
        }

        .sakura-map-canvas {
          position: relative;
          height: 165px;
          overflow: hidden;
          border: 1px solid rgba(255,190,211,.18);
          border-radius: 10px;
          background:
            radial-gradient(ellipse at 25% 20%, #4c3b47, transparent 55%),
            radial-gradient(ellipse at 80% 80%, #35403c, transparent 55%),
            #292832;
        }

        .sakura-map-water {
          position: absolute;
          left: 0;
          top: 49%;
          width: 100%;
          height: 13px;
          background: linear-gradient(
            90deg,
            #24546b,
            #397d94,
            #244b65
          );
          border-top: 1px solid rgba(171,225,245,.4);
          border-bottom: 1px solid rgba(171,225,245,.3);
        }

        .sakura-map-road {
          position: absolute;
          background: rgba(177,157,148,.5);
          border: 1px solid rgba(255,235,216,.12);
        }

        .sakura-map-road.vertical {
          left: 47%;
          top: 0;
          width: 7%;
          height: 100%;
        }

        .sakura-map-road.horizontal {
          left: 0;
          top: 70%;
          width: 100%;
          height: 7%;
        }

        .sakura-map-bridge {
          position: absolute;
          left: 43%;
          top: 45%;
          width: 15%;
          height: 20%;
          border: 2px solid #cf7886;
          border-radius: 40%;
          background: rgba(175,67,86,.7);
          box-shadow: 0 0 12px rgba(255,130,170,.35);
        }

        .sakura-map-marker {
          position: absolute;
          z-index: 4;
          transform: translate(-50%,-50%);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 3px;
          padding: 0;
          border: 0;
          background: transparent;
          cursor: pointer;
          touch-action: manipulation;
        }

        .sakura-map-dot {
          width: 9px;
          height: 9px;
          border: 2px solid #fff2f5;
          border-radius: 50%;
          background: #b88ca7;
          box-shadow: 0 0 9px rgba(255,190,220,.65);
          transition: .2s;
        }

        .sakura-map-marker .sakura-map-label {
          padding: 3px 5px;
          border: 1px solid rgba(255,205,224,.25);
          border-radius: 4px;
          background: rgba(17,15,28,.96);
          color: #fbeaf1;
          font-size: 6px;
          font-weight: 900;
          letter-spacing: .5px;
          white-space: nowrap;
        }

        .sakura-map-marker:hover .sakura-map-dot {
          transform: scale(1.5);
          background: #fff;
        }

        .sakura-map-marker:hover .sakura-map-label {
          border-color: #ffabc9;
          color: #ffabc9;
        }

        .sakura-map-marker.main .sakura-map-dot {
          width: 14px;
          height: 14px;
          background: #ff8eae;
          box-shadow: 0 0 15px #ff8eae;
        }

        .sakura-player-marker {
          position: absolute;
          z-index: 8;
          width: 13px;
          height: 13px;
          border: 2px solid white;
          border-radius: 50%;
          background: #ff5d9d;
          box-shadow: 0 0 0 5px rgba(255,93,157,.2),
                      0 0 13px #ff5d9d;
          transform: translate(-50%,-50%);
          pointer-events: none;
        }

        .sakura-map-entry {
          position: absolute;
          left: 50%;
          bottom: 3px;
          transform: translateX(-50%);
          color: #e8c9d8;
          font-size: 6px;
          font-weight: 900;
          letter-spacing: 1px;
          white-space: nowrap;
        }

        .sakura-map-compass {
          position: absolute;
          right: 7px;
          top: 7px;
          color: #f6dce7;
          font-size: 8px;
          font-weight: 900;
        }

        .sakura-map-destinations {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 5px;
          margin-top: 9px;
        }

        .sakura-map-destinations button {
          min-height: 29px;
          padding: 5px 4px;
          border: 1px solid rgba(255,190,211,.2);
          border-radius: 6px;
          background: rgba(73,48,68,.75);
          color: #ffeaf2;
          font-size: 8px;
          font-weight: 900;
          letter-spacing: .5px;
          cursor: pointer;
          touch-action: manipulation;
          transition: .18s;
        }

        .sakura-map-destinations button:hover,
        .sakura-map-destinations button:active {
          background: #a65e7e;
          border-color: #ffabc9;
        }

        .sakura-map-footer {
          margin: 9px 0 0;
          color: #c9aaba;
          font-size: 7px;
          font-weight: 800;
          letter-spacing: 1px;
          line-height: 1.6;
          text-align: center;
        }

        @media (max-width: 900px) {
          .sakura-map-widget {
            top: max(9px, env(safe-area-inset-top));
            left: 9px;
            width: min(190px, 47vw);
            padding: 8px;
            border-radius: 12px;
            max-height: 58dvh;
            overflow-y: auto;
          }

          .sakura-map-header {
            margin-bottom: 7px;
          }

          .sakura-map-heading small {
            font-size: 6px;
          }

          .sakura-map-heading strong {
            font-size: 12px;
          }

          .sakura-map-canvas {
            height: 112px;
          }

          .sakura-map-marker .sakura-map-label {
            font-size: 5px;
            padding: 2px 3px;
          }

          .sakura-map-marker .sakura-map-dot {
            width: 8px;
            height: 8px;
          }

          .sakura-map-marker.main .sakura-map-dot {
            width: 11px;
            height: 11px;
          }

          .sakura-map-destinations {
            gap: 4px;
            margin-top: 7px;
          }

          .sakura-map-destinations button {
            min-height: 31px;
            font-size: 7px;
          }

          .sakura-map-footer {
            font-size: 6px;
            margin-top: 6px;
          }
        }

        @media (max-width: 900px) and (orientation: landscape) {
          .sakura-map-widget {
            width: 185px;
            max-height: 72dvh;
            padding: 7px;
          }

          .sakura-map-canvas {
            height: 90px;
          }

          .sakura-map-destinations button {
            min-height: 25px;
          }
        }
      `}</style>

      <div className="sakura-map-header">
        <div className="sakura-map-heading">
          <small>WORLD GUIDE · 桜の町</small>
          <strong>SAKURA ISLAND</strong>
        </div>

        <button
          className="sakura-map-toggle"
          onClick={() => setCollapsed(value => !value)}
          aria-label={collapsed ? "Expand map" : "Collapse map"}
        >
          {collapsed ? "+" : "−"}
        </button>
      </div>

      {!collapsed && (
        <>
          <div className="sakura-map-canvas">
            <div className="sakura-map-water" />

            <div className="sakura-map-road vertical" />
            <div className="sakura-map-road horizontal" />

            <div className="sakura-map-bridge" />

            <div className="sakura-map-compass">
              N ↑
            </div>

            {LOCATIONS.map(location => (
              <button
                key={location.id}
                className={`sakura-map-marker ${
                  location.id === "projects" ||
                  location.id === "contact"
                    ? "main"
                    : ""
                }`}
                style={{
                  left: `${location.x}%`,
                  top: `${location.y}%`
                }}
                onClick={() => navigate(location.id)}
                title={`Travel to ${location.label}`}
                aria-label={`Travel to ${location.label}`}
              >
                <span className="sakura-map-dot" />
                <span className="sakura-map-label">
                  {location.label}
                </span>
              </button>
            ))}

            {/* CURRENT PLAYER POSITION */}

            <div
              className="sakura-player-marker"
              style={{
                left: `${playerX}%`,
                top: `${playerY}%`
              }}
              title="Your current position"
            />

            <div className="sakura-map-entry">
              TORII · ENTRANCE
            </div>
          </div>

          {/* DIRECT DESTINATION BUTTONS */}

          <div className="sakura-map-destinations">
            {LOCATIONS.map(location => (
              <button
                key={location.id}
                onClick={() => navigate(location.id)}
              >
                {location.label} ↗
              </button>
            ))}
          </div>

          <p className="sakura-map-footer">
            TAP A DESTINATION TO TRAVEL THERE
          </p>
        </>
      )}
    </section>
  );
}
