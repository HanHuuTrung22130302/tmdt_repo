export const LAPTOP_BRANDS = [
  'Dell',
  'HP',
  'Asus',
  'Lenovo',
  'Acer',
  'Apple',
  'MSI',
  'Razer',
  'LG',
  'Samsung',
  'Gigabyte',
  'Alienware'
];

export const CPU_TYPES = [
  'Intel Core i3 Gen 10',
  'Intel Core i3 Gen 11',
  'Intel Core i3 Gen 12',
  'Intel Core i5 Gen 10',
  'Intel Core i5 Gen 11',
  'Intel Core i5 Gen 12',
  'Intel Core i5 Gen 13',
  'Intel Core i7 Gen 10',
  'Intel Core i7 Gen 11',
  'Intel Core i7 Gen 12',
  'Intel Core i7 Gen 13',
  'Intel Core i9 Gen 11',
  'Intel Core i9 Gen 12',
  'Intel Core i9 Gen 13',
  'AMD Ryzen 3 5000',
  'AMD Ryzen 5 5000',
  'AMD Ryzen 5 6000',
  'AMD Ryzen 7 5000',
  'AMD Ryzen 7 6000',
  'AMD Ryzen 9 5000',
  'AMD Ryzen 9 6000',
  'Apple M1',
  'Apple M1 Pro',
  'Apple M1 Max',
  'Apple M2',
  'Apple M2 Pro',
  'Apple M2 Max',
  'Apple M3',
  'Apple M3 Pro',
  'Apple M3 Max'
];

export const RAM_OPTIONS = ['4GB', '8GB', '16GB', '32GB', '64GB', '128GB'];

export const STORAGE_OPTIONS = [
  '128GB SSD',
  '256GB SSD',
  '512GB SSD',
  '1TB SSD',
  '2TB SSD',
  '4TB SSD',
  '500GB HDD',
  '1TB HDD',
  '2TB HDD'
];

export const GPU_OPTIONS = [
  'Intel UHD Graphics',
  'Intel Iris Xe',
  'NVIDIA GeForce GTX 1650',
  'NVIDIA GeForce GTX 1660 Ti',
  'NVIDIA GeForce RTX 3050',
  'NVIDIA GeForce RTX 3060',
  'NVIDIA GeForce RTX 3070',
  'NVIDIA GeForce RTX 3080',
  'NVIDIA GeForce RTX 4050',
  'NVIDIA GeForce RTX 4060',
  'NVIDIA GeForce RTX 4070',
  'NVIDIA GeForce RTX 4080',
  'AMD Radeon RX 6600M',
  'AMD Radeon RX 6700M',
  'AMD Radeon RX 6800M'
];

export const SCREEN_SIZES = [
  '13 inch',
  '14 inch',
  '15.6 inch',
  '16 inch',
  '17 inch',
  '17.3 inch'
];

export const CONDITIONS = [
  { value: 'new', label: 'Mới 100%', color: 'bg-green-100 text-green-800' },
  { value: 'like_new', label: 'Như mới 99%', color: 'bg-blue-100 text-blue-800' },
  { value: 'used', label: 'Đã qua sử dụng', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'refurbished', label: 'Refurbished', color: 'bg-purple-100 text-purple-800' }
];

export const LISTING_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  SOLD: 'sold'
} as const;

export const VIETNAM_CITIES = [
  'Hà Nội',
  'TP. Hồ Chí Minh',
  'Đà Nẵng',
  'Hải Phòng',
  'Cần Thơ',
  'Biên Hòa',
  'Nha Trang',
  'Huế',
  'Vũng Tàu',
  'Buôn Ma Thuột',
  'Vinh',
  'Quy Nhơn',
  'Thái Nguyên',
  'Hạ Long'
];

export const BOOST_PACKAGES = [
  {
    id: 'basic',
    name: 'Gói Cơ Bản',
    duration: 3,
    price: 50000,
    features: [
      'Hiển thị nổi bật 3 ngày',
      'Đánh dấu "Tin ưu tiên"',
      'Tăng 2x lượt xem'
    ],
    color: 'from-blue-500 to-blue-600'
  },
  {
    id: 'premium',
    name: 'Gói Premium',
    duration: 7,
    price: 100000,
    features: [
      'Hiển thị nổi bật 7 ngày',
      'Đánh dấu "Premium"',
      'Xuất hiện đầu tiên',
      'Tăng 5x lượt xem',
      'Hỗ trợ ưu tiên'
    ],
    color: 'from-purple-500 to-purple-600'
  },
  {
    id: 'vip',
    name: 'Gói VIP',
    duration: 15,
    price: 200000,
    features: [
      'Hiển thị nổi bật 15 ngày',
      'Đánh dấu "VIP"',
      'Luôn ở đầu trang',
      'Tăng 10x lượt xem',
      'Frame vàng đặc biệt',
      'Hỗ trợ 24/7',
      'Đăng lại tự động'
    ],
    color: 'from-yellow-500 to-orange-600'
  }
];
