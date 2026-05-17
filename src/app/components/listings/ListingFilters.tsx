import { useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { LAPTOP_BRANDS, RAM_OPTIONS, STORAGE_OPTIONS, CONDITIONS, VIETNAM_CITIES } from '../../../utils/constants';

interface FilterState {
  brands: string[];
  minPrice: string;
  maxPrice: string;
  conditions: string[];
  ram: string[];
  storage: string[];
  locations: string[];
}

interface ListingFiltersProps {
  onFilterChange: (filters: FilterState) => void;
}

export function ListingFilters({ onFilterChange }: ListingFiltersProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [filters, setFilters] = useState<FilterState>({
    brands: [],
    minPrice: '',
    maxPrice: '',
    conditions: [],
    ram: [],
    storage: [],
    locations: []
  });

  const handleFilterChange = (key: keyof FilterState, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const toggleArrayFilter = (key: keyof FilterState, value: string) => {
    const currentArray = filters[key] as string[];
    const newArray = currentArray.includes(value)
      ? currentArray.filter(v => v !== value)
      : [...currentArray, value];
    handleFilterChange(key, newArray);
  };

  const clearFilters = () => {
    const emptyFilters: FilterState = {
      brands: [],
      minPrice: '',
      maxPrice: '',
      conditions: [],
      ram: [],
      storage: [],
      locations: []
    };
    setFilters(emptyFilters);
    onFilterChange(emptyFilters);
  };

  const activeFilterCount = Object.values(filters).filter(v =>
    Array.isArray(v) ? v.length > 0 : v !== ''
  ).length;

  return (
    <div className="bg-white rounded-lg shadow-sm border">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-5 h-5 text-gray-600" />
          <h3 className="font-semibold text-gray-900">Bộ lọc</h3>
          {activeFilterCount > 0 && (
            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
              {activeFilterCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {activeFilterCount > 0 && (
            <button
              onClick={clearFilters}
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              Xóa tất cả
            </button>
          )}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-1 hover:bg-gray-100 rounded"
          >
            <X className={`w-5 h-5 transition-transform ${isOpen ? '' : 'rotate-45'}`} />
          </button>
        </div>
      </div>

      {/* Filters Content */}
      {isOpen && (
        <div className="p-4 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">
          {/* Price Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Khoảng giá</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Từ"
                min={0}
                step={1000000}
                value={filters.minPrice}
                onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                className="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Đến"
                min={0}
                step={1000000}
                value={filters.maxPrice}
                onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                className="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Brands */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Hãng</label>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {LAPTOP_BRANDS.map(brand => (
                <label key={brand} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.brands.includes(brand)}
                    onChange={() => toggleArrayFilter('brands', brand)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{brand}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Condition */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tình trạng</label>
            <div className="space-y-2">
              {CONDITIONS.map(condition => (
                <label key={condition.value} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.conditions.includes(condition.value)}
                    onChange={() => toggleArrayFilter('conditions', condition.value)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{condition.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* RAM */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">RAM</label>
            <div className="grid grid-cols-3 gap-2">
              {RAM_OPTIONS.map(ram => (
                <button
                  key={ram}
                  onClick={() => toggleArrayFilter('ram', ram)}
                  className={`px-3 py-2 text-sm rounded-lg border transition-colors ${
                    filters.ram.includes(ram)
                      ? 'bg-blue-100 border-blue-500 text-blue-700'
                      : 'bg-white border-gray-300 text-gray-700 hover:border-blue-500'
                  }`}
                >
                  {ram}
                </button>
              ))}
            </div>
          </div>

          {/* Storage */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Ổ cứng</label>
            <div className="space-y-2">
              {STORAGE_OPTIONS.map(storage => (
                <label key={storage} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.storage.includes(storage)}
                    onChange={() => toggleArrayFilter('storage', storage)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{storage}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Địa điểm</label>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {VIETNAM_CITIES.map(city => (
                <label key={city} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.locations.includes(city)}
                    onChange={() => toggleArrayFilter('locations', city)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{city}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
