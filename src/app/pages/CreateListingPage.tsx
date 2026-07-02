import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Upload, X } from 'lucide-react';
import { toast } from 'sonner';
import {
  CPU_TYPES,
  RAM_OPTIONS,
  STORAGE_OPTIONS,
  GPU_OPTIONS,
  SCREEN_SIZES,
  CONDITIONS
} from '../../utils/constants';
import { listingService, OptionResponse } from '../../services/listingService';
import AiPriceSuggestion from '../components/AiPriceSuggestion';

// Định nghĩa kiểu dữ liệu cho API Tỉnh/Thành
type LocationOption = {
  code: number;
  name: string;
};

const CPU_LIST = [
  // Cổ / Cũ
  'Intel Core i3-2310M',
  'Intel Core i3-3110M',
  'Intel Core i3-3220M',
  'Intel Core i5-2410M',
  'Intel Core i5-2430M',
  'Intel Core i5-2520M',
  'Intel Core i5-3210M',
  'Intel Core i5-3320M',
  'Intel Core i7-2620M',
  'Intel Core i7-3520M',
  'Intel Core i7-3610QM',
  // Thế hệ 4 - 5 (Haswell / Broadwell)
  'Intel Core i5-4200U',
  'Intel Core i5-4300U',
  'Intel Core i7-4600U',
  'Intel Core i7-4700HQ',
  'Intel Core i5-5200U',
  'Intel Core i7-5500U',
  // Thế hệ 6 - 7 - 8 (Skylake / Kaby Lake / Coffee Lake)
  'Intel Core i5-6200U',
  'Intel Core i7-6500U',
  'Intel Core i5-7200U',
  'Intel Core i7-7500U',
  'Intel Core i7-7700HQ',
  'Intel Core i5-8250U',
  'Intel Core i5-8350U',
  'Intel Core i7-8550U',
  'Intel Core i7-8750H',
  // Thế hệ 10 - 11 (Comet Lake / Ice Lake / Tiger Lake)
  'Intel Core i3-10110U',
  'Intel Core i5-10210U',
  'Intel Core i7-10510U',
  'Intel Core i5-10300H',
  'Intel Core i7-10750H',
  'Intel Core i5-1135G7',
  'Intel Core i7-1165G7',
  'Intel Core i5-11400H',
  'Intel Core i7-11800H',
  // Thế hệ 12 - 13 - 14 (Alder Lake / Raptor Lake)
  'Intel Core i5-1235U',
  'Intel Core i5-1240P',
  'Intel Core i5-12500H',
  'Intel Core i7-1260P',
  'Intel Core i7-12700H',
  'Intel Core i5-1335U',
  'Intel Core i5-1340P',
  'Intel Core i5-13500H',
  'Intel Core i7-1360P',
  'Intel Core i7-13700H',
  'Intel Core i9-13900H',
  'Intel Core i7-14700HX',
  'Intel Core i9-14900HX',
  // Intel Core Ultra (Thế hệ mới)
  'Intel Core Ultra 5-125H',
  'Intel Core Ultra 7-155H',
  'Intel Core Ultra 9-185H',
  // AMD Ryzen U / HS / HX Series
  'AMD Ryzen 3 3200U',
  'AMD Ryzen 5 3500U',
  'AMD Ryzen 5 4500U',
  'AMD Ryzen 7 4700U',
  'AMD Ryzen 5 5500U',
  'AMD Ryzen 5 5600H',
  'AMD Ryzen 7 5700U',
  'AMD Ryzen 7 5800H',
  'AMD Ryzen 5 6600U',
  'AMD Ryzen 7 6800U',
  'AMD Ryzen 7 6800H',
  'AMD Ryzen 5 7530U',
  'AMD Ryzen 7 7730U',
  'AMD Ryzen 5 7640HS',
  'AMD Ryzen 7 7840HS',
  'AMD Ryzen 9 7940HS',
  'AMD Ryzen 7 8840HS',
  // Apple Silicon
  'Apple M1',
  'Apple M1 Pro',
  'Apple M1 Max',
  'Apple M2',
  'Apple M2 Pro',
  'Apple M2 Max',
  'Apple M3',
  'Apple M3 Pro',
  'Apple M3 Max',
  'Apple M4',
  'Apple M4 Pro',
  'Apple M4 Max',
  // Snapdragon
  'Snapdragon X Plus X1P-64-100',
  'Snapdragon X Elite X1E-78-100',
  'Snapdragon X Elite X1E-84-100'
];


