import { useEffect, useState } from 'react';
import { useNavigate, Link, useParams } from 'react-router-dom';
import { Upload, X } from 'lucide-react';
import {
  CPU_TYPES,
  RAM_OPTIONS,
  STORAGE_OPTIONS,
  GPU_OPTIONS,
  SCREEN_SIZES,
  CONDITIONS
} from '../../utils/constants';
import { listingService, OptionResponse } from '../../services/listingService';

type LocationOption = {
  code: number;
  name: string;
};

export default function EditListingPage() {
  const { id } = useParams<{ id: string }>(); // Lấy id tin đăng từ URL
  const navigate = useNavigate();

  const [categories, setCategories] = useState<OptionResponse[]>([]);
  const [brands, setBrands] = useState<OptionResponse[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Quản lý hình ảnh cũ từ server
  const [retainedImages, setRetainedImages] = useState<string[]>([]);
  
  // Quản lý hình ảnh mới up thêm
  const [newImageFiles, setNewImageFiles] = useState<File[]>([]);
  const [newImagePreviews, setNewImagePreviews] = useState<string[]>([]);

  // API Vị trí
  const [provinces, setProvinces] = useState<LocationOption[]>([]);
  const [districts, setDistricts] = useState<LocationOption[]>([]);
  const [wards, setWards] = useState<LocationOption[]>([]);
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
    province: '',
    district: '',
    ward: '',
    street: ''
  });

  // 1. Tải dữ liệu khởi tạo và thông tin cũ của tin đăng
  useEffect(() => {
    const fetchAllData = async () => {
      if (!id) return;
      try {
        setIsLoading(true);
        // Tải danh mục, hãng và thông tin tỉnh thành trước
        const [categoryData, brandData, provinceData, listingDetail] = await Promise.all([
          listingService.getCategories(),
          listingService.getBrands(),
          fetch('https://provinces.open-api.vn/api/p/').then(res => res.json()),
          listingService.getListingDetail(id)
        ]);

        setCategories(categoryData);
        setBrands(brandData);
        setProvinces(provinceData);

        // Đổ dữ liệu cũ vào Form
        setFormData({
          title: listingDetail.title || '',
          categoryId: String(listingDetail.categoryId || ''),
          brandId: String(listingDetail.brandId || ''),
          model: listingDetail.model || '',
          cpu: listingDetail.cpu || '',
          ram: listingDetail.ram || '',
          storage: listingDetail.storage || '',
          gpu: listingDetail.gpu || '',
          screen: listingDetail.screen || '',
          laptopCondition: listingDetail.condition || 'used',
          price: String(listingDetail.price || ''),
          description: listingDetail.description || '',
          contactPhone: listingDetail.contactPhone || '',
          province: '', // Sẽ bóc tách chuỗi location nếu cần, hoặc để user chọn lại
          district: '',
          ward: '',
          street: listingDetail.location || '' // Tạm thời để nguyên chuỗi cũ vào ô chi tiết nếu chưa bóc tách
        });

        // Set danh sách ảnh cũ đang có trên Cloudinary
        setRetainedImages(listingDetail.images || []);

      } catch (error) {
        console.error(error);
        alert('Không tải được thông tin tin đăng cũ!');
        navigate('/my-listings');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAllData();
  }, [id, navigate]);

  // Bộ xử lý vị trí API địa lý giống trang đăng tin
  const handleProvinceChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const code = e.target.value;
    setSelectedProvCode(code);
    setSelectedDistCode('');
    setDistricts([]);
    setWards([]);
    const provName = provinces.find(p => p.code.toString() === code)?.name || '';
    setFormData(prev => ({ ...prev, province: provName, district: '', ward: '' }));
    if (code) {
      const data = await fetch(`https://provinces.open-api.vn/api/p/${code}?depth=2`).then(res => res.json());
      setDistricts(data.districts);
    }
  };

  const handleDistrictChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const code = e.target.value;
    setSelectedDistCode(code);
    setWards([]);
    const distName = districts.find(d => d.code.toString() === code)?.name || '';
    setFormData(prev => ({ ...prev, district: distName, ward: '' }));
    if (code) {
      const data = await fetch(`https://provinces.open-api.vn/api/d/${code}?depth=2`).then(res => res.json());
      setWards(data.wards);
    }
  };

  // HÀM BỊ THIẾU ĐÃ ĐƯỢC BỔ SUNG VÀO ĐÂY
  const handleWardChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const code = e.target.value;
    const wardName = wards.find(w => w.code.toString() === code)?.name || '';
    updateField('ward', wardName);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const selectedFiles = Array.from(files);
    const totalCurrentImages = retainedImages.length + newImageFiles.length;
    const remainingSlots = 8 - totalCurrentImages;
    const filesToAdd = selectedFiles.slice(0, remainingSlots);
    const newPreviews = filesToAdd.map(file => URL.createObjectURL(file));

    setNewImageFiles(prev => [...prev, ...filesToAdd]);
    setNewImagePreviews(prev => [...prev, ...newPreviews]);
  };

  // Xóa ảnh cũ đang lưu trên Cloudinary
  const removeRetainedImage = (index: number) => {
    setRetainedImages(prev => prev.filter((_, i) => i !== index));
  };

  // Xóa ảnh mới vừa chọn ở local
  const removeNewImage = (index: number) => {
    URL.revokeObjectURL(newImagePreviews[index]);
    setNewImagePreviews(prev => prev.filter((_, i) => i !== index));
    setNewImageFiles(prev => prev.filter((_, i) => i !== index));
  };

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const userId = localStorage.getItem('userId');
    if (!userId) {
      alert('Vui lòng đăng nhập lại!');
      navigate('/login');
      return;
    }

    if (retainedImages.length === 0 && newImageFiles.length === 0) {
      alert('Tin đăng phải có ít nhất 1 hình ảnh!');
      return;
    }

    try {
      setIsSubmitting(true);
      const data = new FormData();

      data.append('userId', userId);
      data.append('categoryId', formData.categoryId);
      data.append('brandId', formData.brandId);
      data.append('title', formData.title);
      data.append('price', formData.price);
      data.append('description', formData.description);
      data.append('contactPhone', formData.contactPhone);
      data.append('model', formData.model);
      data.append('cpu', formData.cpu);
      data.append('ram', formData.ram);
      data.append('storage', formData.storage);
      data.append('gpu', formData.gpu);
      data.append('screen', formData.screen);
      data.append('laptopCondition', formData.laptopCondition);

      // Xử lý chuỗi địa chỉ mới nếu có chọn, không thì giữ chuỗi cũ ở trường street
      const fullLocation = formData.province 
        ? [formData.street, formData.ward, formData.district, formData.province].filter(Boolean).join(', ')
        : formData.street;
      data.append('location', fullLocation);

      // 1. Gửi mảng các ảnh cũ muốn giữ lại
      retainedImages.forEach(url => {
        data.append('retainedImages', url);
      });

      // 2. Gửi các file ảnh mới bổ sung
      newImageFiles.forEach(file => {
        data.append('images', file);
      });

      await listingService.updateListing(id!, data);

      alert('Cập nhật thông tin tin đăng thành công!');
      navigate('/my-listings');
    } catch (error) {
      console.error(error);
      alert('Cập nhật tin thất bại!');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50">Đang tải dữ liệu tin đăng cũ...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-8">
          <Link to="/my-listings" className="text-blue-600 hover:text-blue-700 mb-4 inline-block">
            ← Quay lại
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Chỉnh sửa tin đăng</h1>
          <p className="text-gray-600">Sửa đổi các thông số cấu hình và hình ảnh laptop của bạn</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* HÌNH ẢNH */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Hình ảnh sản phẩm *</h2>
            <div className="grid grid-cols-4 gap-4">
              
              {/* Render ảnh cũ */}
              {retainedImages.map((image, index) => (
                <div key={`old-${index}`} className="relative aspect-square rounded-lg overflow-hidden bg-gray-100 border border-blue-200">
                  <img src={image} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeRetainedImage(index)}
                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-90 hover:opacity-100"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  {index === 0 && (
                    <div className="absolute bottom-2 left-2 px-2 py-1 bg-blue-600 text-white text-xs rounded">Ảnh chính</div>
                  )}
                </div>
              ))}

              {/* Render ảnh mới chọn */}
              {newImagePreviews.map((image, index) => (
                <div key={`new-${index}`} className="relative aspect-square rounded-lg overflow-hidden bg-gray-100 border border-green-200 border-dashed">
                  <img src={image} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeNewImage(index)}
                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-90 hover:opacity-100"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  {retainedImages.length === 0 && index === 0 && (
                    <div className="absolute bottom-2 left-2 px-2 py-1 bg-blue-600 text-white text-xs rounded">Ảnh chính</div>
                  )}
                </div>
              ))}

              {retainedImages.length + newImageFiles.length < 8 && (
                <label className="aspect-square border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors">
                  <Upload className="w-8 h-8 text-gray-400 mb-2" />
                  <span className="text-sm text-gray-600">Thêm ảnh</span>
                  <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
                </label>
              )}
            </div>
          </div>

          {/* THÔNG TIN CƠ BẢN */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Thông kết cơ bản</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Tiêu đề *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Danh mục *</label>
                  <select
                    required
                    value={formData.categoryId}
                    onChange={(e) => updateField('categoryId', e.target.value)}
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
                    onChange={(e) => updateField('brandId', e.target.value)}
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
                  <option value="">Chọn tình trạng</option>
                  {CONDITIONS.map(cond => <option key={cond.value} value={cond.value}>{cond.label}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* CẤU HÌNH VÀ MÔ TẢ GIỮ NGUYÊN FORM ĐĂNG TIN */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Cấu hình chi tiết</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">CPU *</label>
                <select required value={formData.cpu} onChange={(e) => updateField('cpu', e.target.value)} className="w-full px-4 py-2 border rounded-lg">
                  <option value="">Chọn CPU</option>
                  {CPU_TYPES.map(cpu => <option key={cpu} value={cpu}>{cpu}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">RAM *</label>
                <select required value={formData.ram} onChange={(e) => updateField('ram', e.target.value)} className="w-full px-4 py-2 border rounded-lg">
                  <option value="">Chọn RAM</option>
                  {RAM_OPTIONS.map(ram => <option key={ram} value={ram}>{ram}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Ổ cứng *</label>
                <select required value={formData.storage} onChange={(e) => updateField('storage', e.target.value)} className="w-full px-4 py-2 border rounded-lg">
                  <option value="">Chọn ổ cứng</option>
                  {STORAGE_OPTIONS.map(storage => <option key={storage} value={storage}>{storage}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">GPU</label>
                <select value={formData.gpu} onChange={(e) => updateField('gpu', e.target.value)} className="w-full px-4 py-2 border rounded-lg">
                  <option value="">Chọn GPU (tùy chọn)</option>
                  {GPU_OPTIONS.map(gpu => <option key={gpu} value={gpu}>{gpu}</option>)}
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
              rows={6}
              className="w-full px-4 py-2 border rounded-lg"
            />
          </div>

          {/* VỊ TRÍ & LIÊN HỆ */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Thông tin liên hệ & Vị trí</h2>
            <div className="space-y-4">
              <div className="bg-blue-50 text-blue-800 p-3 rounded-xl text-sm mb-2">
                <strong>Vị trí cũ đang lưu:</strong> {formData.street}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Thay đổi Tỉnh / Thành phố</label>
                  <select value={selectedProvCode} onChange={handleProvinceChange} className="w-full px-4 py-2 border rounded-lg">
                    <option value="">-- Giữ nguyên vị trí cũ --</option>
                    {provinces.map(prov => <option key={prov.code} value={String(prov.code)}>{prov.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Quận / Huyện</label>
                  <select disabled={!selectedProvCode} value={selectedDistCode} onChange={handleDistrictChange} className="w-full px-4 py-2 border rounded-lg">
                    <option value="">Chọn Quận / Huyện</option>
                    {districts.map(dist => <option key={dist.code} value={String(dist.code)}>{dist.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phường / Xã</label>
                  <select disabled={!selectedDistCode} value={wards.find(w => w.name === formData.ward)?.code.toString() || ''} onChange={handleWardChange} className="w-full px-4 py-2 border rounded-lg">
                    <option value="">Chọn Phường / Xã</option>
                    {wards.map(ward => <option key={ward.code} value={String(ward.code)}>{ward.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Số điện thoại liên hệ *</label>
                  <input type="tel" required value={formData.contactPhone} onChange={(e) => updateField('contactPhone', e.target.value)} className="w-full px-4 py-2 border rounded-lg" />
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <button type="button" onClick={() => navigate('/my-listings')} className="flex-1 px-6 py-3 border border-gray-300 rounded-lg">Hủy</button>
            <button type="submit" disabled={isSubmitting} className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold">
              {isSubmitting ? 'Đang cập nhật...' : 'Lưu thay đổi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}