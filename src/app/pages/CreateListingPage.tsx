import { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { Upload, X } from 'lucide-react';
import {
  LAPTOP_BRANDS,
  CPU_TYPES,
  RAM_OPTIONS,
  STORAGE_OPTIONS,
  GPU_OPTIONS,
  SCREEN_SIZES,
  CONDITIONS,
  VIETNAM_CITIES
} from '../../utils/constants';
import { listingService } from '../../services/listingService';

export default function CreateListingPage() {
  const navigate = useNavigate();

  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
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
    location: '',
    contactPhone: ''
  });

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

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

      try {
        setIsSubmitting(true);
      const userId = localStorage.getItem('userId');
      if (!userId) {
        alert('Bạn cần đăng nhập để thực hiện chức năng này!');
        navigate('/login');
        return;
      }
      if (imageFiles.length === 0) {
        alert('Vui lòng tải lên ít nhất 1 hình ảnh sản phẩm!');
        return;
      }

      const data = new FormData();

      // Tạm thời hard-code userId/categoryId để test.
      // Sau này lấy userId từ login context.
      data.append('userId', userId);
      data.append('categoryId', '1');

      data.append("brandId", "1");
      data.append('title', formData.title);
      data.append('price', formData.price);
      data.append('description', formData.description);
      data.append('location', formData.location);
      data.append('contactPhone', formData.contactPhone);

      data.append('model', formData.model);
      data.append('cpu', formData.cpu);
      data.append('ram', formData.ram);
      data.append('storage', formData.storage);
      data.append('gpu', formData.gpu);
      data.append('screen', formData.screen);
      data.append('laptopCondition', formData.laptopCondition);

      imageFiles.forEach(file => {
        data.append('images', file);
      });

      await listingService.createListing(data);

      alert('Tin đăng đã được gửi và đang chờ duyệt!');
      navigate('/my-listings');
    } catch (error) {
      console.error(error);
      alert('Đăng tin thất bại!');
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

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Thông tin cơ bản</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tiêu đề *
                </label>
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
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Hãng *
                  </label>
                  <select
                    required
                    value={formData.brandId}
                    onChange={(e) => updateField('brandId', e.target.value)}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Chọn hãng</option>

                    {LAPTOP_BRANDS.map((brand, index) => (
                      <option key={brand} value={String(index + 1)}>
                        {brand}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Model *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.model}
                    onChange={(e) => updateField('model', e.target.value)}
                    placeholder="VD: MacBook Pro 14 inch M3 Pro"
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tình trạng *
                  </label>
                  <select
                    required
                    value={formData.laptopCondition}
                    onChange={(e) => updateField('laptopCondition', e.target.value)}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {CONDITIONS.map(cond => (
                      <option key={cond.value} value={cond.value}>
                        {cond.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Giá (VNĐ) *
                  </label>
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
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Cấu hình</h2>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  CPU *
                </label>
                <select
                  required
                  value={formData.cpu}
                  onChange={(e) => updateField('cpu', e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Chọn CPU</option>
                  {CPU_TYPES.map(cpu => (
                    <option key={cpu} value={cpu}>{cpu}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  RAM *
                </label>
                <select
                  required
                  value={formData.ram}
                  onChange={(e) => updateField('ram', e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Chọn RAM</option>
                  {RAM_OPTIONS.map(ram => (
                    <option key={ram} value={ram}>{ram}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ổ cứng *
                </label>
                <select
                  required
                  value={formData.storage}
                  onChange={(e) => updateField('storage', e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Chọn ổ cứng</option>
                  {STORAGE_OPTIONS.map(storage => (
                    <option key={storage} value={storage}>{storage}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  GPU
                </label>
                <select
                  value={formData.gpu}
                  onChange={(e) => updateField('gpu', e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Chọn GPU (tùy chọn)</option>
                  {GPU_OPTIONS.map(gpu => (
                    <option key={gpu} value={gpu}>{gpu}</option>
                  ))}
                </select>
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Màn hình
                </label>
                <select
                  value={formData.screen}
                  onChange={(e) => updateField('screen', e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Chọn kích thước màn hình (tùy chọn)</option>
                  {SCREEN_SIZES.map(screen => (
                    <option key={screen} value={screen}>{screen}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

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

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Thông tin liên hệ</h2>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Địa điểm *
                </label>
                <select
                  required
                  value={formData.location}
                  onChange={(e) => updateField('location', e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Chọn thành phố</option>
                  {VIETNAM_CITIES.map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Số điện thoại *
                </label>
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