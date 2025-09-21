import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useFlightGame } from "../../lib/stores/useFlightGame";
import * as THREE from "three";

const LandingTarget = () => {
  const { landingTarget } = useFlightGame();
  const targetRef = useRef<THREE.Mesh>(null);
  
  // Animate the landing target (pulsing effect)
  useFrame((state) => {
    if (targetRef.current) {
      const scale = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.1;
      targetRef.current.scale.setScalar(scale);
    }
  });
  
  return (
    <group position={[landingTarget.x, 0.1, landingTarget.z]}>
      {/* Landing circle */}
      <mesh ref={targetRef} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[6, 8, 32]} />
        <meshBasicMaterial color="#00ff00" transparent opacity={0.8} />
      </mesh>
      
      {/* Center marker */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <circleGeometry args={[2, 16]} />
        <meshBasicMaterial color="#00aa00" transparent opacity={0.9} />
      </mesh>
      
      {/* Vertical beacon */}
      <mesh position={[0, 5, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 10]} />
        <meshBasicMaterial color="#00ff00" transparent opacity={0.6} />
      </mesh>
    </group>
  );
};

export default LandingTarget;
