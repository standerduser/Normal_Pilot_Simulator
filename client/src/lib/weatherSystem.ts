import * as THREE from "three";

export type WeatherType = 'clear' | 'windy' | 'foggy' | 'stormy';

export interface WeatherConfig {
  type: WeatherType;
  windStrength: number;
  windDirection: THREE.Vector3;
  fogDensity: number;
  fogColor: string;
  visibility: number;
  turbulence: number;
}

export const WEATHER_PRESETS: Record<WeatherType, WeatherConfig> = {
  clear: {
    type: 'clear',
    windStrength: 0,
    windDirection: new THREE.Vector3(0, 0, 0),
    fogDensity: 0,
    fogColor: '#87CEEB',
    visibility: 1000,
    turbulence: 0
  },
  windy: {
    type: 'windy',
    windStrength: 8,
    windDirection: new THREE.Vector3(1, 0, 0.5).normalize(),
    fogDensity: 0.001,
    fogColor: '#87CEEB',
    visibility: 800,
    turbulence: 0.3
  },
  foggy: {
    type: 'foggy',
    windStrength: 2,
    windDirection: new THREE.Vector3(0.2, 0, 1).normalize(),
    fogDensity: 0.008,
    fogColor: '#bbbbbb',
    visibility: 200,
    turbulence: 0.1
  },
  stormy: {
    type: 'stormy',
    windStrength: 15,
    windDirection: new THREE.Vector3(-0.8, 0, 1).normalize(),
    fogDensity: 0.005,
    fogColor: '#666666',
    visibility: 150,
    turbulence: 0.8
  }
};

export class WeatherSystem {
  private windTimer: number = 0;
  private baseWindDirection: THREE.Vector3;
  
  constructor(private config: WeatherConfig) {
    this.baseWindDirection = config.windDirection.clone();
  }
  
  updateConfig(config: WeatherConfig) {
    this.config = config;
    this.baseWindDirection = config.windDirection.clone();
  }
  
  // Calculate wind force affecting the airplane
  calculateWindForce(deltaTime: number): THREE.Vector3 {
    this.windTimer += deltaTime;
    
    // Create variable wind with gusts
    const gustFactor = 1 + Math.sin(this.windTimer * 2) * 0.3 + Math.sin(this.windTimer * 0.7) * 0.2;
    const turbulenceFactor = 1 + (Math.random() - 0.5) * this.config.turbulence;
    
    const windForce = this.baseWindDirection.clone()
      .multiplyScalar(this.config.windStrength * gustFactor * turbulenceFactor);
    
    return windForce;
  }
  
  // Get fog parameters for rendering
  getFogParameters() {
    return {
      density: this.config.fogDensity,
      color: this.config.fogColor,
      near: Math.max(1, this.config.visibility * 0.1),
      far: this.config.visibility
    };
  }
  
  // Get current weather description
  getWeatherDescription(): string {
    switch (this.config.type) {
      case 'clear':
        return 'Clear skies, perfect flying weather';
      case 'windy':
        return `Strong winds from the ${this.getWindDirection()}, turbulence expected`;
      case 'foggy':
        return 'Dense fog, reduced visibility';
      case 'stormy':
        return 'Stormy conditions, high winds and turbulence';
      default:
        return 'Weather conditions unknown';
    }
  }
  
  private getWindDirection(): string {
    const direction = this.baseWindDirection;
    if (Math.abs(direction.x) > Math.abs(direction.z)) {
      return direction.x > 0 ? 'east' : 'west';
    } else {
      return direction.z > 0 ? 'south' : 'north';
    }
  }
}