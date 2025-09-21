import { useRef, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useFlightGame } from "../../lib/stores/useFlightGame";
import * as THREE from "three";

const Camera = () => {
  const { camera } = useThree();
  const { airplane } = useFlightGame();
  const cameraTarget = useRef(new THREE.Vector3());
  const cameraPosition = useRef(new THREE.Vector3());
  
  useFrame(() => {
    const airplanePos = airplane.position;
    const airplaneRot = airplane.rotation;
    
    // Calculate camera position behind the airplane
    const distance = 15;
    const height = 6;
    
    // Get the backward direction from the airplane
    const backward = new THREE.Vector3(0, 0, 1); // Backward in local space
    backward.applyEuler(airplaneRot);
    
    // Position camera behind and above the airplane
    const targetCameraPos = airplanePos.clone()
      .add(backward.multiplyScalar(distance))
      .add(new THREE.Vector3(0, height, 0));
    
    // Smooth camera movement
    cameraPosition.current.lerp(targetCameraPos, 0.1);
    cameraTarget.current.lerp(airplanePos, 0.1);
    
    // Apply to camera
    camera.position.copy(cameraPosition.current);
    camera.lookAt(cameraTarget.current);
  });
  
  return null;
};

export default Camera;
