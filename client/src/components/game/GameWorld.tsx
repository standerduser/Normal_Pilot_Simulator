import { useRef, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import { useFlightGame } from "../../lib/stores/useFlightGame";
import { useAudio } from "../../lib/stores/useAudio";
import Airplane from "./Airplane";
import City from "./City";
import Camera from "./Camera";
import LandingTarget from "./LandingTarget";
import { checkCollision, checkLanding } from "../../lib/gameUtils";
import { WeatherSystem, WEATHER_PRESETS } from "../../lib/weatherSystem";
import * as THREE from "three";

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

const GameWorld = () => {
  const { 
    airplane, 
    gameState, 
    landingTarget,
    currentWeather,
    updateAirplane, 
    setGameState, 
    resetGame,
    generateNewTarget,
    toggleFuelDisplay
  } = useFlightGame();
  
  const { playHit, playSuccess, updateEngineSound, stopEngineSound } = useAudio();
  const [subscribe, getState] = useKeyboardControls<Controls>();
  const { camera, scene } = useThree();
  
  // Building positions for collision detection
  const buildingPositions = useRef<THREE.Vector3[]>([]);
  const buildingSizes = useRef<THREE.Vector3[]>([]);
  
  // Weather system
  const weatherSystem = useRef<WeatherSystem>(new WeatherSystem(WEATHER_PRESETS[currentWeather]));
  
  // Update weather system when weather changes
  useEffect(() => {
    weatherSystem.current.updateConfig(WEATHER_PRESETS[currentWeather]);
    
    // Update fog based on weather
    const fogParams = weatherSystem.current.getFogParameters();
    if (fogParams.density > 0) {
      scene.fog = new THREE.FogExp2(fogParams.color, fogParams.density);
    } else {
      scene.fog = null;
    }
  }, [currentWeather, scene]);
  
  // Handle keyboard controls
  useEffect(() => {
    const unsubscribeRestart = subscribe(
      (state) => state.restart,
      (pressed) => {
        if (pressed && (gameState === 'crashed' || gameState === 'landed')) {
          console.log("Restarting game...");
          resetGame();
        }
      }
    );
    
    const unsubscribeToggleFuel = subscribe(
      (state) => state.toggleFuel,
      (pressed) => {
        if (pressed) {
          console.log("Toggling fuel display...");
          toggleFuelDisplay();
        }
      }
    );
    
    return () => {
      unsubscribeRestart();
      unsubscribeToggleFuel();
    };
  }, [subscribe, gameState, resetGame, toggleFuelDisplay]);
  
  // Game loop
  useFrame((state, delta) => {
    if (gameState !== 'playing') return;
    
    const controls = getState();
    const airplaneRef = airplane;
    
    // Flight physics
    const pitchSpeed = 1.5;
    const yawSpeed = 1.0;
    const acceleration = 15;
    const deceleration = 5;
    const maxSpeed = 40;
    const minSpeed = 0;
    const gravity = 9.8;
    const lift = 0.3;
    
    // Current values
    let newSpeed = airplaneRef.speed;
    let newVelocity = airplaneRef.velocity.clone();
    let newRotation = airplaneRef.rotation.clone();
    let newPosition = airplaneRef.position.clone();
    
    // Speed control
    if (controls.boost) {
      newSpeed = Math.min(maxSpeed, newSpeed + acceleration * delta);
      console.log("Boosting, speed:", newSpeed);
    } else if (controls.slowDown) {
      newSpeed = Math.max(minSpeed, newSpeed - deceleration * delta);
      console.log("Slowing down, speed:", newSpeed);
    } else {
      // Natural deceleration
      newSpeed = Math.max(minSpeed, newSpeed - 2 * delta);
    }
    
    // Pitch control (elevator)
    if (controls.pitchUp) {
      newRotation.x += pitchSpeed * delta;
      console.log("Pitching up");
    }
    if (controls.pitchDown) {
      newRotation.x -= pitchSpeed * delta;
      console.log("Pitching down");
    }
    
    // Yaw control (rudder)
    if (controls.yawLeft) {
      newRotation.y += yawSpeed * delta;
      console.log("Turning left");
    }
    if (controls.yawRight) {
      newRotation.y -= yawSpeed * delta;
      console.log("Turning right");
    }
    
    // Limit pitch to reasonable values
    newRotation.x = Math.max(-Math.PI/3, Math.min(Math.PI/3, newRotation.x));
    
    // Calculate movement based on airplane orientation
    const direction = new THREE.Vector3(0, 0, -1); // Forward in local space
    direction.applyEuler(newRotation);
    
    // Apply speed to velocity in the direction the plane is facing
    newVelocity.copy(direction.multiplyScalar(newSpeed));
    
    // Apply weather effects (wind)
    const windForce = weatherSystem.current.calculateWindForce(delta);
    newVelocity.add(windForce.multiplyScalar(delta));
    
    // Apply gravity
    if (!airplaneRef.isOnGround || newSpeed < 10) {
      newVelocity.y -= gravity * delta;
    }
    
    // Generate lift based on speed and pitch
    if (newSpeed > 5) {
      const liftForce = Math.max(0, newSpeed * lift * Math.sin(newRotation.x));
      newVelocity.y += liftForce * delta;
    }
    
    // Update position
    newPosition.add(newVelocity.clone().multiplyScalar(delta));
    
    // Ground collision
    const isOnGround = newPosition.y <= 0;
    if (isOnGround) {
      newPosition.y = 0;
      if (newSpeed < 8) {
        newVelocity.y = 0;
      }
    }
    
    // Calculate altitude
    const altitude = Math.max(0, newPosition.y);
    
    // Fuel consumption
    const fuelConsumption = (newSpeed * 0.1 + (controls.boost ? 0.5 : 0)) * delta;
    const newFuel = Math.max(0, airplaneRef.fuel - fuelConsumption);
    
    // Update airplane state
    updateAirplane({
      position: newPosition,
      rotation: newRotation,
      velocity: newVelocity,
      speed: newSpeed,
      altitude: altitude,
      fuel: newFuel,
      isOnGround: isOnGround
    });
    
    // Update engine sound based on speed
    updateEngineSound(newSpeed, maxSpeed);
    
    // Check building collisions
    const airplaneSize = new THREE.Vector3(2, 1, 4);
    for (let i = 0; i < buildingPositions.current.length; i++) {
      if (checkCollision(
        newPosition,
        airplaneSize,
        buildingPositions.current[i],
        buildingSizes.current[i]
      )) {
        console.log("Collision with building!");
        stopEngineSound();
        playHit();
        setGameState('crashed');
        return;
      }
    }
    
    // Check landing target
    if (checkLanding(newPosition, landingTarget, 8)) {
      console.log("Successful landing!");
      stopEngineSound();
      playSuccess();
      setGameState('landed');
      generateNewTarget();
      return;
    }
    
    // Check fuel
    if (newFuel <= 0) {
      console.log("Out of fuel!");
      stopEngineSound();
      playHit();
      setGameState('crashed');
      return;
    }
  });
  
  // Pass building data to collision system
  const setBuildingData = (positions: THREE.Vector3[], sizes: THREE.Vector3[]) => {
    buildingPositions.current = positions;
    buildingSizes.current = sizes;
  };
  
  return (
    <>
      {/* Terrain */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} receiveShadow>
        <planeGeometry args={[300, 300]} />
        <meshLambertMaterial color="#4a7c59" />
      </mesh>
      
      {/* Runway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 8]} />
        <meshLambertMaterial color="#555555" />
      </mesh>
      
      <Airplane />
      <City onBuildingsGenerated={setBuildingData} />
      <LandingTarget />
      <Camera />
    </>
  );
};

export default GameWorld;
