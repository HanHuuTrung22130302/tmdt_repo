
  # C2C Laptop Marketplace Transition

  This is a code bundle for C2C Laptop Marketplace Transition. The original project is available at https://www.figma.com/design/xGeHeAVyj3nndhUBjGYeo5/C2C-Laptop-Marketplace-Transition.

  ## Running the code

  Run `npm i` to install the dependencies.

  Run `npm run dev` to start the development server.


  ================================================================================
DANH SÁCH CÁC CHỨC NĂNG CÒN THIẾU CỦA PROJECT CUOIKI_TMDT (MÔ HÌNH CHỢ TỐT LAPTOP CŨ)
================================================================================

Dự án hiện tại đã xây dựng được khung cơ bản cho mô hình C2C (người dùng bán cho người dùng), hỗ trợ lọc tin đăng theo thông số cơ bản, so sánh laptop, đẩy tin VIP (giả lập thanh toán), chat WebSocket thời gian thực, và giao dịch bảo đảm qua VNPay (hệ thống giữ hộ tiền tạm thời).

Tuy nhiên, để trở thành một hệ thống sàn giao dịch thương mại điện tử mua bán laptop cũ hoàn chỉnh và vận hành thực tế giống Chợ Tốt, project hiện còn thiếu các chức năng quan trọng sau:

--------------------------------------------------------------------------------
PART 1: ĐỐI VỚI NGƯỜI DÙNG THƯỜNG (MUA VÀ BÁN)
--------------------------------------------------------------------------------

1. CHỨC NĂNG RÚT TIỀN TỪ SỐ DƯ TÀI KHOẢN (WITHDRAWAL)
   - Hiện trạng: Khi giao dịch thành công (người mua bấm "Xác nhận nhận hàng"), hệ thống tự động giải ngân và cộng tiền vào số dư (balance) tài khoản của người bán trên web. Tuy nhiên, hệ thống chưa có bất kỳ API hay giao diện nào cho phép người bán rút số dư này về tài khoản ngân hàng thực tế của họ.
   - Giải pháp cần bổ sung:
     + Giao diện cấu hình liên kết tài khoản ngân hàng (Tên ngân hàng, Số tài khoản, Tên chủ tài khoản).
     + Form gửi yêu cầu rút tiền (nhập số tiền muốn rút không vượt quá số dư khả dụng).
     + API tạo và lưu trữ lịch sử yêu cầu rút tiền gửi lên hệ thống cho Admin duyệt.

2. CHỨC NĂNG BÁO CÁO TIN VI PHẠM (REPORT SYSTEM) TỪ FRONTEND
   - Hiện trạng: Phía Admin có tab kiểm duyệt khiếu nại (Reported) và database đã có thực thể `ListingReport` cùng repository, nhưng hệ thống chưa có API tạo báo cáo từ người dùng và trang chi tiết sản phẩm (ListingDetailPage.tsx) chưa có nút "Báo cáo".
   - Giải pháp cần bổ sung:
     + Thêm nút "Báo cáo tin đăng" trên trang chi tiết sản phẩm.
     + Form Modal nhập lý do vi phạm (Ví dụ: Lừa đảo/Đặt cọc, Tin ảo/Đã bán, Sai thông số phần cứng, Hình ảnh giả mạo/Trùng lặp...).
     + API `POST /api/listings/{id}/report` để người mua lưu khiếu nại vào database.

3. ĐÁNH GIÁ VÀ PHẢN HỒI UY TÍN NGƯỜI BÁN (SELLER RATINGS & REVIEWS)
   - Hiện trạng: Chưa có hệ thống tích điểm uy tín hay đánh giá sao.
   - Giải pháp cần bổ sung:
     + Cho phép người mua đánh giá (1-5 sao kèm bình luận thực tế) về người bán sau khi đơn hàng chuyển sang trạng thái HOÀN THÀNH (COMPLETED).
     + Hiển thị điểm số đánh giá trung bình của người bán trên trang cá nhân của họ và trên các bài đăng của họ để người mua khác tham khảo.

4. NÂNG CẤP BỘ LỌC VÀ THÔNG SỐ CHUYÊN BIỆT CHO LAPTOP CŨ
   - Hiện trạng: Mặc dù dự án chỉ tập trung bán Laptop cũ nhưng bộ lọc và thông số cấu hình vẫn còn rất cơ bản (chỉ có hãng, CPU, RAM, ổ cứng).
   - Giải pháp cần bổ sung:
     + Bộ lọc theo Tình trạng pin (Ví dụ: Chai dưới 10%, Chai 10-30%, Chai trên 30%...).
     + Bộ lọc theo Tần số quét màn hình (60Hz, 120Hz, 144Hz, 240Hz... rất quan trọng với laptop gaming cũ).
     + Bộ lọc theo Tình trạng bảo hành (Còn bảo hành hãng, Bảo hành cửa hàng của người bán, Đã hết bảo hành).
     + Phân loại mục đích sử dụng (Văn phòng, Gaming, Đồ họa/Kỹ thuật, Ultrabook siêu mỏng nhẹ...).

