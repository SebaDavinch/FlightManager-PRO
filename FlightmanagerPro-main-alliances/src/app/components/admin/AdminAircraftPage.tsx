import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import {
  Plane,
  Search,
  Filter,
  Fuel,
  Users,
  MapPin,
  DollarSign,
  Calendar,
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  Factory,
  Gauge,
  Eye,
  Edit,
  LayoutGrid,
  List,
} from 'lucide-react';

interface AircraftEntry {
  id: string;
  manufacturer: string;
  model: string;
  seats: number;
  range: number;
  fuelConsumption: number;
  purchasePrice: number;
  leaseCost: number;
  category: string;
  firstFlight: number;
  availableFrom: number;
  availableTo?: number;
  productionStatus: string;
}

// Condensed mock data representing what's in the game
const aircraftDatabase: AircraftEntry[] = [
  { id: 'b737-300', manufacturer: 'Boeing', model: '737-300', seats: 149, range: 4005, fuelConsumption: 5.2, purchasePrice: 35000000, leaseCost: 95000, category: 'narrow-body', firstFlight: 1984, availableFrom: 1984, availableTo: 2000, productionStatus: 'discontinued' },
  { id: 'b737-800', manufacturer: 'Boeing', model: '737-800', seats: 189, range: 5436, fuelConsumption: 5.1, purchasePrice: 106000000, leaseCost: 340000, category: 'narrow-body', firstFlight: 1997, availableFrom: 1998, productionStatus: 'in-production' },
  { id: 'b737max8', manufacturer: 'Boeing', model: '737 MAX 8', seats: 189, range: 6570, fuelConsumption: 4.3, purchasePrice: 121600000, leaseCost: 380000, category: 'narrow-body', firstFlight: 2016, availableFrom: 2017, productionStatus: 'in-production' },
  { id: 'b747-400', manufacturer: 'Boeing', model: '747-400', seats: 416, range: 13450, fuelConsumption: 12.8, purchasePrice: 260000000, leaseCost: 750000, category: 'wide-body', firstFlight: 1988, availableFrom: 1989, availableTo: 2009, productionStatus: 'discontinued' },
  { id: 'b767-300er', manufacturer: 'Boeing', model: '767-300ER', seats: 269, range: 11065, fuelConsumption: 8.2, purchasePrice: 197000000, leaseCost: 580000, category: 'wide-body', firstFlight: 1986, availableFrom: 1988, productionStatus: 'in-production' },
  { id: 'b777-300er', manufacturer: 'Boeing', model: '777-300ER', seats: 396, range: 13649, fuelConsumption: 9.8, purchasePrice: 375000000, leaseCost: 1100000, category: 'wide-body', firstFlight: 2003, availableFrom: 2004, productionStatus: 'in-production' },
  { id: 'b787-9', manufacturer: 'Boeing', model: '787-9', seats: 296, range: 14140, fuelConsumption: 6.5, purchasePrice: 292500000, leaseCost: 850000, category: 'wide-body', firstFlight: 2013, availableFrom: 2014, productionStatus: 'in-production' },
  { id: 'a319', manufacturer: 'Airbus', model: 'A319', seats: 156, range: 6850, fuelConsumption: 4.8, purchasePrice: 92300000, leaseCost: 280000, category: 'narrow-body', firstFlight: 1995, availableFrom: 1996, productionStatus: 'in-production' },
  { id: 'a320neo', manufacturer: 'Airbus', model: 'A320neo', seats: 194, range: 6500, fuelConsumption: 4.0, purchasePrice: 110600000, leaseCost: 350000, category: 'narrow-body', firstFlight: 2014, availableFrom: 2016, productionStatus: 'in-production' },
  { id: 'a321xlr', manufacturer: 'Airbus', model: 'A321XLR', seats: 244, range: 8700, fuelConsumption: 4.5, purchasePrice: 136000000, leaseCost: 420000, category: 'narrow-body', firstFlight: 2022, availableFrom: 2024, productionStatus: 'in-production' },
  { id: 'a330-300', manufacturer: 'Airbus', model: 'A330-300', seats: 335, range: 11750, fuelConsumption: 8.5, purchasePrice: 264200000, leaseCost: 780000, category: 'wide-body', firstFlight: 1992, availableFrom: 1994, productionStatus: 'in-production' },
  { id: 'a340-600', manufacturer: 'Airbus', model: 'A340-600', seats: 380, range: 14600, fuelConsumption: 11.2, purchasePrice: 275000000, leaseCost: 820000, category: 'wide-body', firstFlight: 2001, availableFrom: 2002, availableTo: 2011, productionStatus: 'discontinued' },
  { id: 'a350-900', manufacturer: 'Airbus', model: 'A350-900', seats: 325, range: 15000, fuelConsumption: 7.0, purchasePrice: 317400000, leaseCost: 920000, category: 'wide-body', firstFlight: 2013, availableFrom: 2015, productionStatus: 'in-production' },
  { id: 'a380', manufacturer: 'Airbus', model: 'A380', seats: 555, range: 15200, fuelConsumption: 15.5, purchasePrice: 445600000, leaseCost: 1300000, category: 'wide-body', firstFlight: 2005, availableFrom: 2007, availableTo: 2021, productionStatus: 'discontinued' },
  { id: 'erj-175', manufacturer: 'Embraer', model: 'E175', seats: 88, range: 3704, fuelConsumption: 3.2, purchasePrice: 30100000, leaseCost: 80000, category: 'regional', firstFlight: 2003, availableFrom: 2005, productionStatus: 'in-production' },
  { id: 'erj-195e2', manufacturer: 'Embraer', model: 'E195-E2', seats: 146, range: 4815, fuelConsumption: 3.5, purchasePrice: 65200000, leaseCost: 195000, category: 'regional', firstFlight: 2017, availableFrom: 2019, productionStatus: 'in-production' },
  { id: 'crj-900', manufacturer: 'Bombardier', model: 'CRJ-900', seats: 90, range: 2876, fuelConsumption: 3.0, purchasePrice: 24000000, leaseCost: 65000, category: 'regional', firstFlight: 2001, availableFrom: 2003, availableTo: 2020, productionStatus: 'discontinued' },
  { id: 'atr72-600', manufacturer: 'ATR', model: 'ATR 72-600', seats: 72, range: 1528, fuelConsumption: 1.8, purchasePrice: 27000000, leaseCost: 72000, category: 'turboprop', firstFlight: 2009, availableFrom: 2011, productionStatus: 'in-production' },
];

