import { Suspense, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { Scene } from "./components/Scene";
import { isMobile } from "./utils/device";
import { requestTilt, tiltSupported } from "./utils/tilt";

const MAX_DPR = Math.min(window.devicePixelRatio, isMobile ? 1.75 : 1.5);

export function App() {
  const [dpr, setDpr] = useState(MAX_DPR);
  const [tilt, setTilt] = useState(false);
  const [denied, setDenied] = useState(false);

  const toggleTilt = async () => {
    if (tilt) {
      setTilt(false);
      return;
    }
    const ok = await requestTilt();
    setTilt(ok);
    setDenied(!ok);
  };

  return (
    <>
      <Canvas
        // three r187 removed soft shadows; plain PCF is the closest match
        shadows={isMobile ? false : "percentage"}
        gl={{
          // Desktop is smoothed by the SMAA pass; phones use built-in MSAA
          antialias: isMobile,
          powerPreference: "high-performance",
          alpha: true,
        }}
        dpr={dpr}
      >
        {/* Drop resolution if the device can't keep up; raise it if it can */}
        <PerformanceMonitor
          flipflops={3}
          onDecline={() => setDpr(1)}
          onIncline={() => setDpr(MAX_DPR)}
          onFallback={() => setDpr(1)}
        />
        <Suspense fallback={null}>
          <Scene tilt={tilt} />
        </Suspense>
      </Canvas>

      <p className="hint">
        {isMobile ? "Drag to push · Tap to burst" : "Move to push · Click to burst"}
      </p>

      {isMobile && tiltSupported && (
        <button
          type="button"
          className="tilt"
          aria-pressed={tilt}
          onClick={toggleTilt}
        >
          {denied ? "Motion access blocked" : tilt ? "Tilt on" : "Tilt to roll"}
        </button>
      )}
    </>
  );
}
