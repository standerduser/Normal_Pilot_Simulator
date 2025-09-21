import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import * as THREE from "three";
import { CityLayoutType, CITY_LAYOUTS } from "../gameUtils";
import { WeatherType, WEATHER_PRESETS } from "../weatherSystem";

export type GameState = "playing" | "crashed" | "landed";

export interface AirplaneState {
  position: THREE.Vector3;
  rotation: THREE.Euler;
  velocity: THREE.Vector3;
  speed: number;
  altitude: number;
  fuel: number;
  isOnGround: boolean;
}

export interface FlightGameState {
  gameState: GameState;
  airplane: AirplaneState;
  landingTarget: THREE.Vector3;
  showFuel: boolean;
  currentCityLayout: CityLayoutType;
  currentWeather: WeatherType;
  
  // Actions
  updateAirplane: (airplane: Partial<AirplaneState>) => void;
  setGameState: (state: GameState) => void;
  setLandingTarget: (position: THREE.Vector3) => void;
  toggleFuelDisplay: () => void;
  resetGame: () => void;
  generateNewTarget: () => void;
  changeCityLayout: (layout: CityLayoutType) => void;
  changeWeather: (weather: WeatherType) => void;
}

const RUNWAY_POSITION = new THREE.Vector3(0, 0, 0);
const INITIAL_AIRPLANE_STATE: AirplaneState = {
  position: RUNWAY_POSITION.clone(),
  rotation: new THREE.Euler(0, 0, 0),
  velocity: new THREE.Vector3(0, 0, 0),
  speed: 0,
  altitude: 0,
  fuel: 100,
  isOnGround: true
};

// Generate random position for landing target
const generateRandomTarget = (): THREE.Vector3 => {
  const angle = Math.random() * Math.PI * 2;
  const distance = 50 + Math.random() * 100; // 50-150 units from center
  return new THREE.Vector3(
    Math.cos(angle) * distance,
    0,
    Math.sin(angle) * distance
  );
};

export const useFlightGame = create<FlightGameState>()(
  subscribeWithSelector((set, get) => ({
    gameState: "playing",
    airplane: { ...INITIAL_AIRPLANE_STATE },
    landingTarget: generateRandomTarget(),
    showFuel: true,
    currentCityLayout: 'scattered',
    currentWeather: 'clear',
    
    updateAirplane: (updates) => {
      set((state) => ({
        airplane: { ...state.airplane, ...updates }
      }));
    },
    
    setGameState: (gameState) => {
      set({ gameState });
    },
    
    setLandingTarget: (position) => {
      set({ landingTarget: position });
    },
    
    toggleFuelDisplay: () => {
      set((state) => ({ showFuel: !state.showFuel }));
    },
    
    generateNewTarget: () => {
      set({ landingTarget: generateRandomTarget() });
    },
    
    resetGame: () => {
      set({
        gameState: "playing",
        airplane: { ...INITIAL_AIRPLANE_STATE },
        landingTarget: generateRandomTarget()
      });
    },
    
    changeCityLayout: (layout: CityLayoutType) => {
      set({ currentCityLayout: layout });
    },
    
    changeWeather: (weather: WeatherType) => {
      set({ currentWeather: weather });
    }
  }))
);
