import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, Legend
} from 'recharts';
import {
  Sprout, MapPin, TrendingDown, TrendingUp, Leaf, Users,
  BarChart3, PieChart as PieChartIcon, Activity, Search,
  ArrowUpDown, Map, LayoutGrid, ClipboardList, Calendar,
  CheckCircle2, Circle, Plus, Trash2, Route, Lightbulb,
  ChevronDown, ChevronRight, Clock, Star, Target, MessageCircle
} from 'lucide-react';
import { regionsData, yearlyTrend, totalFarmers, totalOrganic } from './data/farmData';
import { questionTemplates, regionRecommendations, VisitPlan } from './data/farmerGuide';
import AustriaMap from './components/AustriaMap';
import RegionCard from './components/RegionCard';

type SortField = 'farmers' | 'farmsPerKm2' | 'organicPercentage' | 'avgFarmSize';
type ViewMode = 'map' | 'grid';
type TabMode = 'dashboard' | 'planner' | 'questions' | 'routes';

const COLORS = ['#166534', '#15803d', '#16a34a', '#22c55e', '#4ade80', '#86efac', '#bbf7d0', '#dcfce7', '#f0fdf4'];

function App() {
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null);
  const [sortField, setSortField] = useState<SortField>('farmers');
  const [sortAsc, setSortAsc] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('map');
  const [activeTab, setActiveTab] = useState<TabMode>('dashboard');

  // Planner state
  const [visits, setVisits] = useState<VisitPlan[]>([
    {
      id: '1',
      regionId: 'niederoesterreich',
      date: '2025-03-15',
      farmerName: 'Фермер Huber (пример)',
      farmType: 'Зерновые',
      questions: ['q1', 'q4', 'q5', 'q14'],
      notes: 'Крупное хозяйство, 120 га',
      status: 'planned',
      priority: 'high'
    },
    {
      id: '2',
      regionId: 'burgenland',
      date: '2025-03-18',
      farmerName: 'Weingut Schmidt (пример)',
      farmType: 'Виноградарство',
      questions: ['q22', 'q23', 'q24', 'q14'],
      notes: 'Винный погреб, семейное хозяйство',
      status: 'planned',
      priority: 'medium'
    }
  ]);
  const [showAddVisit, setShowAddVisit] = useState(false);
  const [newVisit, setNewVisit] = useState<Partial<VisitPlan>>({
    regionId: '',
    date: '',
    farmerName: '',
    farmType: '',
    questions: [],
    notes: '',
    status: 'planned',
    priority: 'medium'
  });

  // Questions state
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedQuestions, setSelectedQuestions] = useState<string[]>([]);

  const sortedRegions = useMemo(() => {
    let filtered = regionsData.filter(r =>
      r.nameDe.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    return filtered.sort((a, b) => {
      const mult = sortAsc ? 1 : -1;
      return (a[sortField] - b[sortField]) * mult;
    });
  }, [sortField, sortAsc, searchQuery]);

  const barChartData = useMemo(() => {
    return [...regionsData]
      .sort((a, b) => b.farmers - a.farmers)
      .map(r => ({
        name: r.nameDe.length > 10 ? r.nameDe.substring(0, 10) + '.' : r.nameDe,
        fullName: r.nameDe,
        farmers: r.farmers,
        organic: Math.round(r.farmers * r.organicPercentage / 100),
        farmsPerKm2: r.farmsPerKm2
      }));
  }, []);

  const pieData = useMemo(() => {
    return regionsData.map(r => ({
      name: r.nameDe,
      value: r.farmers
    }));
  }, []);

  const selectedRegionData = regionsData.find(r => r.id === selectedRegion);

  const categories = useMemo(() => {
    const cats = [...new Set(questionTemplates.map(q => q.category))];
    return ['all', ...cats];
  }, []);

  const filteredQuestions = useMemo(() => {
    if (selectedCategory === 'all') return questionTemplates;
    return questionTemplates.filter(q => q.category === selectedCategory);
  }, [selectedCategory]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  const addVisit = () => {
    if (newVisit.farmerName && newVisit.regionId && newVisit.date) {
      const visit: VisitPlan = {
        id: Date.now().toString(),
        regionId: newVisit.regionId || '',
        date: newVisit.date || '',
        farmerName: newVisit.farmerName || '',
        farmType: newVisit.farmType || '',
        questions: newVisit.questions || [],
        notes: newVisit.notes || '',
        status: 'planned',
        priority: (newVisit.priority as 'high' | 'medium' | 'low') || 'medium'
      };
      setVisits([...visits, visit]);
      setShowAddVisit(false);
      setNewVisit({ regionId: '', date: '', farmerName: '', farmType: '', questions: [], notes: '', status: 'planned', priority: 'medium' });
    }
  };

  const toggleVisitStatus = (id: string) => {
    setVisits(visits.map(v => {
      if (v.id === id) {
        const nextStatus = v.status === 'planned' ? 'completed' : v.status === 'completed' ? 'cancelled' : 'planned';
        return { ...v, status: nextStatus };
      }
      return v;
    }));
  };

  const deleteVisit = (id: string) => {
    setVisits(visits.filter(v => v.id !== id));
  };

  const toggleQuestionSelection = (qId: string) => {
    setSelectedQuestions(prev =>
      prev.includes(qId) ? prev.filter(id => id !== qId) : [...prev, qId]
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-green-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
                <Sprout className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-800">🇦🇹 Фермеры Австрии</h1>
                <p className="text-xs text-gray-500">Планировщик визитов и аналитика</p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mt-3 overflow-x-auto">
            {[
              { id: 'dashboard' as TabMode, icon: BarChart3, label: 'Аналитика' },
              { id: 'planner' as TabMode, icon: Calendar, label: 'Визиты' },
              { id: 'questions' as TabMode, icon: ClipboardList, label: 'Вопросы' },
              { id: 'routes' as TabMode, icon: Route, label: 'Маршруты' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-green-100 text-green-700'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* ==================== DASHBOARD TAB ==================== */}
        {activeTab === 'dashboard' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl p-4 border border-green-100 shadow-sm">
                <div className="flex items-center gap-2 mb-1">
                  <Users className="w-4 h-4 text-green-600" />
                  <span className="text-xs text-gray-500 uppercase font-medium">Всего фермеров</span>
                </div>
                <div className="text-2xl font-bold text-gray-800">{(101036).toLocaleString()}</div>
                <div className="flex items-center gap-1 mt-1">
                  <TrendingDown className="w-3 h-3 text-red-500" />
                  <span className="text-xs text-red-500">-3% за год (-8.8% за 2020–2023)</span>
                </div>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                className="bg-white rounded-xl p-4 border border-green-100 shadow-sm">
                <div className="flex items-center gap-2 mb-1">
                  <Leaf className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs text-gray-500 uppercase font-medium">Органические</span>
                </div>
                <div className="text-2xl font-bold text-gray-800">{(23942).toLocaleString()}</div>
                <div className="flex items-center gap-1 mt-1">
                  <TrendingUp className="w-3 h-3 text-green-500" />
                  <span className="text-xs text-green-500">+2.6% за год</span>
                </div>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                className="bg-white rounded-xl p-4 border border-green-100 shadow-sm">
                <div className="flex items-center gap-2 mb-1">
                  <MapPin className="w-4 h-4 text-blue-600" />
                  <span className="text-xs text-gray-500 uppercase font-medium">Регионов</span>
                </div>
                <div className="text-2xl font-bold text-gray-800">9</div>
                <div className="text-xs text-gray-500 mt-1">Федеральных земель</div>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                className="bg-white rounded-xl p-4 border border-green-100 shadow-sm">
                <div className="flex items-center gap-2 mb-1">
                  <Target className="w-4 h-4 text-purple-600" />
                  <span className="text-xs text-gray-500 uppercase font-medium">Макс. плотность</span>
                </div>
                <div className="text-2xl font-bold text-gray-800">Vorarlberg</div>
                <div className="text-xs text-gray-500 mt-1">1.75 фермеров/км² · Wien (Stadt-Bundesland) ausgeschlossen</div>
              </motion.div>
            </div>
            <div className="text-xs text-gray-400 mb-2">Quelle: Statistik Austria, Agrarstrukturerhebung 2023 · Regionen gerundet, Summe = 101 036</div>

            {/* Map + Side Panel */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              <div className="lg:col-span-2">
                <div className="bg-white rounded-xl border border-green-100 shadow-sm p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-bold text-gray-800 flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-green-600" />
                      Карта фермеров Австрии
                    </h2>
                    <div className="flex items-center gap-2">
                      <div className="relative">
                        <Search className="w-4 h-4 text-gray-400 absolute left-2 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          placeholder="Поиск..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-8 pr-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-green-400 w-36"
                        />
                      </div>
                      <button onClick={() => setViewMode('map')}
                        className={`p-2 rounded-lg transition-colors ${viewMode === 'map' ? 'bg-green-100 text-green-700' : 'text-gray-400'}`}>
                        <Map className="w-4 h-4" />
                      </button>
                      <button onClick={() => setViewMode('grid')}
                        className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-green-100 text-green-700' : 'text-gray-400'}`}>
                        <LayoutGrid className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <AnimatePresence mode="wait">
                    {viewMode === 'map' ? (
                      <motion.div key="map" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <AustriaMap
                          regions={regionsData}
                          selectedRegion={selectedRegion}
                          onRegionClick={(id) => setSelectedRegion(selectedRegion === id ? null : id)}
                          onRegionHover={setHoveredRegion}
                          hoveredRegion={hoveredRegion}
                        />
                        {hoveredRegion && (
                          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                            className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                            {(() => {
                              const r = regionsData.find(reg => reg.id === hoveredRegion);
                              if (!r) return null;
                              return (
                                <div className="flex items-center justify-between">
                                  <div>
                                    <span className="font-semibold text-gray-800">{r.nameDe}</span>
                                    <span className="text-sm text-gray-500 ml-2">({r.name})</span>
                                  </div>
                                  <div className="flex items-center gap-4 text-sm">
                                    <span className="text-green-700 font-medium">{r.farmers.toLocaleString()} фермеров</span>
                                    <span className="text-gray-500">{r.farmsPerKm2}/км²</span>
                                  </div>
                                </div>
                              );
                            })()}
                          </motion.div>
                        )}
                      </motion.div>
                    ) : (
                      <motion.div key="grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-2">
                        {sortedRegions.map((region) => (
                          <RegionCard
                            key={region.id}
                            region={region}
                            isSelected={selectedRegion === region.id}
                            onClick={() => setSelectedRegion(selectedRegion === region.id ? null : region.id)}
                          />
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Side Panel */}
              <div className="lg:col-span-1">
                <div className="bg-white rounded-xl border border-green-100 shadow-sm p-4 h-full">
                  <h2 className="font-bold text-gray-800 flex items-center gap-2 mb-4">
                    <BarChart3 className="w-4 h-4 text-green-600" />
                    {selectedRegionData ? 'Детали региона' : 'Топ регионы'}
                  </h2>

                  {selectedRegionData ? (
                    <motion.div key={selectedRegionData.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                      <div className="text-center mb-4">
                        <h3 className="text-lg font-bold text-gray-800">{selectedRegionData.nameDe}</h3>
                        <p className="text-sm text-gray-500">{selectedRegionData.name}</p>
                      </div>
                      <div className="space-y-3">
                        <div className="bg-green-50 rounded-lg p-3">
                          <div className="text-xs text-green-600 mb-1">Количество фермеров</div>
                          <div className="text-2xl font-bold text-green-800">{selectedRegionData.farmers.toLocaleString()}</div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="bg-blue-50 rounded-lg p-2">
                            <div className="text-xs text-blue-600">Площадь</div>
                            <div className="text-sm font-bold text-blue-800">{selectedRegionData.area.toLocaleString()} км²</div>
                          </div>
                          <div className="bg-purple-50 rounded-lg p-2">
                            <div className="text-xs text-purple-600">Плотность</div>
                            <div className="text-sm font-bold text-purple-800">{selectedRegionData.farmsPerKm2}/км²</div>
                          </div>
                        </div>
                        <div className="bg-emerald-50 rounded-lg p-3">
                          <div className="text-xs text-emerald-600 mb-1">Органическое фермерство</div>
                          <div className="flex items-center justify-between">
                            <span className="text-lg font-bold text-emerald-800">{selectedRegionData.organicPercentage}%</span>
                            <div className="w-24 h-2 bg-emerald-200 rounded-full overflow-hidden">
                              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${selectedRegionData.organicPercentage}%` }} />
                            </div>
                          </div>
                        </div>
                        <div className="bg-amber-50 rounded-lg p-3">
                          <div className="text-xs text-amber-600 mb-2">Основные культуры</div>
                          <div className="flex flex-wrap gap-1">
                            {selectedRegionData.mainCrops.map(crop => (
                              <span key={crop} className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs rounded-full">{crop}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <button onClick={() => setSelectedRegion(null)}
                        className="w-full mt-4 py-2 text-sm text-gray-500 hover:text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                        Закрыть
                      </button>
                    </motion.div>
                  ) : (
                    <div className="space-y-2">
                      {[...regionsData].sort((a, b) => b.farmers - a.farmers).slice(0, 6).map((region, index) => (
                        <div key={region.id} onClick={() => setSelectedRegion(region.id)}
                          className="flex items-center justify-between p-2 rounded-lg hover:bg-green-50 cursor-pointer transition-colors">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 flex items-center justify-center bg-green-100 text-green-700 text-xs font-bold rounded">{index + 1}</span>
                            <span className="text-sm font-medium text-gray-700">{region.nameDe}</span>
                          </div>
                          <span className="text-sm font-bold text-green-700">{region.farmers.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <div className="bg-white rounded-xl border border-green-100 shadow-sm p-4">
                <h2 className="font-bold text-gray-800 flex items-center gap-2 mb-4">
                  <BarChart3 className="w-4 h-4 text-green-600" />
                  Количество фермеров по регионам
                </h2>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={barChartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip
                      contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
                      formatter={(value: number, name: string) => [value.toLocaleString(), name === 'farmers' ? 'Фермеров' : 'Органических']}
                      labelFormatter={(label) => { const item = barChartData.find(d => d.name === label); return item?.fullName || label; }}
                    />
                    <Legend formatter={(value) => value === 'farmers' ? 'Всего' : 'Органические'} />
                    <Bar dataKey="farmers" fill="#22c55e" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="organic" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white rounded-xl border border-green-100 shadow-sm p-4">
                <h2 className="font-bold text-gray-800 flex items-center gap-2 mb-4">
                  <PieChartIcon className="w-4 h-4 text-green-600" />
                  Распределение фермеров (%)
                </h2>
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" outerRadius={100} dataKey="value"
                      label={({ name, percent }) => `${name.substring(0, 5)}. ${(percent * 100).toFixed(0)}%`}
                      labelLine={false} fontSize={9}>
                      {pieData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
                      formatter={(value: number) => [value.toLocaleString(), 'Фермеров']} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Trend */}
            <div className="bg-white rounded-xl border border-green-100 shadow-sm p-4 mb-6">
              <h2 className="font-bold text-gray-800 flex items-center gap-2 mb-4">
                <Activity className="w-4 h-4 text-green-600" />
                Динамика фермерства в Австрии (2015-2024)
              </h2>
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={yearlyTrend} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
                    formatter={(value: number, name: string) => [value.toLocaleString(), name === 'total' ? 'Всего фермеров' : 'Органических']} />
                  <Legend formatter={(value) => value === 'total' ? 'Всего фермеров' : 'Органических'} />
                  <Area type="monotone" dataKey="total" stroke="#16a34a" fill="#bbf7d0" strokeWidth={2} />
                  <Area type="monotone" dataKey="organic" stroke="#059669" fill="#d1fae5" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-green-100 shadow-sm p-4">
              <h2 className="font-bold text-gray-800 flex items-center gap-2 mb-4">
                <ArrowUpDown className="w-4 h-4 text-green-600" />
                Сравнительная таблица регионов
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-2 px-3 text-gray-600 font-medium">Регион</th>
                      <th className="text-right py-2 px-3 text-gray-600 font-medium cursor-pointer hover:text-green-700" onClick={() => handleSort('farmers')}>
                        <span className="inline-flex items-center gap-1">Фермеров {sortField === 'farmers' && (sortAsc ? '↑' : '↓')}</span>
                      </th>
                      <th className="text-right py-2 px-3 text-gray-600 font-medium cursor-pointer hover:text-green-700" onClick={() => handleSort('farmsPerKm2')}>
                        <span className="inline-flex items-center gap-1">Плотность /км² {sortField === 'farmsPerKm2' && (sortAsc ? '↑' : '↓')}</span>
                      </th>
                      <th className="text-right py-2 px-3 text-gray-600 font-medium cursor-pointer hover:text-green-700" onClick={() => handleSort('organicPercentage')}>
                        <span className="inline-flex items-center gap-1">Органик % {sortField === 'organicPercentage' && (sortAsc ? '↑' : '↓')}</span>
                      </th>
                      <th className="text-right py-2 px-3 text-gray-600 font-medium cursor-pointer hover:text-green-700" onClick={() => handleSort('avgFarmSize')}>
                        <span className="inline-flex items-center gap-1">Ср. размер (га) {sortField === 'avgFarmSize' && (sortAsc ? '↑' : '↓')}</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedRegions.map((region) => (
                      <tr key={region.id} onClick={() => setSelectedRegion(selectedRegion === region.id ? null : region.id)}
                        className={`border-b border-gray-100 cursor-pointer transition-colors ${selectedRegion === region.id ? 'bg-amber-50' : 'hover:bg-green-50'}`}>
                        <td className="py-2 px-3">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: region.color }} />
                            <span className="font-medium text-gray-800">{region.nameDe}</span>
                          </div>
                        </td>
                        <td className="text-right py-2 px-3 font-semibold text-green-700">{region.farmers.toLocaleString()}</td>
                        <td className="text-right py-2 px-3 text-gray-600">{region.farmsPerKm2.toFixed(2)}</td>
                        <td className="text-right py-2 px-3 text-gray-600">{region.organicPercentage}%</td>
                        <td className="text-right py-2 px-3 text-gray-600">{region.avgFarmSize}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* ==================== PLANNER TAB ==================== */}
        {activeTab === 'planner' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-green-600" />
                  Планировщик визитов к фермерам
                </h2>
                <p className="text-sm text-gray-500 mt-1">Планируйте и отслеживайте визиты к фермерским хозяйствам</p>
              </div>
              <button onClick={() => setShowAddVisit(!showAddVisit)}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                <Plus className="w-4 h-4" />
                Новый визит
              </button>
            </div>

            {/* Add Visit Form */}
            <AnimatePresence>
              {showAddVisit && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                  className="bg-white rounded-xl border border-green-100 shadow-sm p-4 mb-6 overflow-hidden">
                  <h3 className="font-bold text-gray-800 mb-4">Новый визит</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Регион</label>
                      <select value={newVisit.regionId} onChange={(e) => setNewVisit({ ...newVisit, regionId: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-green-400">
                        <option value="">Выберите регион</option>
                        {regionsData.map(r => (
                          <option key={r.id} value={r.id}>{r.nameDe}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Дата</label>
                      <input type="date" value={newVisit.date} onChange={(e) => setNewVisit({ ...newVisit, date: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-green-400" />
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Имя фермера / хозяйство</label>
                      <input type="text" placeholder="Например: Фермер Huber" value={newVisit.farmerName}
                        onChange={(e) => setNewVisit({ ...newVisit, farmerName: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-green-400" />
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Тип хозяйства</label>
                      <input type="text" placeholder="Зерновые, Вино, Молочное..." value={newVisit.farmType}
                        onChange={(e) => setNewVisit({ ...newVisit, farmType: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-green-400" />
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Приоритет</label>
                      <select value={newVisit.priority} onChange={(e) => setNewVisit({ ...newVisit, priority: e.target.value as any })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-green-400">
                        <option value="high">🔴 Высокий</option>
                        <option value="medium">🟡 Средний</option>
                        <option value="low">🟢 Низкий</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Заметки</label>
                      <input type="text" placeholder="Дополнительная информация" value={newVisit.notes}
                        onChange={(e) => setNewVisit({ ...newVisit, notes: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-green-400" />
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <button onClick={addVisit}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm">
                      Сохранить визит
                    </button>
                    <button onClick={() => setShowAddVisit(false)}
                      className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 text-sm">
                      Отмена
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Visits List */}
            <div className="space-y-3">
              {visits.length === 0 ? (
                <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
                  <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">Пока нет запланированных визитов</p>
                  <p className="text-sm text-gray-400 mt-1">Нажмите "Новый визит" чтобы добавить</p>
                </div>
              ) : (
                visits.sort((a, b) => a.date.localeCompare(b.date)).map((visit) => {
                  const region = regionsData.find(r => r.id === visit.regionId);
                  return (
                    <motion.div key={visit.id} layout
                      className={`bg-white rounded-xl border shadow-sm p-4 transition-all ${
                        visit.status === 'completed' ? 'border-green-200 bg-green-50/50' :
                        visit.status === 'cancelled' ? 'border-red-200 bg-red-50/30 opacity-60' :
                        'border-gray-200'
                      }`}>
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <button onClick={() => toggleVisitStatus(visit.id)} className="mt-0.5">
                            {visit.status === 'completed' ? (
                              <CheckCircle2 className="w-5 h-5 text-green-500" />
                            ) : visit.status === 'cancelled' ? (
                              <Circle className="w-5 h-5 text-red-400" />
                            ) : (
                              <Circle className="w-5 h-5 text-gray-300" />
                            )}
                          </button>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-semibold text-gray-800">{visit.farmerName}</h4>
                              <span className={`px-2 py-0.5 text-xs rounded-full ${
                                visit.priority === 'high' ? 'bg-red-100 text-red-700' :
                                visit.priority === 'medium' ? 'bg-amber-100 text-amber-700' :
                                'bg-green-100 text-green-700'
                              }`}>
                                {visit.priority === 'high' ? 'Высокий' : visit.priority === 'medium' ? 'Средний' : 'Низкий'}
                              </span>
                              {visit.farmType && (
                                <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">{visit.farmType}</span>
                              )}
                            </div>
                            <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                              {region && (
                                <span className="flex items-center gap-1">
                                  <MapPin className="w-3 h-3" /> {region.nameDe}
                                </span>
                              )}
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" /> {visit.date}
                              </span>
                            </div>
                            {visit.notes && <p className="text-sm text-gray-500 mt-1">{visit.notes}</p>}
                            {visit.questions.length > 0 && (
                              <div className="flex items-center gap-1 mt-2">
                                <MessageCircle className="w-3 h-3 text-gray-400" />
                                <span className="text-xs text-gray-400">{visit.questions.length} вопросов подготовлено</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <button onClick={() => deleteVisit(visit.id)} className="text-gray-300 hover:text-red-500 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </motion.div>
        )}

        {/* ==================== QUESTIONS TAB ==================== */}
        {activeTab === 'questions' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="mb-6">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-green-600" />
                Чек-лист вопросов для фермеров
              </h2>
              <p className="text-sm text-gray-500 mt-1">Выберите вопросы для визита. Нажмите на карточку чтобы раскрыть описание.</p>
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap gap-2 mb-6">
              {categories.map(cat => (
                <button key={cat} onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    selectedCategory === cat
                      ? 'bg-green-600 text-white'
                      : 'bg-white border border-gray-200 text-gray-600 hover:border-green-300'
                  }`}>
                  {cat === 'all' ? 'Все' : cat}
                </button>
              ))}
            </div>

            {/* Selected Questions Counter */}
            {selectedQuestions.length > 0 && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4 flex items-center justify-between">
                <span className="text-sm text-green-700 font-medium">
                  ✅ Выбрано вопросов: {selectedQuestions.length}
                </span>
                <button onClick={() => setSelectedQuestions([])}
                  className="text-xs text-green-600 hover:text-green-800 underline">
                  Сбросить
                </button>
              </div>
            )}

            {/* Questions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredQuestions.map((q) => (
                <QuestionCard
                  key={q.id}
                  question={q}
                  isSelected={selectedQuestions.includes(q.id)}
                  onToggle={() => toggleQuestionSelection(q.id)}
                />
              ))}
            </div>
          </motion.div>
        )}

        {/* ==================== ROUTES TAB ==================== */}
        {activeTab === 'routes' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="mb-6">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <Route className="w-5 h-5 text-green-600" />
                Рекомендации по маршрутам
              </h2>
              <p className="text-sm text-gray-500 mt-1">Куда ехать, когда ехать и на что обратить внимание в каждом регионе</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {regionsData.map((region) => {
                const rec = regionRecommendations[region.id];
                if (!rec) return null;
                return (
                  <RouteCard key={region.id} region={region} recommendation={rec} />
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Footer */}
        <footer className="text-center py-6 mt-8 text-xs text-gray-400">
          <p>Данные основаны на статистике Statistik Austria и Eurostat (2024)</p>
          <p className="mt-1">🇦🇹 Программа мониторинга и планирования визитов к фермерам Австрии</p>
        </footer>
      </main>
    </div>
  );
}

// Question Card Component
function QuestionCard({ question, isSelected, onToggle }: {
  question: { id: string; category: string; question: string; description: string; priority: string };
  isSelected: boolean;
  onToggle: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div layout
      className={`rounded-xl border p-4 cursor-pointer transition-all ${
        isSelected ? 'border-green-300 bg-green-50' : 'border-gray-200 bg-white hover:border-green-200'
      }`}
      onClick={() => setExpanded(!expanded)}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-2 flex-1">
          <button onClick={(e) => { e.stopPropagation(); onToggle(); }}
            className="mt-0.5 flex-shrink-0">
            {isSelected ? (
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            ) : (
              <Circle className="w-4 h-4 text-gray-300" />
            )}
          </button>
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-800">{question.question}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-gray-400">{question.category}</span>
              <span className={`text-xs px-1.5 py-0.5 rounded ${
                question.priority === 'high' ? 'bg-red-100 text-red-600' :
                question.priority === 'medium' ? 'bg-amber-100 text-amber-600' :
                'bg-gray-100 text-gray-500'
              }`}>
                {question.priority === 'high' ? 'Важно' : question.priority === 'medium' ? 'Средне' : 'Доп.'}
              </span>
            </div>
          </div>
        </div>
        {expanded ? <ChevronDown className="w-4 h-4 text-gray-400" /> : <ChevronRight className="w-4 h-4 text-gray-400" />}
      </div>
      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="mt-2 pt-2 border-t border-gray-100">
            <p className="text-xs text-gray-500">{question.description}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// Route Card Component
function RouteCard({ region, recommendation }: {
  region: typeof regionsData[0];
  recommendation: { bestTimeToVisit: string; keyFocus: string[]; tips: string[]; specialNotes: string };
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div layout
      className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
      onClick={() => setExpanded(!expanded)}
    >
      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: region.color }} />
            <h3 className="font-bold text-gray-800">{region.nameDe}</h3>
          </div>
          <span className="text-xs text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
            {region.farmers.toLocaleString()} ферм.
          </span>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Star className="w-3.5 h-3.5 text-amber-500" />
            <span className="text-xs text-gray-600"><strong>Лучшее время:</strong> {recommendation.bestTimeToVisit}</span>
          </div>
          <div className="flex items-start gap-2">
            <Target className="w-3.5 h-3.5 text-blue-500 mt-0.5" />
            <div className="flex flex-wrap gap-1">
              {recommendation.keyFocus.map(focus => (
                <span key={focus} className="text-xs px-1.5 py-0.5 bg-blue-50 text-blue-700 rounded">{focus}</span>
              ))}
            </div>
          </div>
        </div>

        <AnimatePresence>
          {expanded && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              className="mt-3 pt-3 border-t border-gray-100 space-y-2">
              <div>
                <p className="text-xs font-semibold text-gray-700 mb-1">💡 Советы:</p>
                <ul className="space-y-1">
                  {recommendation.tips.map((tip, i) => (
                    <li key={i} className="text-xs text-gray-500 flex items-start gap-1">
                      <span className="text-green-500">•</span> {tip}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-amber-50 rounded-lg p-2 mt-2">
                <p className="text-xs text-amber-700">
                  <strong>📌 Важно:</strong> {recommendation.specialNotes}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-50">
          <span className="text-xs text-gray-400">{region.farmsPerKm2} ферм/км²</span>
          <span className="text-xs text-gray-400 flex items-center gap-1">
            {expanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
            Подробнее
          </span>
        </div>
      </div>
    </motion.div>
  );
}

export default App;