export function AdminAircraftPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<keyof AircraftEntry>('manufacturer');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterManufacturer, setFilterManufacturer] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');

  const manufacturers = useMemo(() => {
    const set = new Set(aircraftDatabase.map((a) => a.manufacturer));
    return Array.from(set).sort();
  }, []);

  const categories = ['all', 'regional', 'turboprop', 'narrow-body', 'wide-body'];

  const filtered = useMemo(() => {
    return aircraftDatabase
      .filter((a) => {
        const matchSearch =
          a.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
          a.manufacturer.toLowerCase().includes(searchQuery.toLowerCase());
        const matchCat = filterCategory === 'all' || a.category === filterCategory;
        const matchMan = filterManufacturer === 'all' || a.manufacturer === filterManufacturer;
        return matchSearch && matchCat && matchMan;
      })
      .sort((a, b) => {
        const aVal = a[sortField];
        const bVal = b[sortField];
        if (typeof aVal === 'number' && typeof bVal === 'number') {
          return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
        }
        return sortDir === 'asc'
          ? String(aVal).localeCompare(String(bVal))
          : String(bVal).localeCompare(String(aVal));
      });
  }, [searchQuery, sortField, sortDir, filterCategory, filterManufacturer]);

  const toggleSort = (field: keyof AircraftEntry) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'regional': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'turboprop': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'narrow-body': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'wide-body': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getProductionColor = (status: string) => {
    return status === 'in-production'
      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
      : 'bg-gray-500/20 text-gray-400 border-gray-500/30';
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Aircraft', value: aircraftDatabase.length, color: 'cyan' },
          { label: 'In Production', value: aircraftDatabase.filter((a) => a.productionStatus === 'in-production').length, color: 'emerald' },
          { label: 'Manufacturers', value: manufacturers.length, color: 'purple' },
          { label: 'Categories', value: 4, color: 'orange' },
        ].map((stat) => (
          <Card key={stat.label} className="bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-4 text-center">
            <div className={`text-2xl font-bold text-${stat.color}-400`}>{stat.value}</div>
            <div className="text-xs text-gray-500 mt-1">{stat.label}</div>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search aircraft model or manufacturer..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-11 bg-[#141927]/50 border-[#1a1f2e] text-white placeholder:text-gray-500"
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          {categories.map((cat) => (
            <Button
              key={cat}
              variant="outline"
              size="sm"
              onClick={() => setFilterCategory(cat)}
              className={`border-[#1a1f2e] capitalize ${filterCategory === cat ? 'bg-cyan-500/10 border-cyan-500/50 text-cyan-400' : 'text-gray-400 hover:border-gray-600'}`}
            >
              {cat === 'all' ? 'All Types' : cat}
            </Button>
          ))}
        </div>

        <div className="flex gap-2">
          {['all', ...manufacturers].map((man) => (
            <Button
              key={man}
              variant="outline"
              size="sm"
              onClick={() => setFilterManufacturer(man)}
              className={`border-[#1a1f2e] ${filterManufacturer === man ? 'bg-cyan-500/10 border-cyan-500/50 text-cyan-400' : 'text-gray-400 hover:border-gray-600'}`}
            >
              {man === 'all' ? 'All OEM' : man}
            </Button>
          ))}
        </div>
      </div>

      {/* Table View */}
      <Card className="bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#1a1f2e]">
                {[
                  { key: 'manufacturer', label: 'Manufacturer' },
                  { key: 'model', label: 'Model' },
                  { key: 'category', label: 'Category' },
                  { key: 'seats', label: 'Seats' },
                  { key: 'range', label: 'Range (km)' },
                  { key: 'fuelConsumption', label: 'Fuel (kg/km)' },
                  { key: 'purchasePrice', label: 'Price' },
                  { key: 'leaseCost', label: 'Lease/mo' },
                  { key: 'firstFlight', label: 'First Flight' },
                  { key: 'productionStatus', label: 'Status' },
                ].map((col) => (
                  <th
                    key={col.key}
                    className="text-left px-4 py-3 text-xs text-gray-400 cursor-pointer hover:text-cyan-400 transition-colors select-none"
                    onClick={() => toggleSort(col.key as keyof AircraftEntry)}
                  >
                    <div className="flex items-center gap-1">
                      {col.label}
                      {sortField === col.key && (
                        sortDir === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((aircraft, index) => (
                <motion.tr
                  key={aircraft.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.02 }}
                  className="border-b border-[#1a1f2e]/50 hover:bg-[#141927]/50 transition-colors"
                >
                  <td className="px-4 py-3 text-sm text-gray-300">{aircraft.manufacturer}</td>
                  <td className="px-4 py-3">
                    <span className="text-sm font-bold text-white">{aircraft.model}</span>
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={`${getCategoryColor(aircraft.category)} border text-xs capitalize`}>
                      {aircraft.category}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-300">{aircraft.seats}</td>
                  <td className="px-4 py-3 text-sm text-gray-300">{aircraft.range.toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm text-gray-300">{aircraft.fuelConsumption}</td>
                  <td className="px-4 py-3 text-sm text-emerald-400 font-medium">
                    ${(aircraft.purchasePrice / 1_000_000).toFixed(1)}M
                  </td>
                  <td className="px-4 py-3 text-sm text-cyan-400">
                    ${(aircraft.leaseCost / 1000).toFixed(0)}K
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-300">{aircraft.firstFlight}</td>
                  <td className="px-4 py-3">
                    <Badge className={`${getProductionColor(aircraft.productionStatus)} border text-xs`}>
                      {aircraft.productionStatus === 'in-production' ? 'Active' : 'Ended'}
                    </Badge>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12">
            <Plane className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">No aircraft found</p>
          </div>
        )}

        <div className="px-4 py-3 border-t border-[#1a1f2e] text-xs text-gray-500">
          Showing {filtered.length} of {aircraftDatabase.length} aircraft
        </div>
      </Card>
    </div>
  );
}
