import * as THREE from "three";

export interface BoundingBox {
  min: THREE.Vector3;
  max: THREE.Vector3;
}

// Simple AABB collision detection
export function checkCollision(pos1: THREE.Vector3, size1: THREE.Vector3, pos2: THREE.Vector3, size2: THREE.Vector3): boolean {
  const box1: BoundingBox = {
    min: new THREE.Vector3(pos1.x - size1.x/2, pos1.y - size1.y/2, pos1.z - size1.z/2),
    max: new THREE.Vector3(pos1.x + size1.x/2, pos1.y + size1.y/2, pos1.z + size1.z/2)
  };
  
  const box2: BoundingBox = {
    min: new THREE.Vector3(pos2.x - size2.x/2, pos2.y - size2.y/2, pos2.z - size2.z/2),
    max: new THREE.Vector3(pos2.x + size2.x/2, pos2.y + size2.y/2, pos2.z + size2.z/2)
  };
  
  return (box1.min.x <= box2.max.x && box1.max.x >= box2.min.x) &&
         (box1.min.y <= box2.max.y && box1.max.y >= box2.min.y) &&
         (box1.min.z <= box2.max.z && box1.max.z >= box2.min.z);
}

// Check if airplane is within landing circle
export function checkLanding(airplanePos: THREE.Vector3, targetPos: THREE.Vector3, radius: number = 5): boolean {
  const distance = new THREE.Vector2(airplanePos.x - targetPos.x, airplanePos.z - targetPos.z).length();
  return distance <= radius && airplanePos.y <= 2; // Must be close to ground
}

// City layout types
export type CityLayoutType = 'scattered' | 'grid' | 'clustered' | 'downtown' | 'suburbs';

export interface CityConfig {
  layoutType: CityLayoutType;
  buildingCount: number;
  density: number;
  minHeight: number;
  maxHeight: number;
  minSize: number;
  maxSize: number;
}

// Predefined city configurations
export const CITY_LAYOUTS: Record<CityLayoutType, CityConfig> = {
  scattered: {
    layoutType: 'scattered',
    buildingCount: 25,
    density: 0.3,
    minHeight: 8,
    maxHeight: 20,
    minSize: 4,
    maxSize: 8
  },
  grid: {
    layoutType: 'grid',
    buildingCount: 40,
    density: 0.6,
    minHeight: 15,
    maxHeight: 35,
    minSize: 6,
    maxSize: 12
  },
  clustered: {
    layoutType: 'clustered',
    buildingCount: 35,
    density: 0.5,
    minHeight: 10,
    maxHeight: 30,
    minSize: 5,
    maxSize: 10
  },
  downtown: {
    layoutType: 'downtown',
    buildingCount: 50,
    density: 0.8,
    minHeight: 20,
    maxHeight: 60,
    minSize: 8,
    maxSize: 15
  },
  suburbs: {
    layoutType: 'suburbs',
    buildingCount: 20,
    density: 0.2,
    minHeight: 5,
    maxHeight: 12,
    minSize: 3,
    maxSize: 6
  }
};

// Generate building positions with specific layout pattern
export function generateCityLayout(config: CityConfig, runwaySize: THREE.Vector3): THREE.Vector3[] {
  const positions: THREE.Vector3[] = [];
  const runwayArea = {
    minX: -runwaySize.x,
    maxX: runwaySize.x,
    minZ: -runwaySize.z,
    maxZ: runwaySize.z
  };
  
  switch (config.layoutType) {
    case 'grid':
      return generateGridLayout(config, runwayArea);
    case 'clustered':
      return generateClusteredLayout(config, runwayArea);
    case 'downtown':
      return generateDowntownLayout(config, runwayArea);
    case 'suburbs':
      return generateSuburbsLayout(config, runwayArea);
    default:
      return generateScatteredLayout(config, runwayArea);
  }
}

// Grid-based city layout
function generateGridLayout(config: CityConfig, runwayArea: any): THREE.Vector3[] {
  const positions: THREE.Vector3[] = [];
  const gridSize = 20; // Distance between grid points
  const cityRadius = 120;
  
  for (let x = -cityRadius; x <= cityRadius; x += gridSize) {
    for (let z = -cityRadius; z <= cityRadius; z += gridSize) {
      // Skip runway area
      if (x > runwayArea.minX && x < runwayArea.maxX && 
          z > runwayArea.minZ && z < runwayArea.maxZ) {
        continue;
      }
      
      // Add some randomness to grid positioning
      const jitterX = (Math.random() - 0.5) * 5;
      const jitterZ = (Math.random() - 0.5) * 5;
      
      // Skip some positions based on density
      if (Math.random() > config.density) continue;
      
      positions.push(new THREE.Vector3(x + jitterX, 0, z + jitterZ));
      
      if (positions.length >= config.buildingCount) break;
    }
    if (positions.length >= config.buildingCount) break;
  }
  
  return positions;
}