const RAM_LIST = [
  '4 GB',
  '8 GB',
  '12 GB',
  '16 GB',
  '24 GB',
  '32 GB',
  '48 GB',
  '64 GB',
  '96 GB',
  '128 GB'
];

const STORAGE_LIST = [
  '128 GB SSD',
  '256 GB SSD',
  '512 GB SSD',
  '1 TB SSD',
  '2 TB SSD',
  '4 TB SSD',
  '500 GB HDD',
  '1 TB HDD'
];

const SCREEN_LIST = [
  '11.6 inch',
  '12.5 inch',
  '13.3 inch',
  '13.4 inch',
  '13.6 inch',
  '14.0 inch',
  '14.2 inch',
  '14.5 inch',
  '15.4 inch',
  '15.6 inch',
  '16.0 inch',
  '16.2 inch',
  '17.3 inch'
];

const GPU_LIST = [
  'Intel Iris Xe Graphics',
  'Intel UHD Graphics',
  'AMD Radeon 780M',
  'AMD Radeon Graphics',
  'Apple M1 8-Core GPU',
  'Apple M2 10-Core GPU',
  'Apple M3 10-Core GPU',
  'NVIDIA GeForce GTX 1650',
  'NVIDIA GeForce RTX 3050',
  'NVIDIA GeForce RTX 4050',
  'NVIDIA GeForce RTX 4060',
  'NVIDIA GeForce RTX 4070',
  'NVIDIA GeForce RTX 4085',
  'NVIDIA GeForce RTX 4090'
];

const BATTERY_LIST = [
  'Hỏng pin / Chai pin',
  'Khoảng 15 - 30 phút',
  'Dưới 1 giờ',
  '1 - 2 giờ',
  '2 - 3 giờ',
  '3 - 4 giờ',
  '4 - 6 giờ',
  'Trên 6 giờ'
];

type SearchableSelectProps = {
  label: string;
  value: string;
  onChange: (val: string) => void;
  options: string[];
  placeholder?: string;
  required?: boolean;
};