5. TÍNH NĂNG TRẢ GIÁ (MAKE AN OFFER) TRONG PHÒNG CHAT
   - Hiện trạng: Kênh chat chỉ hỗ trợ trao đổi văn bản thông thường. Khách mua đồ cũ thường có thói quen mặc cả giá trước khi chốt.
   - Giải pháp cần bổ sung:
     + Thêm nút "Trả giá" trong cửa sổ chat để người mua đề xuất mức giá thấp hơn.
     + Gửi một tin nhắn định dạng đặc biệt dạng thẻ (card) trả giá kèm 2 nút "Đồng ý" hoặc "Từ chối" cho người bán phản hồi.
     + Nếu đồng ý, giá của đơn hàng tạo từ nút "Mua ngay" liên kết với cuộc hội thoại đó sẽ tự động được cập nhật theo giá thỏa thuận mới.

6. CHAT HỖ TRỢ ĐÍNH KÈM HÌNH ẢNH VÀ VỊ TRÍ
   - Hiện trạng: Chat qua WebSocket mới chỉ truyền đi text.
   - Giải pháp cần bổ sung:
     + Hỗ trợ gửi ảnh trực tiếp trong chat (cho phép chụp ảnh thật của laptop cũ, góc cạnh xước xát, lỗi màn hình gửi cho người mua xem).
     + Gửi vị trí định vị trên bản đồ để làm địa điểm giao dịch/đồng kiểm trực tiếp.

--------------------------------------------------------------------------------
PART 2: ĐỐI VỚI TRANG QUẢN TRỊ (ADMIN PANEL)
--------------------------------------------------------------------------------

1. QUẢN LÝ VÀ PHÊ DUYỆT CÁC YÊU CẦU RÚT TIỀN (WITHDRAWAL MANAGEMENT)
   - Hiện trạng: Hoàn toàn chưa có.
   - Giải pháp cần bổ sung:
     + Giao diện danh sách các yêu cầu rút tiền đang chờ xử lý từ người bán (gồm Tên người rút, Số tiền, Ngân hàng, STK, Tên chủ thẻ).
     + Nút hành động cho Admin: "Xác nhận đã chuyển khoản" (hệ thống trừ tiền số dư vĩnh viễn và gửi thông báo) hoặc "Từ chối yêu cầu" (nêu lý do ví dụ sai số tài khoản, hệ thống hoàn lại tiền về balance của seller).

2. QUẢN LÝ TRANH CHẤP / ĐỒNG KIỂM KHIẾU NẠI (DISPUTE RESOLUTION)
   - Hiện trạng: Nếu giao dịch bảo đảm gặp sự cố (người mua nhận hàng bị tráo, máy hỏng không đúng mô tả nên không chịu xác nhận nhận hàng, người bán khẳng định máy tốt đòi giải ngân), tiền sẽ bị treo mãi mãi ở trạng thái `PAID_HOLDING`.
   - Giải pháp cần bổ sung:
     + Tính năng cho phép người mua bấm "Khiếu nại/Yêu cầu Trả hàng" thay vì "Xác nhận nhận hàng". Trạng thái đơn hàng chuyển sang `DISPUTED`.
     + Trang Admin quản lý tranh chấp: Admin nhảy vào làm trọng tài xem thông tin mô tả máy ban đầu, lịch sử chat, video/ảnh khui hàng của người mua.
     + Nút quyết định của Admin: "Hoàn tiền cho người mua" (Hệ thống trả tiền về ngân hàng của người mua) hoặc "Giải ngân cho người bán" (Chuyển tiền vào ví người bán).

3. THỐNG KÊ DOANH THU TÀI CHÍNH CHI TIẾT
   - Hiện trạng: Chỉ thống kê số lượng User, Active Listings, Pending Listings thô sơ.
   - Giải pháp cần bổ sung:
     + Thống kê tổng số doanh thu thực tế thu được từ bán gói đẩy tin VIP (đã thanh toán).
     + Thống kê dòng tiền tạm giữ (`PAID_HOLDING`) của toàn hệ thống đang cầm của người mua.
     + Biểu đồ doanh thu theo tuần, tháng, quý.

4. TRANG QUẢN LÝ DANH MỤC, THƯƠNG HIỆU VÀ CÁC GÓI ĐẨY TIN (CRUD CONFIGURATIONS)
   - Hiện trạng: Các thương hiệu laptop (Dell, Asus, HP, MacBook...) và các gói đẩy tin (Vip 1, Vip 2, Vip 3) đang được chèn cứng bằng SQL hoặc config tĩnh.
   - Giao diện cần bổ sung cho Admin:
     + Quản lý thương hiệu (Thêm thương hiệu mới, sửa tên, ẩn thương hiệu).
     + Quản lý gói dịch vụ VIP (Sửa mức giá, sửa thời hạn số ngày hiệu lực của gói, sửa các tính năng nổi bật của gói).

5. TỰ ĐỘNG QUẢN LÝ THỜI HẠN VÀ LƯU TRỮ TIN ĐĂNG (EXPIRATION & ARCHIVING)
   - Đặc thù của Chợ Tốt là tin đăng sau một thời gian (ví dụ 30 ngày) sẽ tự động ẩn đi nếu không được người dùng làm mới (renew) hoặc bán đi, tránh làm loãng chợ bằng các tin đăng cũ từ nhiều tháng trước.
   - Cần bổ sung:
     + Thuật toán hoặc Cron Job phía backend tự động chuyển trạng thái tin đăng sang hết hạn sau 30 ngày.
     + Giao diện Admin cấu hình thời gian hết hạn của tin đăng thông thường.
     + Tính năng thông báo nhắc nhở người dùng "Gia hạn bài đăng" qua email hoặc notification trên hệ thống.
================================================================================
"# tmdt_repo" 
