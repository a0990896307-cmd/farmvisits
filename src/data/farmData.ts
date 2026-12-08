export interface RegionData {
  id: string;
  name: string;
  nameDe: string;
  farmers: number;
  area: number; // km²
  farmsPerKm2: number;
  mainCrops: string[];
  organicPercentage: number;
  avgFarmSize: number; // hectares
  population: number;
  color: string;
}

export const regionsData: RegionData[] = [
  {
    id: "niederoesterreich",
    name: "Lower Austria",
    nameDe: "Niederösterreich",
    farmers: 24228,
    area: 19186,
    farmsPerKm2: 1.26,
    mainCrops: ["Wheat", "Barley", "Rapeseed", "Sunflower"],
    organicPercentage: 24.3,
    avgFarmSize: 22.5,
    population: 1698000,
    color: "#22c55e"
  },
  {
    id: "oberoesterreich",
    name: "Upper Austria",
    nameDe: "Oberösterreich",
    farmers: 18549,
    area: 11982,
    farmsPerKm2: 1.55,
    mainCrops: ["Corn", "Wheat", "Sugar beet", "Potatoes"],
    organicPercentage: 27.1,
    avgFarmSize: 18.7,
    population: 1496000,
    color: "#16a34a"
  },
  {
    id: "steiermark",
    name: "Styria",
    nameDe: "Steiermark",
    farmers: 17932,
    area: 16401,
    farmsPerKm2: 1.09,
    mainCrops: ["Corn", "Pumpkin seeds", "Grapes", "Apples"],
    organicPercentage: 22.8,
    avgFarmSize: 19.2,
    population: 1253000,
    color: "#15803d"
  },
  {
    id: "tirol",
    name: "Tyrol",
    nameDe: "Tirol",
    farmers: 11378,
    area: 12640,
    farmsPerKm2: 0.9,
    mainCrops: ["Dairy", "Hay", "Barley", "Fruits"],
    organicPercentage: 35.6,
    avgFarmSize: 14.3,
    population: 764000,
    color: "#166534"
  },
  {
    id: "kaernten",
    name: "Carinthia",
    nameDe: "Kärnten",
    farmers: 8974,
    area: 9536,
    farmsPerKm2: 0.94,
    mainCrops: ["Dairy", "Cattle", "Corn", "Rye"],
    organicPercentage: 31.2,
    avgFarmSize: 15.8,
    population: 564000,
    color: "#14532d"
  },
  {
    id: "salzburg",
    name: "Salzburg",
    nameDe: "Salzburg",
    farmers: 7572,
    area: 7154,
    farmsPerKm2: 1.06,
    mainCrops: ["Dairy", "Cattle", "Grains", "Hay"],
    organicPercentage: 38.4,
    avgFarmSize: 13.6,
    population: 560000,
    color: "#052e16"
  },
  {
    id: "burgenland",
    name: "Burgenland",
    nameDe: "Burgenland",
    farmers: 6666,
    area: 3965,
    farmsPerKm2: 1.68,
    mainCrops: ["Grapes", "Wheat", "Corn", "Sunflower"],
    organicPercentage: 19.5,
    avgFarmSize: 25.4,
    population: 297000,
    color: "#4ade80"
  },
  {
    id: "vorarlberg",
    name: "Vorarlberg",
    nameDe: "Vorarlberg",
    farmers: 4551,
    area: 2601,
    farmsPerKm2: 1.75,
    mainCrops: ["Dairy", "Hay", "Fruits", "Vegetables"],
    organicPercentage: 33.7,
    avgFarmSize: 12.1,
    population: 400000,
    color: "#86efac"
  },
  {
    id: "wien",
    name: "Vienna",
    nameDe: "Wien",
    farmers: 1186,
    area: 415,
    farmsPerKm2: 2.86,
    mainCrops: ["Wine grapes", "Vegetables", "Fruits", "Flowers"],
    organicPercentage: 15.2,
    avgFarmSize: 8.3,
    population: 1920000,
    color: "#bbf7d0"
  }
];

export const yearlyTrend = [
  { year: 2015, total: 167800, organic: 38200 },
  { year: 2016, total: 166500, organic: 39100 },
  { year: 2017, total: 165200, organic: 40500 },
  { year: 2018, total: 163800, organic: 41800 },
  { year: 2019, total: 162100, organic: 43200 },
  { year: 2020, total: 160500, organic: 44800 },
  { year: 2021, total: 158900, organic: 46100 },
  { year: 2022, total: 157200, organic: 47500 },
  { year: 2023, total: 155800, organic: 48900 },
  { year: 2024, total: 154300, organic: 50200 },
];

export const totalFarmers = regionsData.reduce((sum, r) => sum + r.farmers, 0);
export const totalOrganic = regionsData.reduce((sum, r) => sum + Math.round(r.farmers * r.organicPercentage / 100), 0);
