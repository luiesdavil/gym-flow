# GymFlow

Ứng dụng quản lý lịch tập gym kết hợp danh mục thực phẩm bổ sung, giao diện đỏ – đen – trắng. Sử dụng React Native, Expo và TypeScript cho web, Android, iOS.

## Bản MVP
- Tổng quan tiến độ và checklist theo ngày; thêm, đánh dấu hoàn thành, xóa bài tập.
- Lịch tuần/tháng, chuyển kỳ và chọn ngày.
- Cửa hàng minh họa, giỏ hàng, tính tạm tính. Không có thanh toán thật.
- Lưu lịch tập và giỏ hàng trên thiết bị (AsyncStorage). Chưa có tài khoản hay đồng bộ cloud.

## Chạy dự án
```bash
npm install
npm run web
npm run android
npm run ios
```
`npm start` mở Expo CLI để chạy trên thiết bị tương thích, còn iOS Simulator yêu cầu macOS. Kiểm tra `npm run typecheck`.

## Deploy lên Vercel
Import GitHub repository vào Vercel, chọn project root, và sử dụng cấu hình `vercel.json`: `npm run build` xuất web vào `dist`. Không cần biến môi trường cho bản demo. Vercel chỉ host phiên bản web; native iOS/Android được build riêng qua Expo.

## Roadmap
- [ ] Đăng ký, đăng nhập và đồng bộ dữ liệu giữa thiết bị
- [ ] Quản lý bài tập theo nhóm cơ, set/reps/tạ, mẫu lịch
- [ ] Thống kê theo tuần và tháng
- [ ] Backend sản phẩm, tồn kho và đơn hàng thật
- [ ] Thanh toán, quản lý đơn, kiểm thử bảo mật

## GymFlow V2
- Giao diện dashboard, lịch, cửa hàng và hồ sơ được thiết kế lại (responsive).
- Đăng nhập / đăng xuất bằng ChatGPT trên host Sites; API /api/profile chỉ sử dụng danh tính xác thực từ máy chủ Sites. Không thu thập mật khẩu.
- Tên hiển thị, mục tiêu, kinh nghiệm và số ngày tập được lưu theo tài khoản trên từng thiết bị; checklist và giỏ hàng vẫn là dữ liệu cục bộ. Chưa có đồng bộ đám mây.
- Vercel hoặc Expo native vẫn chạy UI cục bộ; xác thực Sites không hoạt động trên môi trường host khác. Build worker Sites bằng `npm run build:sites`.