// Clustered city layout with multiple districts
function generateClusteredLayout(config: CityConfig, runwayArea: any): THREE.Vector3[] {
  const positions: THREE.Vector3[] = [];
  const clusterCenters = [
    new THREE.Vector3(-60, 0, -60),
    new THREE.Vector3(60, 0, -60),
    new THREE.Vector3(-60, 0, 60),
    new THREE.Vector3(60, 0, 60)
  ];
  
  const buildingsPerCluster = Math.floor(config.buildingCount / clusterCenters.length);
  
  clusterCenters.forEach(center => {
    for (let i = 0; i < buildingsPerCluster; i++) {
      let position: THREE.Vector3;
      let attempts = 0;
      
      do {
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * 40; // Cluster radius
        position = new THREE.Vector3(
          center.x + Math.cos(angle) * distance,
          0,
          center.z + Math.sin(angle) * distance
        );
        attempts++;
      } while (
        attempts < 20 && 
        (position.x > runwayArea.minX && position.x < runwayArea.maxX && 
         position.z > runwayArea.minZ && position.z < runwayArea.maxZ)
      );
      
      positions.push(position);
    }
  });
  
  return positions;
}

// Downtown layout with tall buildings in center
function generateDowntownLayout(config: CityConfig, runwayArea: any): THREE.Vector3[] {
  const positions: THREE.Vector3[] = [];
  const centerRadius = 50;
  
  for (let i = 0; i < config.buildingCount; i++) {
    let position: THREE.Vector3;
    let attempts = 0;
    
    do {
      // Bias towards center for downtown feel
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.pow(Math.random(), 0.3) * 100; // Bias towards center
      
      position = new THREE.Vector3(
        Math.cos(angle) * distance,
        0,
        Math.sin(angle) * distance
      );
      attempts++;
    } while (
      attempts < 50 && 
      (position.x > runwayArea.minX && position.x < runwayArea.maxX && 
       position.z > runwayArea.minZ && position.z < runwayArea.maxZ)
    );
    
    positions.push(position);
  }
  
  return positions;
}

// Suburban layout with sparse, smaller buildings
function generateSuburbsLayout(config: CityConfig, runwayArea: any): THREE.Vector3[] {
  const positions: THREE.Vector3[] = [];
  
  for (let i = 0; i < config.buildingCount; i++) {
    let position: THREE.Vector3;
    let attempts = 0;
    
    do {
      // Spread out more, avoid center
      const angle = Math.random() * Math.PI * 2;
      const distance = 60 + Math.random() * 80; // Stay away from center
      
      position = new THREE.Vector3(
        Math.cos(angle) * distance,
        0,
        Math.sin(angle) * distance
      );
      attempts++;
    } while (
      attempts < 50 && 
      (position.x > runwayArea.minX && position.x < runwayArea.maxX && 
       position.z > runwayArea.minZ && position.z < runwayArea.maxZ)
    );
    
    positions.push(position);
  }
  
  return positions;
}

// Scattered layout (original implementation)
function generateScatteredLayout(config: CityConfig, runwayArea: any): THREE.Vector3[] {
  const positions: THREE.Vector3[] = [];
  
  for (let i = 0; i < config.buildingCount; i++) {
    let position: THREE.Vector3;
    let attempts = 0;
    
    do {
      position = new THREE.Vector3(
        (Math.random() - 0.5) * 200, // X: -100 to 100
        0,
        (Math.random() - 0.5) * 200  // Z: -100 to 100
      );
      attempts++;
    } while (
      attempts < 50 && 
      (position.x > runwayArea.minX && position.x < runwayArea.maxX && 
       position.z > runwayArea.minZ && position.z < runwayArea.maxZ)
    );
    
    positions.push(position);
  }
  
  return positions;
}

// Legacy function for backward compatibility
export function generateBuildingPositions(count: number, runwaySize: THREE.Vector3): THREE.Vector3[] {
  const config = CITY_LAYOUTS.scattered;
  return generateCityLayout({...config, buildingCount: count}, runwaySize);
}
