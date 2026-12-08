import React from 'react';
import { RegionData } from '../data/farmData';

interface AustriaMapProps {
  regions: RegionData[];
  selectedRegion: string | null;
  onRegionClick: (id: string) => void;
  onRegionHover: (id: string | null) => void;
  hoveredRegion: string | null;
}

const regionPaths: Record<string, string> = {
  vorarlberg: "M 80,180 L 95,165 L 110,170 L 115,190 L 105,210 L 85,205 Z",
  tirol: "M 115,170 L 140,155 L 175,150 L 200,160 L 210,180 L 195,200 L 170,210 L 140,205 L 115,195 Z",
  salzburg: "M 200,145 L 230,135 L 255,140 L 265,160 L 255,180 L 230,185 L 210,175 L 200,160 Z",
  kaernten: "M 230,195 L 260,185 L 295,190 L 310,210 L 295,230 L 265,235 L 240,225 L 225,210 Z",
  steiermark: "M 265,130 L 300,120 L 330,130 L 345,155 L 340,185 L 320,200 L 295,195 L 270,180 L 260,160 L 265,140 Z",
  oberoesterreich: "M 195,90 L 230,80 L 265,85 L 280,105 L 270,130 L 245,140 L 220,135 L 200,120 L 195,105 Z",
  niederoesterreich: "M 270,60 L 310,50 L 350,55 L 380,70 L 385,100 L 370,125 L 345,135 L 320,130 L 295,120 L 280,100 L 275,80 Z",
  burgenland: "M 370,100 L 390,95 L 405,110 L 410,140 L 400,165 L 385,170 L 370,155 L 365,130 Z",
  wien: "M 345,95 L 360,90 L 370,100 L 365,115 L 350,118 L 342,108 Z"
};

const AustriaMap: React.FC<AustriaMapProps> = ({
  regions,
  selectedRegion,
  onRegionClick,
  onRegionHover,
  hoveredRegion
}) => {
  const getRegionColor = (region: RegionData, isHovered: boolean, isSelected: boolean) => {
    if (isSelected) return "#fbbf24";
    if (isHovered) return "#f59e0b";
    
    const maxFarmers = Math.max(...regions.map(r => r.farmers));
    const intensity = region.farmers / maxFarmers;
    
    if (intensity > 0.8) return "#166534";
    if (intensity > 0.6) return "#15803d";
    if (intensity > 0.4) return "#16a34a";
    if (intensity > 0.2) return "#22c55e";
    return "#86efac";
  };

  return (
    <div className="relative w-full">
      <svg
        viewBox="50 30 400 230"
        className="w-full h-auto"
        style={{ maxHeight: '500px' }}
      >
        {/* Background */}
        <rect x="50" y="30" width="400" height="230" fill="#f0fdf4" rx="10" />
        
        {/* Regions */}
        {regions.map((region) => {
          const path = regionPaths[region.id];
          if (!path) return null;
          
          const isHovered = hoveredRegion === region.id;
          const isSelected = selectedRegion === region.id;
          const color = getRegionColor(region, isHovered, isSelected);
          
          return (
            <g key={region.id}>
              <path
                d={path}
                fill={color}
                stroke={isSelected ? "#fbbf24" : "#ffffff"}
                strokeWidth={isSelected ? 3 : 1.5}
                className="cursor-pointer transition-all duration-200"
                onClick={() => onRegionClick(region.id)}
                onMouseEnter={() => onRegionHover(region.id)}
                onMouseLeave={() => onRegionHover(null)}
                style={{
                  filter: isHovered ? 'brightness(1.1)' : 'none',
                  transform: isHovered ? 'scale(1.02)' : 'scale(1)',
                  transformOrigin: 'center'
                }}
              />
              {/* Region labels */}
              <text
                x={getLabelPosition(region.id).x}
                y={getLabelPosition(region.id).y}
                fontSize="7"
                fontWeight="bold"
                fill="#1a1a1a"
                textAnchor="middle"
                className="pointer-events-none"
              >
                {region.nameDe.substring(0, 3).toUpperCase()}
              </text>
              <text
                x={getLabelPosition(region.id).x}
                y={getLabelPosition(region.id).y + 10}
                fontSize="5.5"
                fill="#374151"
                textAnchor="middle"
                className="pointer-events-none"
              >
                {region.farmers.toLocaleString()}
              </text>
            </g>
          );
        })}
        
        {/* Legend */}
        <g transform="translate(60, 240)">
          <text fontSize="7" fontWeight="bold" fill="#1f2937">Фермеров на км²:</text>
          <rect x="0" y="10" width="12" height="8" fill="#86efac" rx="1" />
          <text x="15" y="17" fontSize="5" fill="#374151">{'< 1.2'}</text>
          <rect x="45" y="10" width="12" height="8" fill="#22c55e" rx="1" />
          <text x="60" y="17" fontSize="5" fill="#374151">1.2-1.5</text>
          <rect x="90" y="10" width="12" height="8" fill="#16a34a" rx="1" />
          <text x="105" y="17" fontSize="5" fill="#374151">1.5-1.9</text>
          <rect x="135" y="10" width="12" height="8" fill="#15803d" rx="1" />
          <text x="150" y="17" fontSize="5" fill="#374151">1.9-2.2</text>
          <rect x="180" y="10" width="12" height="8" fill="#166534" rx="1" />
          <text x="195" y="17" fontSize="5" fill="#374151">{'> 2.2'}</text>
        </g>
      </svg>
    </div>
  );
};

function getLabelPosition(regionId: string): { x: number; y: number } {
  const positions: Record<string, { x: number; y: number }> = {
    vorarlberg: { x: 97, y: 190 },
    tirol: { x: 160, y: 180 },
    salzburg: { x: 235, y: 160 },
    kaernten: { x: 270, y: 212 },
    steiermark: { x: 305, y: 165 },
    oberoesterreich: { x: 240, y: 110 },
    niederoesterreich: { x: 330, y: 95 },
    burgenland: { x: 388, y: 135 },
    wien: { x: 356, y: 105 }
  };
  return positions[regionId] || { x: 0, y: 0 };
}

export default AustriaMap;
