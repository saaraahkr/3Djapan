
import { useCallback, useEffect, useRef, useState } from "react";

const MOVEMENT_KEYS = ["w", "a", "s", "d"];

export default function DirectionPad({
  keysRef,
  canInteract = false,
  onInteract,
  disabled = false
}) {
  const [knob, setKnob] = useState({
    x: 0,
    y: 0
  });

  const pointerId = useRef(null);

  const clearJoystick = useCallback(() => {
    MOVEMENT_KEYS.forEach(key => {
      keysRef?.current?.delete(key);
    });

    pointerId.current = null;

    setKnob({ x: 0, y: 0 });
  }, [keysRef]);

  useEffect(() => {
    if (disabled) clearJoystick();

    return () => {
      clearJoystick();
    };
  }, [disabled, clearJoystick]);

  const updateDirection = event => {
    if (disabled || !keysRef?.current) return;

    const rect = event.currentTarget.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    let dx = event.clientX - centerX;
    let dy = event.clientY - centerY;

    const maxRadius = rect.width * 0.34;
    const distance = Math.hypot(dx, dy);

    if (distance > maxRadius) {
      const scale = maxRadius / distance;
      dx *= scale;
      dy *= scale;
    }

    setKnob({ x: dx, y: dy });

    // Remove previous joystick directions.
    MOVEMENT_KEYS.forEach(key => {
      keysRef.current.delete(key);
    });

    const deadZone = maxRadius * 0.22;

    if (dy < -deadZone) {
      keysRef.current.add("w");
    }

    if (dy > deadZone) {
      keysRef.current.add("s");
    }

    if (dx < -deadZone) {
      keysRef.current.add("a");
    }

    if (dx > deadZone) {
      keysRef.current.add("d");
    }
  };

  const handlePointerDown = event => {
    if (disabled) return;

    event.preventDefault();

    pointerId.current = event.pointerId;

    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture is optional.
    }

    updateDirection(event);
  };

  const handlePointerMove = event => {
    if (pointerId.current !== event.pointerId) return;

    event.preventDefault();
    updateDirection(event);
  };

  const handlePointerUp = event => {
    if (pointerId.current !== event.pointerId) return;

    clearJoystick();
  };

  if (disabled) return null;

  return (
    <div className="mobile-controls">
      <style>{`
        .mobile-controls {
          position: fixed;
          inset: 0;
          z-index: 26;
          pointer-events: none;
          font-family: Inter, Arial, sans-serif;
          user-select: none;
          -webkit-user-select: none;
        }

        .mobile-joystick {
          position: absolute;
          left: 20px;
          bottom: calc(22px + env(safe-area-inset-bottom));
          width: 124px;
          height: 124px;
          pointer-events: auto;
          touch-action: none;
        }

        .joystick-base {
          position: absolute;
          inset: 0;
          border: 2px solid rgba(255, 220, 234, .42);
          border-radius: 50%;
          background:
            radial-gradient(circle, rgba(255,255,255,.13), rgba(30,18,37,.66));
          box-shadow:
            0 8px 28px rgba(0,0,0,.4),
            inset 0 0 22px rgba(255,190,215,.12);
          backdrop-filter: blur(9px);
          touch-action: none;
        }

        .joystick-base::before {
          content: "";
          position: absolute;
          inset: 17px;
          border: 1px dashed rgba(255, 225, 238, .3);
          border-radius: 50%;
        }

        .joystick-knob {
          position: absolute;
          left: 50%;
          top: 50%;
          width: 49px;
          height: 49px;
          border: 2px solid rgba(255,255,255,.8);
          border-radius: 50%;
          background: linear-gradient(145deg, #f7bfd3, #b96e91);
          box-shadow:
            0 4px 16px rgba(0,0,0,.35),
            0 0 15px rgba(255,165,205,.4);
          pointer-events: none;
          transition: background .15s;
        }

        .joystick-label {
          position: absolute;
          left: 50%;
          bottom: -19px;
          transform: translateX(-50%);
          color: #fff0f5;
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 1.5px;
          white-space: nowrap;
          text-shadow: 0 2px 6px #000;
        }

        .mobile-action-button {
          position: absolute;
          right: 22px;
          bottom: calc(42px + env(safe-area-inset-bottom));
          min-width: 82px;
          min-height: 82px;
          border: 2px solid rgba(255,235,242,.8);
          border-radius: 50%;
          background: linear-gradient(145deg, #e99bb8, #9e5477);
          color: white;
          box-shadow:
            0 8px 25px rgba(0,0,0,.38),
            0 0 20px rgba(255,160,195,.25);
          font-size: 13px;
          font-weight: 900;
          letter-spacing: 1px;
          pointer-events: auto;
          cursor: pointer;
          touch-action: manipulation;
          transition: transform .15s, opacity .15s;
        }

        .mobile-action-button:active:not(:disabled) {
          transform: scale(.92);
        }

        .mobile-action-button:disabled {
          opacity: .48;
          cursor: default;
        }

        .mobile-action-button span {
          display: block;
          margin-top: 3px;
          font-size: 19px;
        }

        @media (min-width: 901px) and (pointer: fine) {
          .mobile-controls {
            display: none;
          }
        }

        @media (max-width: 900px) and (orientation: landscape) {
          .mobile-joystick {
            width: 104px;
            height: 104px;
            left: 16px;
            bottom: calc(12px + env(safe-area-inset-bottom));
          }

          .joystick-knob {
            width: 42px;
            height: 42px;
          }

          .mobile-action-button {
            min-width: 68px;
            min-height: 68px;
            right: 18px;
            bottom: calc(20px + env(safe-area-inset-bottom));
          }
        }

        @media (max-width: 420px) and (orientation: portrait) {
          .mobile-joystick {
            width: 112px;
            height: 112px;
            left: 14px;
          }

          .mobile-action-button {
            right: 16px;
            min-width: 74px;
            min-height: 74px;
          }
        }
      `}</style>

      {/* VIRTUAL JOYSTICK */}

      <div className="mobile-joystick">
        <div
          className="joystick-base"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onLostPointerCapture={clearJoystick}
          role="application"
          aria-label="Move character with virtual joystick"
        >
          <div
            className="joystick-knob"
            style={{
              left: `calc(50% + ${knob.x}px)`,
              top: `calc(50% + ${knob.y}px)`,
              transform: "translate(-50%, -50%)"
            }}
          />
        </div>

        <span className="joystick-label">
          MOVE
        </span>
      </div>

      {/* INTERACTION BUTTON */}

      <button
        className="mobile-action-button"
        onClick={onInteract}
        disabled={!canInteract}
        aria-label="Open nearby destination"
      >
        OPEN
        <span>↗</span>
      </button>
    </div>
  );
}
