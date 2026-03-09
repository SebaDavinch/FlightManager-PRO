import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  Search,
  Filter,
  Calendar,
  Plane,
  TrendingUp,
  Factory,
  MapPin,
  Users,
  Gauge,
  DollarSign,
  Info,
  CheckCircle2,
  XCircle,
  Clock,
} from 'lucide-react';
import {
  allAircraftDatabase,
  getAllManufacturers,
  getAllCategories,
  getAircraftAvailableInYear,
} from '../data/aircraftExplorerData';
import { Aircraft } from '../data/gameData';

export function AircraftExplorer() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedManufacturer, setSelectedManufacturer] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedYear, setSelectedYear] = useState<number>(2024);
  const [productionFilter, setProductionFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('year-asc');

  const manufacturers = useMemo(() => getAllManufacturers(), []);
  const categories = useMemo(() => getAllCategories(), []);

  // Фильтрация и сортировка
  const filteredAircraft = useMemo(() => {
    let filtered = allAircraftDatabase;

    // Поиск
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        a =>
          a.manufacturer.toLowerCase().includes(query) ||
          a.model.toLowerCase().includes(query)
      );
    }

    // Производитель
    if (selectedManufacturer !== 'all') {
      filtered = filtered.filter(a => a.manufacturer === selectedManufacturer);
    }

    // Категория
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(a => a.category === selectedCategory);
    }

    // Статус производства
    if (productionFilter !== 'all') {
      filtered = filtered.filter(a => a.productionStatus === productionFilter);
    }

    // Год доступности
    if (selectedYear > 0) {
      filtered = filtered.filter(a => {
        const availableFrom = a.availableFrom || a.firstFlight || 0;
        const availableTo = a.availableTo || 9999;
        return selectedYear >= availableFrom && selectedYear <= availableTo;
      });
    }

    // Сортировка
    switch (sortBy) {
      case 'year-asc':
        filtered.sort((a, b) => (a.firstFlight || 0) - (b.firstFlight || 0));
        break;
      case 'year-desc':
        filtered.sort((a, b) => (b.firstFlight || 0) - (a.firstFlight || 0));
        break;
      case 'price-asc':
        filtered.sort((a, b) => a.purchasePrice - b.purchasePrice);
        break;
      case 'price-desc':
        filtered.sort((a, b) => b.purchasePrice - a.purchasePrice);
        break;
      case 'seats-asc':
        filtered.sort((a, b) => a.seats - b.seats);
        break;
      case 'seats-desc':
        filtered.sort((a, b) => b.seats - a.seats);
        break;
      case 'range-desc':
        filtered.sort((a, b) => b.range - a.range);
        break;
      default:
        break;
    }

    return filtered;
  }, [searchQuery, selectedManufacturer, selectedCategory, productionFilter, selectedYear, sortBy]);

  const stats = useMemo(() => {
    return {
      total: allAircraftDatabase.length,
      active: allAircraftDatabase.filter(a => a.productionStatus === 'active').length,
      discontinued: allAircraftDatabase.filter(a => a.productionStatus === 'discontinued').length,
      availableNow: getAircraftAvailableInYear(selectedYear).length,
    };
  }, [selectedYear]);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'narrow-body':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'wide-body':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'regional':
        return 'bg-green-500/10 text-green-400 border-green-500/20';
      case 'long-haul':
        return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
      default:
        return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  const getManufacturerGradient = (manufacturer: string) => {
    const gradients: Record<string, string> = {
      'Boeing': 'from-blue-500 via-blue-600 to-cyan-600',
      'Airbus': 'from-cyan-500 via-teal-600 to-blue-600',
      'Embraer': 'from-purple-500 via-purple-600 to-pink-600',
      'Bombardier': 'from-orange-500 via-red-600 to-pink-600',
      'McDonnell Douglas': 'from-red-500 via-orange-600 to-yellow-600',
      'ATR': 'from-green-500 via-emerald-600 to-teal-600',
      'COMAC': 'from-red-500 via-yellow-600 to-red-600',
      'Sukhoi': 'from-blue-500 via-white to-red-600',
    };
    return gradients[manufacturer] || 'from-gray-500 via-gray-600 to-slate-600';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Aircraft Explorer</h1>
        <p className="text-gray-400">
          Explore all {allAircraftDatabase.length} aircraft models with their availability timelines
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-[#0a0d14] via-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-5 hover:border-cyan-500/40 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400 mb-1">Total Aircraft</p>
              <p className="text-3xl font-bold text-white">{stats.total}</p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Plane className="w-7 h-7 text-white" />
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-[#0a0d14] via-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-5 hover:border-emerald-500/40 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400 mb-1">In Production</p>
              <p className="text-3xl font-bold text-emerald-400">{stats.active}</p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <CheckCircle2 className="w-7 h-7 text-white" />
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-[#0a0d14] via-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-5 hover:border-red-500/40 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400 mb-1">Discontinued</p>
              <p className="text-3xl font-bold text-red-400">{stats.discontinued}</p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-500 to-orange-600 flex items-center justify-center shadow-lg shadow-red-500/20">
              <XCircle className="w-7 h-7 text-white" />
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-[#0a0d14] via-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-5 hover:border-amber-500/40 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400 mb-1">Available in {selectedYear}</p>
              <p className="text-3xl font-bold text-amber-400">{stats.availableNow}</p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <Calendar className="w-7 h-7 text-white" />
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-gradient-to-br from-[#0a0d14] via-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-6">
        <div className="space-y-4">
          {/* Search & Year */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                placeholder="Search by manufacturer or model..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-10 bg-[#141927] border-[#1a1f2e] text-white placeholder:text-gray-500"
              />
            </div>

            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                type="number"
                placeholder="Filter by year..."
                value={selectedYear || ''}
                onChange={e => setSelectedYear(parseInt(e.target.value) || 0)}
                className="pl-10 bg-[#141927] border-[#1a1f2e] text-white placeholder:text-gray-500"
                min="1980"
                max="2030"
              />
            </div>
          </div>

          {/* Manufacturer Filter */}
          <div>
            <p className="text-sm text-gray-400 mb-2 flex items-center gap-2">
              <Factory className="w-4 h-4" />
              Manufacturer
            </p>
            <Tabs value={selectedManufacturer} onValueChange={setSelectedManufacturer}>
              <TabsList className="bg-[#0a0d14] border border-[#1a1f2e] flex-wrap h-auto">
                <TabsTrigger value="all" className="data-[state=active]:bg-cyan-600">
                  All
                </TabsTrigger>
                {manufacturers.map(manufacturer => (
                  <TabsTrigger
                    key={manufacturer}
                    value={manufacturer}
                    className="data-[state=active]:bg-cyan-600"
                  >
                    {manufacturer}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          {/* Category & Production Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-400 mb-2 flex items-center gap-2">
                <Filter className="w-4 h-4" />
                Category
              </p>
              <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
                <TabsList className="bg-[#0a0d14] border border-[#1a1f2e]">
                  <TabsTrigger value="all" className="data-[state=active]:bg-cyan-600">
                    All
                  </TabsTrigger>
                  <TabsTrigger value="narrow-body" className="data-[state=active]:bg-blue-600">
                    Narrow
                  </TabsTrigger>
                  <TabsTrigger value="wide-body" className="data-[state=active]:bg-purple-600">
                    Wide
                  </TabsTrigger>
                  <TabsTrigger value="regional" className="data-[state=active]:bg-green-600">
                    Regional
                  </TabsTrigger>
                  <TabsTrigger value="long-haul" className="data-[state=active]:bg-orange-600">
                    Long-Haul
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <div>
              <p className="text-sm text-gray-400 mb-2 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Production Status
              </p>
              <Tabs value={productionFilter} onValueChange={setProductionFilter}>
                <TabsList className="bg-[#0a0d14] border border-[#1a1f2e]">
                  <TabsTrigger value="all" className="data-[state=active]:bg-cyan-600">
                    All
                  </TabsTrigger>
                  <TabsTrigger value="active" className="data-[state=active]:bg-emerald-600">
                    Active
                  </TabsTrigger>
                  <TabsTrigger value="discontinued" className="data-[state=active]:bg-red-600">
                    Discontinued
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>

          {/* Sort */}
          <div>
            <p className="text-sm text-gray-400 mb-2 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Sort By
            </p>
            <Tabs value={sortBy} onValueChange={setSortBy}>
              <TabsList className="bg-[#0a0d14] border border-[#1a1f2e] flex-wrap h-auto">
                <TabsTrigger value="year-asc" className="data-[state=active]:bg-cyan-600">
                  Year ↑
                </TabsTrigger>
                <TabsTrigger value="year-desc" className="data-[state=active]:bg-cyan-600">
                  Year ↓
                </TabsTrigger>
                <TabsTrigger value="price-asc" className="data-[state=active]:bg-cyan-600">
                  Price ↑
                </TabsTrigger>
                <TabsTrigger value="price-desc" className="data-[state=active]:bg-cyan-600">
                  Price ↓
                </TabsTrigger>
                <TabsTrigger value="seats-asc" className="data-[state=active]:bg-cyan-600">
                  Seats ↑
                </TabsTrigger>
                <TabsTrigger value="seats-desc" className="data-[state=active]:bg-cyan-600">
                  Seats ↓
                </TabsTrigger>
                <TabsTrigger value="range-desc" className="data-[state=active]:bg-cyan-600">
                  Range ↓
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>
      </Card>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-gray-400">
          Showing <span className="text-white font-semibold">{filteredAircraft.length}</span> aircraft
        </p>
        {filteredAircraft.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSearchQuery('');
              setSelectedManufacturer('all');
              setSelectedCategory('all');
              setProductionFilter('all');
              setSelectedYear(2024);
            }}
            className="border-[#1a1f2e] hover:bg-[#141927]"
          >
            Clear Filters
          </Button>
        )}
      </div>

      {/* Aircraft Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredAircraft.map((aircraft, index) => (
            <AircraftExplorerCard
              key={aircraft.id}
              aircraft={aircraft}
              index={index}
              getManufacturerGradient={getManufacturerGradient}
              getCategoryColor={getCategoryColor}
            />
          ))}
        </AnimatePresence>
      </div>

      {filteredAircraft.length === 0 && (
        <Card className="bg-gradient-to-br from-[#0a0d14] via-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-12">
          <div className="text-center">
            <Plane className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">No aircraft found</h3>
            <p className="text-gray-400">Try adjusting your filters</p>
          </div>
        </Card>
      )}
    </div>
  );
}

interface AircraftExplorerCardProps {
  aircraft: Aircraft;
  index: number;
  getManufacturerGradient: (manufacturer: string) => string;
  getCategoryColor: (category: string) => string;
}

// Aircraft photo mapping by model keyword / manufacturer
const AIRCRAFT_PHOTOS: Record<string, string> = {
  '737': 'https://images.unsplash.com/photo-1716918267727-77868e4abafa?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxCb2VpbmclMjA3MzclMjBjb21tZXJjaWFsJTIwYWlycGxhbmUlMjBmbHlpbmd8ZW58MXx8fHwxNzcyNTUxNzMxfDA&ixlib=rb-4.1.0&q=80&w=1080',
  '747': 'https://images.unsplash.com/photo-1703595614892-514be6bc6f74?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxCb2VpbmclMjA3NDclMjBqdW1ibyUyMGpldCUyMGFpcnBsYW5lfGVufDF8fHx8MTc3MjU1MTczNHww&ixlib=rb-4.1.0&q=80&w=1080',
  '757': 'https://images.unsplash.com/photo-1716918267727-77868e4abafa?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxCb2VpbmclMjA3MzclMjBjb21tZXJjaWFsJTIwYWlycGxhbmUlMjBmbHlpbmd8ZW58MXx8fHwxNzcyNTUxNzMxfDA&ixlib=rb-4.1.0&q=80&w=1080',
  '767': 'https://images.unsplash.com/photo-1682380116425-f103d66c5cf1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxCb2VpbmclMjA3NzclMjB3aWRlYm9keSUyMGFpcnBsYW5lfGVufDF8fHx8MTc3MjU1MTczMXww&ixlib=rb-4.1.0&q=80&w=1080',
  '777': 'https://images.unsplash.com/photo-1682380116425-f103d66c5cf1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxCb2VpbmclMjA3NzclMjB3aWRlYm9keSUyMGFpcnBsYW5lfGVufDF8fHx8MTc3MjU1MTczMXww&ixlib=rb-4.1.0&q=80&w=1080',
  '787': 'https://images.unsplash.com/photo-1567446188702-dcdff3690c76?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxCb2VpbmclMjA3ODclMjBEcmVhbWxpbmVyJTIwYWlycGxhbmV8ZW58MXx8fHwxNzcyNTUxNzMyfDA&ixlib=rb-4.1.0&q=80&w=1080',
  'A31': 'https://images.unsplash.com/photo-1685873781066-7158776983ca?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxBaXJidXMlMjBBMzIwJTIwY29tbWVyY2lhbCUyMGFpcmNyYWZ0fGVufDF8fHx8MTc3MjU1MTczMXww&ixlib=rb-4.1.0&q=80&w=1080',
  'A32': 'https://images.unsplash.com/photo-1685873781066-7158776983ca?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxBaXJidXMlMjBBMzIwJTIwY29tbWVyY2lhbCUyMGFpcmNyYWZ0fGVufDF8fHx8MTc3MjU1MTczMXww&ixlib=rb-4.1.0&q=80&w=1080',
  'A33': 'https://images.unsplash.com/photo-1769723417984-6e98fc314c1e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxBaXJidXMlMjBBMzUwJTIwbW9kZXJuJTIwYWlycGxhbmV8ZW58MXx8fHwxNzcyNTUxNzM0fDA&ixlib=rb-4.1.0&q=80&w=1080',
  'A34': 'https://images.unsplash.com/photo-1769723417984-6e98fc314c1e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxBaXJidXMlMjBBMzUwJTIwbW9kZXJuJTIwYWlycGxhbmV8ZW58MXx8fHwxNzcyNTUxNzM0fDA&ixlib=rb-4.1.0&q=80&w=1080',
  'A35': 'https://images.unsplash.com/photo-1769723417984-6e98fc314c1e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxBaXJidXMlMjBBMzUwJTIwbW9kZXJuJTIwYWlycGxhbmV8ZW58MXx8fHwxNzcyNTUxNzM0fDA&ixlib=rb-4.1.0&q=80&w=1080',
  'A38': 'https://images.unsplash.com/photo-1559192802-70f9a40125db?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxBaXJidXMlMjBBMzgwJTIwbGFyZ2UlMjBhaXJwbGFuZXxlbnwxfHx8fDE3NzI1NTE3MzJ8MA&ixlib=rb-4.1.0&q=80&w=1080',
  'A22': 'https://images.unsplash.com/photo-1685873781066-7158776983ca?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxBaXJidXMlMjBBMzIwJTIwY29tbWVyY2lhbCUyMGFpcmNyYWZ0fGVufDF8fHx8MTc3MjU1MTczMXww&ixlib=rb-4.1.0&q=80&w=1080',
};

const MANUFACTURER_PHOTOS: Record<string, string> = {
  'Boeing': 'https://images.unsplash.com/photo-1716918267727-77868e4abafa?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxCb2VpbmclMjA3MzclMjBjb21tZXJjaWFsJTIwYWlycGxhbmUlMjBmbHlpbmd8ZW58MXx8fHwxNzcyNTUxNzMxfDA&ixlib=rb-4.1.0&q=80&w=1080',
  'Airbus': 'https://images.unsplash.com/photo-1685873781066-7158776983ca?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxBaXJidXMlMjBBMzIwJTIwY29tbWVyY2lhbCUyMGFpcmNyYWZ0fGVufDF8fHx8MTc3MjU1MTczMXww&ixlib=rb-4.1.0&q=80&w=1080',
  'Embraer': 'https://images.unsplash.com/photo-1734750026662-dc763f0f95ae?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxFbWJyYWVyJTIwcmVnaW9uYWwlMjBqZXQlMjBhaXJwbGFuZXxlbnwxfHx8fDE3NzI1NTE3MzN8MA&ixlib=rb-4.1.0&q=80&w=1080',
  'Bombardier': 'https://images.unsplash.com/photo-1704874841992-d15f1dc0fbf8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxCb21iYXJkaWVyJTIwQ1JKJTIwcmVnaW9uYWwlMjBhaXJjcmFmdHxlbnwxfHx8fDE3NzI1NTE3MzN8MA&ixlib=rb-4.1.0&q=80&w=1080',
  'McDonnell Douglas': 'https://images.unsplash.com/photo-1672136882892-4758ddd19826?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxNY0Rvbm5lbGwlMjBEb3VnbGFzJTIwTUQtMTElMjBhaXJwbGFuZXxlbnwxfHx8fDE3NzI1NTE3NTZ8MA&ixlib=rb-4.1.0&q=80&w=1080',
  'ATR': 'https://images.unsplash.com/photo-1706723532458-392730ad1277?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxBVFIlMjB0dXJib3Byb3AlMjBhaXJwbGFuZXxlbnwxfHx8fDE3NzI1NTE3MzR8MA&ixlib=rb-4.1.0&q=80&w=1080',
  'Sukhoi': 'https://images.unsplash.com/photo-1612277655063-8b4c77c5cb02?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxTdWtob2klMjBTdXBlcmpldCUyMGFpcnBsYW5lfGVufDF8fHx8MTc3MjU1MTczNXww&ixlib=rb-4.1.0&q=80&w=1080',
};

const DEFAULT_AIRCRAFT_PHOTO = 'https://images.unsplash.com/photo-1768117006106-7bbcbeae54a2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb21tZXJjaWFsJTIwYWlycGxhbmUlMjBzdW5zZXQlMjBza3l8ZW58MXx8fHwxNzcyNTUxNzU2fDA&ixlib=rb-4.1.0&q=80&w=1080';

function getAircraftPhoto(model: string, manufacturer: string): string {
  // Try model-specific match first (e.g. "737-800" -> match "737")
  for (const key of Object.keys(AIRCRAFT_PHOTOS)) {
    if (model.includes(key)) return AIRCRAFT_PHOTOS[key];
  }
  // Fallback to manufacturer
  return MANUFACTURER_PHOTOS[manufacturer] || DEFAULT_AIRCRAFT_PHOTO;
}

const AircraftExplorerCard = React.forwardRef<HTMLDivElement, AircraftExplorerCardProps>(({
  aircraft,
  index,
  getManufacturerGradient,
  getCategoryColor,
}, ref) => {
  const isActive = aircraft.productionStatus === 'active';
  const availableFrom = aircraft.availableFrom || aircraft.firstFlight || 0;
  const availableTo = aircraft.availableTo;

  return (
    <motion.div
      ref={ref}
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.2, delay: index * 0.02 }}
    >
      <Card className="group relative bg-gradient-to-br from-[#0a0d14] via-[#0f1420] to-[#0a0d14] border-[#1a1f2e] overflow-hidden hover:border-cyan-500/40 transition-all duration-300">
        {/* Aircraft Photo Background */}
        <div className="absolute inset-0">
          <img
            src={getAircraftPhoto(aircraft.model, aircraft.manufacturer)}
            alt=""
            className="w-full h-full object-cover opacity-20 group-hover:opacity-30 transition-opacity duration-500 group-hover:scale-105 transform transition-transform"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0d14] via-[#0a0d14]/80 to-[#0a0d14]/40" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0d14]/60 to-transparent" />
        </div>

        <div className="relative p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div
                className={`inline-block px-3 py-1 rounded-full bg-gradient-to-r ${getManufacturerGradient(
                  aircraft.manufacturer
                )} text-white text-xs font-bold mb-2 shadow-lg`}
              >
                {aircraft.manufacturer}
              </div>
              <h3 className="text-xl font-bold text-white mb-1">{aircraft.model}</h3>
              <Badge className={`${getCategoryColor(aircraft.category)} border text-xs`}>
                {aircraft.category}
              </Badge>
            </div>

            <div className="flex flex-col items-end gap-2">
              {isActive ? (
                <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  Active
                </Badge>
              ) : (
                <Badge className="bg-red-500/10 text-red-400 border-red-500/20">
                  <XCircle className="w-3 h-3 mr-1" />
                  Discontinued
                </Badge>
              )}
            </div>
          </div>

          {/* Timeline */}
          <div className="mb-4 p-3 rounded-xl bg-gradient-to-r from-cyan-500/5 via-blue-500/5 to-cyan-500/5 border border-cyan-500/20">
            <div className="flex items-center gap-2 mb-1">
              <Calendar className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-semibold text-cyan-300">Availability Timeline</span>
            </div>
            <p className="text-sm font-bold text-white">
              {availableFrom} {availableTo ? `- ${availableTo}` : '- Present'}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              First Flight: {aircraft.firstFlight || 'N/A'}
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="p-3 rounded-xl bg-[#141927]/50 border border-[#1a1f2e]">
              <div className="flex items-center gap-2 mb-1">
                <Users className="w-4 h-4 text-violet-400" />
                <span className="text-xs text-gray-400">Seats</span>
              </div>
              <p className="text-lg font-bold text-white">{aircraft.seats}</p>
            </div>

            <div className="p-3 rounded-xl bg-[#141927]/50 border border-[#1a1f2e]">
              <div className="flex items-center gap-2 mb-1">
                <MapPin className="w-4 h-4 text-sky-400" />
                <span className="text-xs text-gray-400">Range</span>
              </div>
              <p className="text-lg font-bold text-white">{aircraft.range.toLocaleString()} km</p>
            </div>

            <div className="p-3 rounded-xl bg-[#141927]/50 border border-[#1a1f2e]">
              <div className="flex items-center gap-2 mb-1">
                <Gauge className="w-4 h-4 text-amber-400" />
                <span className="text-xs text-gray-400">Fuel</span>
              </div>
              <p className="text-lg font-bold text-white">${aircraft.fuelConsumption}/km</p>
            </div>

            <div className="p-3 rounded-xl bg-[#141927]/50 border border-[#1a1f2e]">
              <div className="flex items-center gap-2 mb-1">
                <DollarSign className="w-4 h-4 text-emerald-400" />
                <span className="text-xs text-gray-400">Price</span>
              </div>
              <p className="text-sm font-bold text-white">
                ${(aircraft.purchasePrice / 1000000).toFixed(0)}M
              </p>
            </div>
          </div>

          {/* Lease Info */}
          {aircraft.leaseCost && (
            <div className="p-3 rounded-xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20">
              <div className="flex items-center justify-between">
                <span className="text-xs text-purple-300">Monthly Lease</span>
                <span className="text-sm font-bold text-white">
                  ${aircraft.leaseCost.toLocaleString()}
                </span>
              </div>
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
});

AircraftExplorerCard.displayName = 'AircraftExplorerCard';