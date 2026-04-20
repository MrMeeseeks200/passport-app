import React, { useEffect, useState } from 'react';
import styles from './VisaMap.module.css';
import { COLOR_MAP, getCombinedStrength } from '../utils/dataLoader';

// Map GeoJSON country names to ISO alpha-2 codes (handles naming mismatches)
const GEOJSON_NAME_FIXES = {
  'Russia': 'RU',
  'Czechia': 'CZ',  // GeoJSON uses "Czechia", destinations may use "Czech Republic"
  'South Korea': 'KR',  // GeoJSON uses "South Korea", destinations use "Korea, Republic of"
  'North Korea': 'KP',  // GeoJSON uses "North Korea", destinations use "Korea, Democratic People's Republic of"
  'Congo (Democratic Republic of the)': 'CD',  // Handle various Congo name formats
  'Congo': 'CG',
  'Côte d\'Ivoire': 'CI',
  'Ivory Coast': 'CI',
  'Palestinian Territory': 'PS',
  'Palestine': 'PS',
  'East Timor': 'TL',
  'Timor-Leste': 'TL',
  'Falkland Islands': 'FK',
  'Falkland Islands (Malvinas)': 'FK',
  'Micronesia': 'FM',
  'Micronesia (Federated States of)': 'FM',
  'Solomon Islands': 'SB',
  'Greenland': 'DK',  // Greenland is part of Denmark
};

export function VisaMap({ passportDataList, destinations, hoveredCountry, onHoverCountry, onSelectCountry, selectedPassports, passportList }) {
  const [mapData, setMapData] = useState(null);
  const [nameToCode, setNameToCode] = useState({});

  useEffect(() => {
    // Create mapping from country name to ISO code
    const mapping = {};
    destinations.forEach(dest => {
      mapping[dest.name] = dest.iso_alpha2;
    });
    // Add GeoJSON name fixes to the mapping
    Object.assign(mapping, GEOJSON_NAME_FIXES);
    setNameToCode(mapping);
    console.log(`Created ${Object.keys(mapping).length} country name mappings`);
  }, [destinations]);

  useEffect(() => {
    // Fetch world GeoJSON
    fetch('https://raw.githubusercontent.com/python-visualization/folium/master/examples/data/world-countries.json')
      .then(res => res.json())
      .then(data => {
        console.log(`✓ Loaded map data with ${data.features.length} countries`);
        setMapData(data);
      })
      .catch(err => console.error('Failed to load map data:', err));
  }, []);

  const getCountryColor = (countryCode) => {
    if (!countryCode || passportDataList.length === 0) return '#e0e0e0';

    const strengths = passportDataList.map(data => {
      if (!data) return null;

      // Handle both wrapped and unwrapped data formats
      const colors = data.colors || (data.data && data.data.colors);
      if (!colors) return null;

      // Check each color category for this country
      for (const [color, countries] of Object.entries(colors)) {
        const countrySet = new Set(countries.split(',').map(c => c.trim().toUpperCase()));
        if (countrySet.has(countryCode)) {
          return color === 'blue' ? 'orange' : color;
        }
      }
      return null;
    });

    const combined = getCombinedStrength(strengths);
    return combined ? COLOR_MAP[combined] : '#e0e0e0';
  };

  const handleCountryClick = (countryCode) => {
    if (countryCode) {
      onSelectCountry(countryCode);
    }
  };

  if (!mapData) {
    return <div className={styles.mapContainer}>Loading map...</div>;
  }

  console.log(`Rendering map with ${passportDataList.length} passports selected`);

  return (
    <div className={styles.mapContainer}>
      <svg viewBox="0 0 960 600" className={styles.map}>
        {mapData.features.map((feature, idx) => {
          // Get country name from GeoJSON properties
          const countryName = feature.properties?.name;

          // Look up the ISO code from our mapping
          const countryCode = countryName ? nameToCode[countryName] : null;

          // Determine color - prioritize blue for passport countries
          let color = '#d0d0d0'; // Default grey for unknown countries

          if (countryCode && selectedPassports.includes(countryCode)) {
            // Passport countries are always blue
            color = '#3b82f6';
          } else if (countryCode && passportDataList.length > 0) {
            // Otherwise, calculate based on visa strength
            color = getCountryColor(countryCode);
          }

          const isHovered = hoveredCountry === countryCode;

          return (
            <g key={idx}>
              {feature.geometry.type === 'Polygon' && (
                <polygon
                  points={feature.geometry.coordinates[0]
                    .map(coord => `${(coord[0] + 180) * 960 / 360},${(90 - coord[1]) * 600 / 180}`)
                    .join(' ')}
                  fill={color}
                  stroke={selectedPassports.includes(countryCode) ? '#1e40af' : '#999'}
                  strokeWidth={isHovered ? 2 : 0.5}
                  className={styles.country}
                  onMouseEnter={() => countryCode && onHoverCountry(countryCode)}
                  onMouseLeave={() => onHoverCountry(null)}
                  onClick={() => handleCountryClick(countryCode)}
                  opacity={isHovered ? 1 : 0.8}
                />
              )}
              {feature.geometry.type === 'MultiPolygon' && (
                feature.geometry.coordinates.map((polygon, pidx) => (
                  <polygon
                    key={`${idx}-${pidx}`}
                    points={polygon[0]
                      .map(coord => `${(coord[0] + 180) * 960 / 360},${(90 - coord[1]) * 600 / 180}`)
                      .join(' ')}
                    fill={color}
                    stroke={selectedPassports.includes(countryCode) ? '#1e40af' : '#999'}
                    strokeWidth={isHovered ? 2 : 0.5}
                    className={styles.country}
                    onMouseEnter={() => countryCode && onHoverCountry(countryCode)}
                    onMouseLeave={() => onHoverCountry(null)}
                    onClick={() => handleCountryClick(countryCode)}
                    opacity={isHovered ? 1 : 0.8}
                  />
                ))
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default VisaMap;
