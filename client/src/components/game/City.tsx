import { useEffect, useMemo } from "react";
import { generateCityLayout, CITY_LAYOUTS } from "../../lib/gameUtils";
import { useFlightGame } from "../../lib/stores/useFlightGame";
import * as THREE from "three";

interface CityProps {
  onBuildingsGenerated: (positions: THREE.Vector3[], sizes: THREE.Vector3[]) => void;
}

const City = ({ onBuildingsGenerated }: CityProps) => {
  const { currentCityLayout } = useFlightGame();
  
  // Pre-calculate building data based on current layout
  const buildingData = useMemo(() => {
    const runwaySize = new THREE.Vector3(20, 0, 4);
    const config = CITY_LAYOUTS[currentCityLayout];
    const positions = generateCityLayout(config, runwaySize);
    
    const sizes = positions.map(() => {
      const sizeRange = config.maxSize - config.minSize;
      const heightRange = config.maxHeight - config.minHeight;
      
      return new THREE.Vector3(
        config.minSize + Math.random() * sizeRange,  // width
        config.minHeight + Math.random() * heightRange, // height  
        config.minSize + Math.random() * sizeRange   // depth
      );
    });
    
    const colors = positions.map(() => {
      // Different color schemes for different layouts
      let hue = 0;
      let saturation = 0.3;
      let lightness = 0.5 + Math.random() * 0.3;
      
      switch (currentCityLayout) {
        case 'downtown':
          hue = 0.6 + Math.random() * 0.1; // Blues and grays
          saturation = 0.2;
          break;
        case 'suburbs':
          hue = 0.1 + Math.random() * 0.2; // Warmer colors
          saturation = 0.4;
          break;
        case 'grid':
          hue = 0.0 + Math.random() * 0.05; // Reds and oranges
          saturation = 0.3;
          break;
        case 'clustered':
          hue = 0.3 + Math.random() * 0.2; // Greens
          saturation = 0.4;
          break;
        default:
          hue = Math.random() * 0.1; // Original scattered colors
      }
      
      return new THREE.Color().setHSL(hue, saturation, lightness);
    });
    
    return { positions, sizes, colors };
  }, [currentCityLayout]);
  
  // Notify parent of building data for collision detection
  useEffect(() => {
    onBuildingsGenerated(buildingData.positions, buildingData.sizes);
  }, [buildingData.positions, buildingData.sizes, onBuildingsGenerated]);
  
  return (
    <>
      {buildingData.positions.map((position, index) => {
        const size = buildingData.sizes[index];
        const color = buildingData.colors[index];
        
        return (
          <mesh
            key={index}
            position={[position.x, size.y / 2, position.z]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[size.x, size.y, size.z]} />
            <meshLambertMaterial color={color} />
          </mesh>
        );
      })}
    </>
  );
};

export default City;
