import React from 'react';
import { RegionData } from '../data/farmData';
import { motion } from 'framer-motion';
import { Sprout, Users, Mountain, TrendingUp, Leaf, Wheat } from 'lucide-react';

interface RegionCardProps {
  region: RegionData;
  isSelected: boolean;
  onClick: () => void;
}

const RegionCard: React.FC<RegionCardProps> = ({ region, isSelected, onClick }) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      onClick={onClick}
      className={`cursor-pointer rounded-xl p-4 border-2 transition-all duration-200 ${
        isSelected
          ? 'border-amber-400 bg-amber-50 shadow-lg shadow-amber-100'
          : 'border-gray-200 bg-white hover:border-green-300 hover:shadow-md'
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-bold text-gray-800 text-sm">{region.nameDe}</h3>
        <span className="text-xs text-gray-500">{region.name}</span>
      </div>
      
      <div className="grid grid-cols-2 gap-2 mt-3">
        <div className="flex items-center gap-1.5">
          <Sprout className="w-3.5 h-3.5 text-green-600" />
          <span className="text-xs text-gray-600">
            <strong className="text-green-700">{region.farmers.toLocaleString()}</strong> фермеров
          </span>
        </div>
        
        <div className="flex items-center gap-1.5">
          <Mountain className="w-3.5 h-3.5 text-blue-600" />
          <span className="text-xs text-gray-600">
            {region.area.toLocaleString()} км²
          </span>
        </div>
        
        <div className="flex items-center gap-1.5">
          <TrendingUp className="w-3.5 h-3.5 text-purple-600" />
          <span className="text-xs text-gray-600">
            {region.farmsPerKm2.toFixed(2)} /км²
          </span>
        </div>
        
        <div className="flex items-center gap-1.5">
          <Leaf className="w-3.5 h-3.5 text-emerald-600" />
          <span className="text-xs text-gray-600">
            {region.organicPercentage}% органик
          </span>
        </div>
      </div>
      
      {isSelected && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mt-3 pt-3 border-t border-amber-200"
        >
          <div className="flex items-center gap-1.5 mb-2">
            <Wheat className="w-3.5 h-3.5 text-amber-600" />
            <span className="text-xs font-semibold text-gray-700">Основные культуры:</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {region.mainCrops.map((crop) => (
              <span
                key={crop}
                className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full"
              >
                {crop}
              </span>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <div className="bg-gray-50 rounded-lg p-2">
              <div className="text-xs text-gray-500">Средний размер фермы</div>
              <div className="text-sm font-bold text-gray-800">{region.avgFarmSize} га</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-2">
              <div className="text-xs text-gray-500">Население</div>
              <div className="text-sm font-bold text-gray-800">{(region.population / 1000).toFixed(0)}K</div>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default RegionCard;
