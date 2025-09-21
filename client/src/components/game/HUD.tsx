import { useFlightGame } from "../../lib/stores/useFlightGame";
import { CITY_LAYOUTS, CityLayoutType } from "../../lib/gameUtils";
import { WEATHER_PRESETS, WeatherType } from "../../lib/weatherSystem";

const HUD = () => {
  const { 
    airplane, 
    showFuel, 
    gameState, 
    currentCityLayout, 
    currentWeather,
    changeCityLayout,
    changeWeather 
  } = useFlightGame();
  
  if (gameState !== 'playing') return null;
  
  return (
    <div style={{
      position: 'absolute',
      top: '20px',
      left: '20px',
      color: '#ffffff',
      fontFamily: 'Inter, sans-serif',
      fontSize: '16px',
      background: 'rgba(0, 0, 0, 0.7)',
      padding: '15px',
      borderRadius: '8px',
      minWidth: '200px'
    }}>
      <div style={{ marginBottom: '8px' }}>
        <strong>Speed:</strong> {Math.round(airplane.speed)} km/h
      </div>
      
      <div style={{ marginBottom: '8px' }}>
        <strong>Altitude:</strong> {Math.round(airplane.altitude)} m
      </div>
      
      {showFuel && (
        <div style={{ marginBottom: '8px' }}>
          <strong>Fuel:</strong> {Math.round(airplane.fuel)}%
          <div style={{
            width: '100px',
            height: '8px',
            background: '#333',
            marginTop: '4px',
            borderRadius: '4px',
            overflow: 'hidden'
          }}>
            <div style={{
              width: `${airplane.fuel}%`,
              height: '100%',
              background: airplane.fuel > 20 ? '#00ff00' : '#ff4400',
              transition: 'width 0.3s ease'
            }} />
          </div>
        </div>
      )}
      
      <div style={{
        fontSize: '12px',
        color: '#cccccc',
        marginTop: '12px',
        borderTop: '1px solid #444',
        paddingTop: '8px'
      }}>
        <div>W/S: Pitch Up/Down</div>
        <div>A/D: Turn Left/Right</div>
        <div>Shift: Boost</div>
        <div>Ctrl: Slow Down</div>
        <div>F: Toggle Fuel Display</div>
      </div>
      
      {/* City Layout Selector */}
      <div style={{
        marginTop: '12px',
        borderTop: '1px solid #444',
        paddingTop: '8px'
      }}>
        <div style={{ fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>
          City Layout: {currentCityLayout}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          {Object.keys(CITY_LAYOUTS).map((layout) => (
            <button
              key={layout}
              onClick={() => changeCityLayout(layout as CityLayoutType)}
              style={{
                background: currentCityLayout === layout ? '#0066cc' : '#333',
                color: '#fff',
                border: '1px solid #555',
                borderRadius: '4px',
                padding: '4px 8px',
                fontSize: '10px',
                cursor: 'pointer',
                textTransform: 'capitalize'
              }}
            >
              {layout}
            </button>
          ))}
        </div>
      </div>

      {/* Weather Selector */}
      <div style={{
        marginTop: '12px',
        borderTop: '1px solid #444',
        paddingTop: '8px'
      }}>
        <div style={{ fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>
          Weather: {WEATHER_PRESETS[currentWeather]?.name || currentWeather}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          {Object.entries(WEATHER_PRESETS).map(([key, weather]) => (
            <button
              key={key}
              onClick={() => changeWeather(key as WeatherType)}
              style={{
                background: currentWeather === key ? '#0066cc' : '#333',
                color: '#fff',
                border: '1px solid #555',
                borderRadius: '4px',
                padding: '4px 8px',
                fontSize: '10px',
                cursor: 'pointer'
              }}
            >
              {weather.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HUD;
