import { User, Listing } from '../types';

export const mockUsers: User[] = [
  {
    id: '1',
    email: 'admin@laptopmarket.vn',
    fullName: 'Nguyễn Văn Admin',
    phone: '0901234567',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
    address: 'Hà Nội',
    role: 'admin',
    active: true,
    createdAt: new Date('2024-01-01')
  },
  {
    id: '2',
    email: 'user1@example.com',
    fullName: 'Trần Thị Hoa',
    phone: '0912345678',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=user1',
    address: 'TP. Hồ Chí Minh',
    role: 'user',
    active: true,
    createdAt: new Date('2024-02-15')
  },
  {
    id: '3',
    email: 'user2@example.com',
    fullName: 'Lê Văn Minh',
    phone: '0923456789',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=user2',
    address: 'Đà Nẵng',
    role: 'user',
    active: true,
    createdAt: new Date('2024-03-20')
  },
  {
    id: '4',
    email: 'user3@example.com',
    fullName: 'Phạm Thị Lan',
    phone: '0934567890',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=user3',
    address: 'Hà Nội',
    role: 'user',
    active: true,
    createdAt: new Date('2024-04-10')
  }
];

export const mockListings: Listing[] = [
  {
    id: '1',
    userId: '2',
    title: 'MacBook Pro M3 Pro 14 inch 2024 - Như mới, fullbox',
    brand: 'Apple',
    model: 'MacBook Pro 14" M3 Pro',
    cpu: 'Apple M3 Pro',
    ram: '16GB',
    storage: '512GB SSD',
    gpu: 'Apple M3 Pro GPU',
    screen: '14 inch Liquid Retina XDR',
    condition: 'like_new',
    price: 45000000,
    description: 'MacBook Pro M3 Pro 14 inch mua tháng 1/2024, sử dụng cẩn thận cho công việc văn phòng. Máy như mới, không trầy xước, fullbox, phụ kiện đầy đủ. Pin 100%, bảo hành Apple còn 11 tháng.',
    location: 'TP. Hồ Chí Minh',
    contactPhone: '0912345678',
    images: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800',
      'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800',
      'https://images.unsplash.com/photo-1629131726692-1accd0c53ce0?w=800'
    ],
    status: 'approved',
    viewsCount: 324,
    isBoosted: true,
    boostExpiresAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    createdAt: new Date('2024-05-01'),
    updatedAt: new Date('2024-05-01')
  },
  {
    id: '2',
    userId: '3',
    title: 'Dell XPS 15 9520 - i7 Gen 12, RTX 3050 Ti, 4K OLED',
    brand: 'Dell',
    model: 'XPS 15 9520',
    cpu: 'Intel Core i7 Gen 12',
    ram: '32GB',
    storage: '1TB SSD',
    gpu: 'NVIDIA GeForce RTX 3050 Ti',
    screen: '15.6 inch 4K OLED',
    condition: 'used',
    price: 35000000,
    description: 'Dell XPS 15 mua năm 2023, sử dụng cho công việc đồ họa và lập trình. Máy còn đẹp, pin còn 85%, màn hình OLED cực đẹp. Bán vì chuyển sang Mac.',
    location: 'Đà Nẵng',
    contactPhone: '0923456789',
    images: [
      'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800',
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800'
    ],
    status: 'approved',
    viewsCount: 189,
    isBoosted: true,
    boostExpiresAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    createdAt: new Date('2024-04-28'),
    updatedAt: new Date('2024-04-28')
  },
  {
    id: '3',
    userId: '4',
    title: 'Asus ROG Strix G15 - Ryzen 9, RTX 4060, Gaming beast',
    brand: 'Asus',
    model: 'ROG Strix G15',
    cpu: 'AMD Ryzen 9 6000',
    ram: '32GB',
    storage: '1TB SSD',
    gpu: 'NVIDIA GeForce RTX 4060',
    screen: '15.6 inch 165Hz',
    condition: 'like_new',
    price: 32000000,
    description: 'Laptop gaming Asus ROG hiệu năng khủng, chạy mọi game mượt mà. Máy mua 6 tháng trước, bảo hành hãng còn 18 tháng. RGB đẹp, tản nhiệt tốt.',
    location: 'Hà Nội',
    contactPhone: '0934567890',
    images: [
      'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800',
      'https://images.unsplash.com/photo-1625255682325-f1ee6ae65414?w=800'
    ],
    status: 'approved',
    viewsCount: 256,
    isBoosted: false,
    createdAt: new Date('2024-04-25'),
    updatedAt: new Date('2024-04-25')
  },
  {
    id: '4',
    userId: '2',
    title: 'HP Pavilion 15 - i5 Gen 11, Laptop văn phòng nhẹ nhàng',
    brand: 'HP',
    model: 'Pavilion 15',
    cpu: 'Intel Core i5 Gen 11',
    ram: '8GB',
    storage: '512GB SSD',
    gpu: 'Intel Iris Xe',
    screen: '15.6 inch FHD',
    condition: 'used',
    price: 12000000,
    description: 'HP Pavilion dùng văn phòng, học tập rất tốt. Máy nhẹ, pin trâu 7-8 tiếng. Bán vì được công ty cấp laptop mới.',
    location: 'TP. Hồ Chí Minh',
    contactPhone: '0912345678',
    images: [
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800'
    ],
    status: 'approved',
    viewsCount: 145,
    isBoosted: false,
    createdAt: new Date('2024-04-20'),
    updatedAt: new Date('2024-04-20')
  },
  {
    id: '5',
    userId: '3',
    title: 'Lenovo ThinkPad X1 Carbon Gen 10 - Business laptop cao cấp',
    brand: 'Lenovo',
    model: 'ThinkPad X1 Carbon Gen 10',
    cpu: 'Intel Core i7 Gen 12',
    ram: '16GB',
    storage: '512GB SSD',
    gpu: 'Intel Iris Xe',
    screen: '14 inch 2.8K OLED',
    condition: 'like_new',
    price: 28000000,
    description: 'ThinkPad X1 Carbon - đỉnh cao laptop doanh nhân. Máy siêu nhẹ 1.12kg, bàn phím tuyệt vời, bảo mật vân tay. Bảo hành quốc tế còn 2 năm.',
    location: 'Hà Nội',
    contactPhone: '0923456789',
    images: [
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800',
      'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=800'
    ],
    status: 'approved',
    viewsCount: 198,
    isBoosted: true,
    boostExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    createdAt: new Date('2024-04-18'),
    updatedAt: new Date('2024-04-18')
  },
  {
    id: '6',
    userId: '4',
    title: 'MSI GE76 Raider - i9 Gen 12, RTX 4070, 17 inch gaming monster',
    brand: 'MSI',
    model: 'GE76 Raider',
    cpu: 'Intel Core i9 Gen 12',
    ram: '64GB',
    storage: '2TB SSD',
    gpu: 'NVIDIA GeForce RTX 4070',
    screen: '17.3 inch 360Hz',
    condition: 'new',
    price: 65000000,
    description: 'MSI GE76 Raider mới 100%, chưa kích hoạt bảo hành. Cấu hình khủng nhất cho gaming và render. RGB Mystic Light đẹp mê hồn. Bảo hành 2 năm.',
    location: 'TP. Hồ Chí Minh',
    contactPhone: '0934567890',
    images: [
      'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800',
      'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=800'
    ],
    status: 'approved',
    viewsCount: 412,
    isBoosted: true,
    boostExpiresAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    createdAt: new Date('2024-04-15'),
    updatedAt: new Date('2024-04-15')
  },
  {
    id: '7',
    userId: '2',
    title: 'Acer Swift 3 - Ryzen 5, Laptop mỏng nhẹ giá tốt',
    brand: 'Acer',
    model: 'Swift 3',
    cpu: 'AMD Ryzen 5 5000',
    ram: '8GB',
    storage: '256GB SSD',
    gpu: 'AMD Radeon Graphics',
    screen: '14 inch FHD',
    condition: 'used',
    price: 9500000,
    description: 'Acer Swift 3 dùng học tập rất ổn. Máy mỏng nhẹ, pin 8 tiếng. Có vài vết trầy nhỏ ở vỏ nhưng không ảnh hưởng sử dụng.',
    location: 'Hải Phòng',
    contactPhone: '0912345678',
    images: [
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800'
    ],
    status: 'approved',
    viewsCount: 87,
    isBoosted: false,
    createdAt: new Date('2024-04-12'),
    updatedAt: new Date('2024-04-12')
  },
  {
    id: '8',
    userId: '3',
    title: 'Razer Blade 15 - i7 Gen 13, RTX 4060, Thiết kế cao cấp',
    brand: 'Razer',
    model: 'Blade 15',
    cpu: 'Intel Core i7 Gen 13',
    ram: '16GB',
    storage: '1TB SSD',
    gpu: 'NVIDIA GeForce RTX 4060',
    screen: '15.6 inch QHD 240Hz',
    condition: 'like_new',
    price: 48000000,
    description: 'Razer Blade 15 - laptop gaming mỏng nhẹ nhất. Thiết kế nhôm nguyên khối sang trọng, màn hình QHD 240Hz cực đẹp. Bảo hành 15 tháng.',
    location: 'Hà Nội',
    contactPhone: '0923456789',
    images: [
      'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800'
    ],
    status: 'pending',
    viewsCount: 0,
    isBoosted: false,
    createdAt: new Date('2024-05-04'),
    updatedAt: new Date('2024-05-04')
  }
];

// Add seller info to listings
mockListings.forEach(listing => {
  listing.seller = mockUsers.find(u => u.id === listing.userId);
});

export const currentUser: User = mockUsers[1]; // Trần Thị Hoa
