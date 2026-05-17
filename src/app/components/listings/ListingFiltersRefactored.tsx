import React, { useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { LAPTOP_BRANDS, RAM_OPTIONS, STORAGE_OPTIONS, CONDITIONS, VIETNAM_CITIES } from '../../../utils/constants';
import { FilterParams } from '../../../utils/filterUtils';

interface FilterSectionProps {
  label: string;
  children: React.ReactNode;
}

function FilterSection({ label, children }: FilterSectionProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      {children}
    </div>
  );
}

interface FilterCheckboxProps {
  label: string;
  checked: boolean;
  onChange: () => void;
}

function FilterCheckbox({ label, checked, onChange }: FilterCheckboxProps) {
  return (
    <label className="flex items-center gap-2 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
      />
      <span className="text-sm text-gray-700">{label}</span>
    </label>
  );
}

interface FilterButtonProps {
  label: string;
  selected: boolean;
  onClick: () => void;
}

function FilterButton({ label, selected, onClick }: FilterButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-2 text-sm rounded-lg border transition-colors ${
        selected
          ? 'bg-blue-100 border-blue-500 text-blue-700'
          : 'bg-white border-gray-300 text-gray-700 hover:border-blue-500'
      }`}
    >
      {label}
    </button>
  );
}

interface PriceRangeInputProps {
  minPrice: string;
  maxPrice: string;
  onMinChange: (value: string) => void;
  onMaxChange: (value: string) => void;
}

function PriceRangeInput({ minPrice, maxPrice, onMinChange, onMaxChange }: PriceRangeInputProps) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <input
        type="number"
        placeholder="Từ"
        min={0}
        step={1000000}
        value={minPrice}
        onChange={(e) => onMinChange(e.target.value)}
        className="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <input
        type="number"
        placeholder="Đến"
        min={0}
        step={1000000}
        value={maxPrice}
        onChange={(e) => onMaxChange(e.target.value)}
        className="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  );
}

interface ListingFiltersProps {
  filters: FilterParams;
  activeFilterCount: number;
  onFilterChange: (filters: FilterParams) => void;
  onClearFilters: () => void;
}

export function ListingFilters({
  filters,
  activeFilterCount,
  onFilterChange,
  onClearFilters,
}: ListingFiltersProps) {
  const [isOpen, setIsOpen] = useState(true);

  const handleFilterChange = (key: keyof FilterParams, value: any) => {
    const newFilters = { ...filters, [key]: value };
    onFilterChange(newFilters);
  };

  const toggleArrayFilter = (key: keyof FilterParams, value: string) => {
    const currentArray = (filters[key] as string[]) || [];
    const newArray = currentArray.includes(value)
      ? currentArray.filter(v => v !== value)
      : [...currentArray, value];
    handleFilterChange(key, newArray);
  };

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
              onClick={onClearFilters}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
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
          <FilterSection label="Khoảng giá">
            <PriceRangeInput
              minPrice={String(filters.minPrice || '')}
              maxPrice={String(filters.maxPrice || '')}
              onMinChange={(value) => handleFilterChange('minPrice', value ? Number(value) : undefined)}
              onMaxChange={(value) => handleFilterChange('maxPrice', value ? Number(value) : undefined)}
            />
          </FilterSection>

          {/* Brands */}
          <FilterSection label="Hãng">
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {LAPTOP_BRANDS.map(brand => (
                <FilterCheckbox
                  key={brand}
                  label={brand}
                  checked={(filters.brands || []).includes(brand)}
                  onChange={() => toggleArrayFilter('brands', brand)}
                />
              ))}
            </div>
          </FilterSection>

          {/* Condition */}
          <FilterSection label="Tình trạng">
            <div className="space-y-2">
              {CONDITIONS.map(condition => (
                <FilterCheckbox
                  key={condition.value}
                  label={condition.label}
                  checked={(filters.conditions || []).includes(condition.value)}
                  onChange={() => toggleArrayFilter('conditions', condition.value)}
                />
              ))}
            </div>
          </FilterSection>

          {/* RAM */}
          <FilterSection label="RAM">
            <div className="grid grid-cols-3 gap-2">
              {RAM_OPTIONS.map(ram => (
                <FilterButton
                  key={ram}
                  label={ram}
                  selected={(filters.ram || []).includes(ram)}
                  onClick={() => toggleArrayFilter('ram', ram)}
                />
              ))}
            </div>
          </FilterSection>

          {/* Storage */}
          <FilterSection label="Ổ cứng">
            <div className="space-y-2">
              {STORAGE_OPTIONS.map(storage => (
                <FilterCheckbox
                  key={storage}
                  label={storage}
                  checked={(filters.storage || []).includes(storage)}
                  onChange={() => toggleArrayFilter('storage', storage)}
                />
              ))}
            </div>
          </FilterSection>

          {/* Location */}
          <FilterSection label="Địa điểm">
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {VIETNAM_CITIES.map(city => (
                <FilterCheckbox
                  key={city}
                  label={city}
                  checked={(filters.locations || []).includes(city)}
                  onChange={() => toggleArrayFilter('locations', city)}
                />
              ))}
            </div>
          </FilterSection>
        </div>
      )}
    </div>
  );
}
