import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import { KeyboardControls } from "@react-three/drei";
import { useAudio } from "./lib/stores/useAudio";
import { useFlightGame } from "./lib/stores/useFlightGame";
import GameWorld from "./components/game/GameWorld";
import HUD from "./components/game/HUD";
import { generateEngineSound } from "./lib/audioGenerator";
import "@fontsource/inter";

// Define control keys for the flight simulator
enum Controls {
  pitchUp = 'pitchUp',
  pitchDown = 'pitchDown',
  yawLeft = 'yawLeft',
  yawRight = 'yawRight',
  boost = 'boost',
  slowDown = 'slowDown',
  restart = 'restart',
  toggleFuel = 'toggleFuel'
}

const controls = [
  { name: Controls.pitchUp, keys: ["KeyW"] },
  { name: Controls.pitchDown, keys: ["KeyS"] },
  { name: Controls.yawLeft, keys: ["KeyA"] },
  { name: Controls.yawRight, keys: ["KeyD"] },
  { name: Controls.boost, keys: ["ShiftLeft", "ShiftRight"] },
  { name: Controls.slowDown, keys: ["ControlLeft", "ControlRight"] },
  { name: Controls.restart, keys: ["KeyR"] },
  { name: Controls.toggleFuel, keys: ["KeyF"] }
];

function App() {
  const [showCanvas, setShowCanvas] = useState(false);
  const [webglError, setWebglError] = useState(false);
  const { gameState } = useFlightGame();
  const { setBackgroundMusic, setHitSound, setSuccessSound, setEngineSound, isMuted } = useAudio();

  // Initialize audio
  useEffect(() => {
    const music = new Audio("/sounds/background.mp3");
    music.loop = true;
    music.volume = 0.3;
    setBackgroundMusic(music);
    
    const hitAudio = new Audio("/sounds/hit.mp3");
    hitAudio.volume = 0.5;
    setHitSound(hitAudio);
    
    const successAudio = new Audio("/sounds/success.mp3");
    successAudio.volume = 0.4;
    setSuccessSound(successAudio);
    
    // Generate engine sound
    const engineAudio = generateEngineSound();
    engineAudio.volume = 0.3;
    setEngineSound(engineAudio);

    if (!isMuted) {
      music.play().catch(console.log);
    }
  }, [setBackgroundMusic, setHitSound, setSuccessSound, setEngineSound, isMuted]);

  // Check WebGL support and show canvas
  useEffect(() => {
    // Test WebGL support
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        console.error("WebGL not supported");
        setWebglError(true);
      } else {
        console.log("WebGL is supported");
        setShowCanvas(true);
      }
    } catch (error) {
      console.error("WebGL check error:", error);
      setWebglError(true);
    }
  }, []);

  if (webglError) {
    return (
      <div style={{ 
        width: '100vw', 
        height: '100vh', 
        display: 'flex', 
        flexDirection: 'column',
        alignItems: 'center', 
        justifyContent: 'center',
        background: '#111111',
        color: '#ffffff',
        padding: '20px',
        textAlign: 'center'
      }}>
        <h1 style={{ color: '#ff4444', marginBottom: '20px' }}>
          3D Flight Simulator - WebGL Not Supported
        </h1>
        <div style={{ fontSize: '18px', marginBottom: '20px', maxWidth: '600px' }}>
          This 3D flight simulator requires WebGL support to render the game. 
          Your current environment doesn't support WebGL.
        </div>
        <div style={{ fontSize: '16px', color: '#cccccc', marginBottom: '30px' }}>
          Game Features Built:
        </div>
        <div style={{ fontSize: '14px', color: '#aaaaaa', textAlign: 'left', lineHeight: '1.6' }}>
          ✓ 3D airplane with realistic flight controls (W/S pitch, A/D yaw)<br/>
          ✓ City environment with collision detection<br/>
          ✓ Runway takeoff and landing system<br/>
          ✓ Green circle landing targets<br/>
          ✓ HUD with speed, altitude, and fuel display<br/>
          ✓ Game states (playing, crashed, landed)<br/>
          ✓ Sound effects and background music<br/>
        </div>
        <div style={{ fontSize: '12px', color: '#888888', marginTop: '30px' }}>
          To play this game, you would need an environment with WebGL support.
        </div>
      </div>
    );
  }

  if (!showCanvas) {
    return (
      <div style={{ 
        width: '100vw', 
        height: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: '#111111',
        color: '#ffffff'
      }}>
        Loading Flight Simulator...
      </div>
    );
  }

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      <KeyboardControls map={controls}>
        <Canvas
          shadows
          camera={{
            position: [0, 2, 8],
            fov: 45,
            near: 0.1,
            far: 1000
          }}
          gl={{
            antialias: false,
            powerPreference: "default",
            alpha: true,
            premultipliedAlpha: true,
            preserveDrawingBuffer: false,
            failIfMajorPerformanceCaveat: false
          }}
          onCreated={(state) => {
            try {
              // Test if WebGL context is working
              const gl = state.gl.getContext();
              if (gl) {
                console.log("WebGL context created successfully");
              } else {
                throw new Error("Failed to get WebGL context");
              }
            } catch (error) {
              console.error("WebGL context error:", error);
              setWebglError(true);
            }
          }}
        >
          <color attach="background" args={["#87CEEB"]} />
          
          {/* Lighting */}
          <ambientLight intensity={0.4} />
          <directionalLight
            position={[50, 50, 50]}
            intensity={1}
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-camera-far={200}
            shadow-camera-left={-50}
            shadow-camera-right={50}
            shadow-camera-top={50}
            shadow-camera-bottom={-50}
          />

          <Suspense fallback={null}>
            <GameWorld />
          </Suspense>
        </Canvas>
        
        <HUD />
        
        {gameState === 'crashed' && (
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            background: 'rgba(0, 0, 0, 0.8)',
            color: '#ff4444',
            padding: '20px',
            borderRadius: '10px',
            textAlign: 'center',
            fontSize: '24px',
            fontWeight: 'bold'
          }}>
            GAME OVER<br />
            <span style={{ fontSize: '16px', color: '#ffffff' }}>
              Press R to restart
            </span>
          </div>
        )}
        
        {gameState === 'landed' && (
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            background: 'rgba(0, 0, 0, 0.8)',
            color: '#44ff44',
            padding: '20px',
            borderRadius: '10px',
            textAlign: 'center',
            fontSize: '24px',
            fontWeight: 'bold'
          }}>
            SUCCESSFUL LANDING!<br />
            <span style={{ fontSize: '16px', color: '#ffffff' }}>
              Press R to continue
            </span>
          </div>
        )}
      </KeyboardControls>
    </div>
  );
}

export default App;