function SearchableSelect({ label, value, onChange, options, placeholder, required = false }: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    setSearch(value);
  }, [value]);

  const filteredOptions = options.filter(opt =>
    opt.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="relative">
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      <div className="relative">
        <input
          type="text"
          required={required}
          value={search}
          placeholder={placeholder || `Chọn ${label.toLowerCase()}`}
          onChange={(e) => {
            setSearch(e.target.value);
            setIsOpen(true);
            const match = options.find(opt => opt.toLowerCase() === e.target.value.toLowerCase());
            if (match) {
              onChange(match);
            } else {
              onChange(e.target.value);
            }
          }}
          onFocus={() => setIsOpen(true)}
          onBlur={() => {
            setTimeout(() => {
              setIsOpen(false);
              const match = options.find(opt => opt.toLowerCase() === search.toLowerCase());
              if (match) {
                onChange(match);
                setSearch(match);
              } else {
                onChange(search);
              }
            }, 250);
          }}
          className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 text-xs">
          ▼
        </div>
      </div>

      {isOpen && filteredOptions.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-white border rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {filteredOptions.map((opt) => (
            <button
              key={opt}
              type="button"
              onMouseDown={() => {
                onChange(opt);
                setSearch(opt);
                setIsOpen(false);
              }}
              className="w-full text-left px-4 py-2 text-sm hover:bg-blue-50 text-gray-800 transition-colors font-medium"
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function CreateListingPage() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState<OptionResponse[]>([]);
  const [brands, setBrands] = useState<OptionResponse[]>([]);
  
  // Tên hiển thị của brand/category đã chọn (để truyền vào AI widget)
  const [selectedBrandName, setSelectedBrandName] = useState('');
  const [selectedCategoryName, setSelectedCategoryName] = useState('');

  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // States quản lý dữ liệu Tỉnh/Huyện/Xã lấy từ API
  const [provinces, setProvinces] = useState<LocationOption[]>([]);
  const [districts, setDistricts] = useState<LocationOption[]>([]);
  const [wards, setWards] = useState<LocationOption[]>([]);

  // States lưu mã code đang chọn để gọi API cấp tiếp theo
  const [selectedProvCode, setSelectedProvCode] = useState('');
  const [selectedDistCode, setSelectedDistCode] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    categoryId: '',
    brandId: '',
    model: '',
    cpu: '',
    ram: '',
    storage: '',
    gpu: '',
    screen: '',
    laptopCondition: 'used',
    price: '',
    description: '',
    contactPhone: '',
    battery: '',
    weight: '',
    color: '',
    warrantyInfo: '',
    // Thay thế 'location' bằng 4 trường chi tiết
    province: '',
    district: '',
    ward: '',
    street: ''
  });


  // Gọi API lấy Brands, Categories và Tỉnh/Thành khi trang load
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [categoryData, brandData, provinceData] = await Promise.all([
          listingService.getCategories(),
          listingService.getBrands(),
          fetch('https://provinces.open-api.vn/api/p/').then(res => res.json())
        ]);
        setCategories(categoryData);
        setBrands(brandData);
        setProvinces(provinceData);
      } catch (error) {
        console.error(error);
        toast.error('Có lỗi khi tải dữ liệu khởi tạo');
      }
    };
    fetchInitialData();
  }, []);

  // Xử lý khi chọn Tỉnh/Thành phố
  const handleProvinceChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const code = e.target.value;
    setSelectedProvCode(code);
    // Reset cấp dưới
    setSelectedDistCode('');
    setDistricts([]);
    setWards([]);
    
    const provName = provinces.find(p => p.code.toString() === code)?.name || '';
    setFormData(prev => ({ ...prev, province: provName, district: '', ward: '' }));

    if (code) {
      const res = await fetch(`https://provinces.open-api.vn/api/p/${code}?depth=2`);
      const data = await res.json();
      setDistricts(data.districts);
    }
  };

  // Xử lý khi chọn Quận/Huyện
  const handleDistrictChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const code = e.target.value;
    setSelectedDistCode(code);
    // Reset cấp dưới
    setWards([]);
    
    const distName = districts.find(d => d.code.toString() === code)?.name || '';
    setFormData(prev => ({ ...prev, district: distName, ward: '' }));

    if (code) {
      const res = await fetch(`https://provinces.open-api.vn/api/d/${code}?depth=2`);
      const data = await res.json();
      setWards(data.wards);
    }
  };

  // Xử lý khi chọn Phường/Xã
  const handleWardChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const code = e.target.value;
    const wardName = wards.find(w => w.code.toString() === code)?.name || '';
    updateField('ward', wardName);
  };

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const selectedFiles = Array.from(files);
    const remainingSlots = 8 - imageFiles.length;
    const filesToAdd = selectedFiles.slice(0, remainingSlots);
    const newPreviews = filesToAdd.map(file => URL.createObjectURL(file));

    setImageFiles(prev => [...prev, ...filesToAdd]);
    setImagePreviews(prev => [...prev, ...newPreviews]);
  };

  const removeImage = (index: number) => {
    URL.revokeObjectURL(imagePreviews[index]);
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
    setImageFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const userId = localStorage.getItem('userId');
    if (!userId) {
      toast.warning('Bạn cần đăng nhập để thực hiện chức năng này!');
      navigate('/login');
      return;
    }
    
    if (imageFiles.length === 0) {
      toast.warning('Vui lòng tải lên ít nhất 1 hình ảnh sản phẩm!');
      return;
    }

    try {
      setIsSubmitting(true);
      const data = new FormData();

      // Gộp 4 trường địa chỉ thành 1 chuỗi để gửi xuống Backend
      const fullLocation = [
        formData.street, 
        formData.ward, 
        formData.district, 
        formData.province
      ].filter(Boolean).join(', '); // filter(Boolean) giúp loại bỏ khoảng trắng nếu họ ko nhập số nhà

      data.append('userId', userId);
      data.append('categoryId', formData.categoryId);
      data.append('brandId', formData.brandId);
      data.append('title', formData.title);
      data.append('price', formData.price);
      data.append('description', formData.description);
      data.append('location', fullLocation); // <-- Chuỗi vị trí hoàn chỉnh
      data.append('contactPhone', formData.contactPhone);
      data.append('model', formData.model);
      data.append('cpu', formData.cpu);
      data.append('ram', formData.ram);
      data.append('storage', formData.storage);
      data.append('gpu', formData.gpu);
      data.append('screen', formData.screen);
      data.append('battery', formData.battery);
      data.append('weight', formData.weight);
      data.append('color', formData.color);
      data.append('warrantyInfo', formData.warrantyInfo);
      data.append('laptopCondition', formData.laptopCondition);

      imageFiles.forEach(file => {

        data.append('images', file);
      });

      await listingService.createListing(data);

      toast.success('Tin đăng đã được gửi và đang chờ duyệt!');
      navigate('/my-listings');
    } catch (error) {
      console.error(error);
      toast.error('Đăng tin thất bại!');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-8">
          <Link to="/my-listings" className="text-blue-600 hover:text-blue-700 mb-4 inline-block">
            ← Quay lại
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Đăng tin bán laptop</h1>
          <p className="text-gray-600">Điền đầy đủ thông tin để tin đăng được duyệt nhanh hơn</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* HÌNH ẢNH */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Hình ảnh *</h2>
            <p className="text-sm text-gray-600 mb-4">Tối đa 8 ảnh. Ảnh đầu tiên sẽ là ảnh đại diện.</p>
            <div className="grid grid-cols-4 gap-4">
              {imagePreviews.map((image, index) => (
                <div key={index} className="relative aspect-square rounded-lg overflow-hidden bg-gray-100 group">
                  <img src={image} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  {index === 0 && (
                    <div className="absolute bottom-2 left-2 px-2 py-1 bg-blue-600 text-white text-xs rounded">
                      Ảnh chính
                    </div>
                  )}
                </div>
              ))}
              {imagePreviews.length < 8 && (
                <label className="aspect-square border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors">
                  <Upload className="w-8 h-8 text-gray-400 mb-2" />
                  <span className="text-sm text-gray-600">Thêm ảnh</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {/* THÔNG TIN CƠ BẢN */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Thông tin cơ bản</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Tiêu đề *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="VD: MacBook Pro M3 Pro 14 inch 2024 - Như mới, fullbox"
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Danh mục *</label>
                  <select
                    required
                    value={formData.categoryId}
                    onChange={(e) => {
                      updateField('categoryId', e.target.value);
                      const name = categories.find(c => String(c.id) === e.target.value)?.name || '';
                      setSelectedCategoryName(name);
                    }}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Chọn danh mục</option>
                    {categories.map(category => (
                      <option key={category.id} value={String(category.id)}>{category.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Hãng *</label>
                  <select
                    required
                    value={formData.brandId}
                    onChange={(e) => {
                      updateField('brandId', e.target.value);
                      const name = brands.find(b => String(b.id) === e.target.value)?.name || '';
                      setSelectedBrandName(name);
                    }}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Chọn hãng</option>
                    {brands.map(brand => (
                      <option key={brand.id} value={String(brand.id)}>{brand.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Model *</label>
                  <input
                    type="text"
                    required
                    value={formData.model}
                    onChange={(e) => updateField('model', e.target.value)}
                    placeholder="VD: MacBook Pro 14 inch M3 Pro"
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Giá (VNĐ) *</label>
                  <input
                    type="number"
                    required
                    value={formData.price}
                    onChange={(e) => updateField('price', e.target.value)}
                    placeholder="VD: 45000000"
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Tình trạng *</label>
                <select
                  required
                  value={formData.laptopCondition}
                  onChange={(e) => updateField('laptopCondition', e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {CONDITIONS.map(cond => <option key={cond.value} value={cond.value}>{cond.label}</option>)}
                </select>
              </div>

              {/* AI Price Suggestion Widget */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">🤖 Gợi ý giá từ AI</label>
                <AiPriceSuggestion
                  brand={selectedBrandName}
                  category={selectedCategoryName}
                  cpu={formData.cpu}
                  ram={formData.ram}
                  storage={formData.storage}
                  onApplyPrice={(price) => updateField('price', String(price))}
                />
              </div>
            </div>
          </div>

          {/* CẤU HÌNH */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Cấu hình chi tiết</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SearchableSelect
                label="CPU *"
                value={formData.cpu}
                onChange={(val) => updateField('cpu', val)}
                options={CPU_LIST}
                placeholder="VD: Intel Core i7, Apple M3..."
                required
              />

              <SearchableSelect
                label="RAM *"
                value={formData.ram}
                onChange={(val) => updateField('ram', val)}
                options={RAM_LIST}
                placeholder="VD: 16 GB, 32 GB..."
                required
              />

              <SearchableSelect
                label="Ổ cứng *"
                value={formData.storage}
                onChange={(val) => updateField('storage', val)}
                options={STORAGE_LIST}
                placeholder="VD: 512 GB SSD..."
                required
              />

              <SearchableSelect
                label="Card đồ họa (GPU)"
                value={formData.gpu}
                onChange={(val) => updateField('gpu', val)}
                options={GPU_LIST}
                placeholder="VD: NVIDIA RTX 4060..."
              />

              <SearchableSelect
                label="Kích thước màn hình"
                value={formData.screen}
                onChange={(val) => updateField('screen', val)}
                options={SCREEN_LIST}
                placeholder="VD: 14.0 inch, 15.6 inch..."
              />

              <SearchableSelect
                label="Dung lượng Pin"
                value={formData.battery}
                onChange={(val) => updateField('battery', val)}
                options={BATTERY_LIST}
                placeholder="Chọn thời lượng pin (VD: 2 - 3 giờ...)"
              />


              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Trọng lượng (kg)</label>
                <input
                  type="text"
                  value={formData.weight}
                  onChange={(e) => updateField('weight', e.target.value)}
                  placeholder="VD: 1.4, 2.1..."
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Màu sắc</label>
                <input
                  type="text"
                  value={formData.color}
                  onChange={(e) => updateField('color', e.target.value)}
                  placeholder="VD: Xám Space, Bạc, Đen..."
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="col-span-1 md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Thông tin bảo hành</label>
                <input
                  type="text"
                  value={formData.warrantyInfo}
                  onChange={(e) => updateField('warrantyInfo', e.target.value)}
                  placeholder="VD: Bảo hành chính hãng TGDĐ đến 12/2026, Hết bảo hành..."
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>


          {/* MÔ TẢ CHI TIẾT */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Mô tả chi tiết</h2>
            <textarea
              required
              value={formData.description}
              onChange={(e) => updateField('description', e.target.value)}
              rows={8}
              placeholder="Mô tả chi tiết về sản phẩm: tình trạng máy, lý do bán, bảo hành, phụ kiện đi kèm..."
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* THÔNG TIN LIÊN HỆ & VỊ TRÍ */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Thông tin liên hệ & Vị trí</h2>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {/* 1. Chọn Tỉnh / Thành phố */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tỉnh / Thành phố *</label>
                  <select
                    required
                    value={selectedProvCode}
                    onChange={handleProvinceChange}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Chọn Tỉnh / Thành phố</option>
                    {provinces.map(prov => <option key={prov.code} value={String(prov.code)}>{prov.name}</option>)}
                  </select>
                </div>
                
                {/* 2. Chọn Quận / Huyện */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Quận / Huyện *</label>
                  <select
                    required
                    disabled={!selectedProvCode}
                    value={selectedDistCode}
                    onChange={handleDistrictChange}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                  >
                    <option value="">Chọn Quận / Huyện</option>
                    {districts.map(dist => <option key={dist.code} value={String(dist.code)}>{dist.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* 3. Chọn Phường / Xã */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phường / Xã *</label>
                  <select
                    required
                    disabled={!selectedDistCode}
                    // Tìm code tương ứng từ tên đang lưu trong state
                    value={wards.find(w => w.name === formData.ward)?.code.toString() || ''}
                    onChange={handleWardChange}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                  >
                    <option value="">Chọn Phường / Xã</option>
                    {wards.map(ward => <option key={ward.code} value={String(ward.code)}>{ward.name}</option>)}
                  </select>
                </div>

                {/* 4. Số điện thoại */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Số điện thoại *</label>
                  <input
                    type="tel"
                    required
                    value={formData.contactPhone}
                    onChange={(e) => updateField('contactPhone', e.target.value)}
                    placeholder="VD: 0912345678"
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* 5. Tên đường, Tòa nhà, Số nhà */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Số nhà, tên đường (Tùy chọn)</label>
                <input
                  type="text"
                  value={formData.street}
                  onChange={(e) => updateField('street', e.target.value)}
                  placeholder="VD: Số 123, Đường Nguyễn Văn Cừ"
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => navigate('/my-listings')}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all font-semibold disabled:opacity-60"
            >
              {isSubmitting ? 'Đang đăng...' : 'Đăng tin'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}