import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useFlightGame } from "../../lib/stores/useFlightGame";
import * as THREE from "three";

const Airplane = () => {
  const { airplane } = useFlightGame();
  const airplaneRef = useRef<THREE.Group>(null);
  
  // Update airplane visual position and rotation
  useFrame(() => {
    if (airplaneRef.current) {
      airplaneRef.current.position.copy(airplane.position);
      airplaneRef.current.rotation.copy(airplane.rotation);
    }
  });
  
  return (
    <group ref={airplaneRef} castShadow>
      {/* Fuselage */}
      <mesh position={[0, 0, 0]} castShadow>
        <boxGeometry args={[0.5, 0.5, 4]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>
      
      {/* Wings */}
      <mesh position={[0, 0, 0]} castShadow>
        <boxGeometry args={[6, 0.2, 1]} />
        <meshLambertMaterial color="#cccccc" />
      </mesh>
      
      {/* Tail */}
      <mesh position={[0, 0.5, 1.5]} castShadow>
        <boxGeometry args={[0.2, 1, 0.8]} />
        <meshLambertMaterial color="#cccccc" />
      </mesh>
      
      {/* Tail horizontal */}
      <mesh position={[0, 0.3, 1.8]} castShadow>
        <boxGeometry args={[2, 0.2, 0.5]} />
        <meshLambertMaterial color="#cccccc" />
      </mesh>
      
      {/* Nose cone */}
      <mesh position={[0, 0, -2.2]} castShadow>
        <coneGeometry args={[0.3, 0.8, 8]} />
        <meshLambertMaterial color="#ff4444" />
      </mesh>
      
      {/* Propeller */}
      <mesh position={[0, 0, -2.6]} castShadow>
        <boxGeometry args={[0.05, 2, 0.05]} />
        <meshLambertMaterial color="#333333" />
      </mesh>
    </group>
  );
};

export default Airplane;
