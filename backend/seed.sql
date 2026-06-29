-- SQL script to seed or recreate the 3 boost packages in boost_packages table
-- Database: laptop_market

-- Clean up any existing rows with IDs 1, 2, 3
DELETE FROM boost_packages WHERE id IN (1, 2, 3);

-- Insert Gói Đẩy Tin Cơ Bản, Gói Premium, and Gói VIP
INSERT INTO boost_packages (id, name, description, duration_days, price, is_active, code, color, features, level, created_at, updated_at) VALUES 
(
  1, 
  'Gói Cơ Bản', 
  'Hiển thị nổi bật 3 ngày, đánh dấu \'Tin ưu tiên\', tăng 2x lượt xem', 
  3, 
  50000.00, 
  1, 
  'BASIC', 
  'from-blue-500 to-blue-600', 
  '["Hiển thị nổi bật 3 ngày", "Đánh dấu \\"Tin ưu tiên\\"", "Tăng 2x lượt xem"]', 
  1, 
  NOW(), 
  NOW()
),
(
  2, 
  'Gói Premium', 
  'Hiển thị nổi bật 7 ngày, đánh dấu \'Premium\', xuất hiện đầu tiên, tăng 5x lượt xem', 
  7, 
  100000.00, 
  1, 
  'STANDARD', 
  'from-purple-500 to-purple-600', 
  '["Hiển thị nổi bật 7 ngày", "Đánh dấu \\"Premium\\"", "Xuất hiện đầu tiên", "Tăng 5x lượt xem", "Hỗ trợ ưu tiên"]', 
  2, 
  NOW(), 
  NOW()
),
(
  3, 
  'Gói VIP', 
  'Hiển thị nổi bật 15 ngày, đánh dấu \'VIP\', luôn ở đầu trang, tăng 10x lượt xem, frame vàng đặc biệt', 
  15, 
  200000.00, 
  1, 
  'VIP', 
  'from-yellow-500 to-orange-600', 
  '["Hiển thị nổi bật 15 ngày", "Đánh dấu \\"VIP\\"", "Luôn ở đầu trang", "Tăng 10x lượt xem", "Frame vàng đặc biệt", "Hỗ trợ 24/7", "Đăng lại tự động"]', 
  3, 
  NOW(), 
  NOW()
);
