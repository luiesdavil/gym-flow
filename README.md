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

## GymFlow V3 — Cyber Athletics
- Phong cách Y2K đỏ/đen/chrome, dashboard mới.
- Trình tạo lịch tập dạng popup có hiệu ứng vào/ra: chọn mẫu mặc định 3 buổi, Push/Pull/Legs hoặc Upper/Lower; chỉnh từng ngày, tên bài, set/reps, tuần áp dụng.
- Lưu lịch tùy chỉnh làm mẫu và áp dụng nhiều lần. Không ghi đè checklist cũ; tránh tạo trùng bài.

Kiểm thử logic lịch: `npm run test:planner` (Node.js hỗ trợ TypeScript stripping). Preview web build: `npm run build:sites && npm run dev`.

## GymFlow V4
- Biểu tượng L chrome xoay 3D bằng mesh CSS (Expo native dùng Animated với phép xoay phối cảnh).
- Giỏ hàng icon vector, badge số lượng khi có sản phẩm.
- Các khối giao diện xuất hiện lần lượt theo vị trí lướt; tôn trọng tùy chọn giảm chuyển động.

## GymFlow V5 — Hero HQ / Spider-inspired edition
- Tái thiết kế toàn bộ dashboard, lịch, checklist, hồ sơ, cửa hàng và modal theo thẩm mỹ comic superhero: đỏ–xanh dương–đen, mạng nhện và halftone SVG nguyên bản, icon vector, panel viền comic.
- Giữ nguyên logo L xoay 3D, hiệu ứng scroll-reveal, các dữ liệu người dùng và chức năng tạo lịch.

## GymFlow V6 — Miles-inspired edition
- Bảng màu đen/đỏ crimson/trắng đặc trưng, bỏ các mảng xanh dương.
- Biểu tượng nhện đỏ 3D xoay liên tục bằng các lớp vector thật; bỏ vòng tròn và chữ L. Giữ tùy chọn giảm chuyển động.
- Dashboard, lịch, popup tạo lịch, cửa hàng và hồ sơ cùng theme, không thay đổi dữ liệu hoặc chức năng.

## GymFlow V7 — Performance OS
- Logo nhện 3D tái tạo bằng đường vector truy theo hình PNG tham chiếu do chủ dự án cung cấp: giữ đúng đường viền, các chân cong và khoảng rỗng bên trong, sắc nét ở mọi tỷ lệ. Hai mặt vector chính xác và thành bên đùn khối tạo độ dày 3D trên web; Expo native sử dụng react-native-svg.
- Thiết kế high-tech đen graphite / đỏ crimson: lưới HUD và đường mạch, panel tối giản, thống kê dạng giao diện điều khiển, icon và typography đồng nhất.
- Dữ liệu, chức năng lịch, profile, cửa hàng và hiệu ứng scroll-reveal giữ nguyên.

## GymFlow V8 — Never Give Up / Glass OS
- Slogan NEVER GIVE UP.; glassmorphism thực trên web bằng backdrop-filter, gradient kính, viền sáng và ánh đỏ ambient; Expo native có nền bán trong suốt.
- Áp dụng lên dashboard, sidebar, lịch, checklist, cửa hàng, hồ sơ, giỏ hàng và popup.
- Sửa hiển thị tuần bắc qua năm mới, không thay đổi dữ liệu lịch.

## GymFlow V9 — Quick Overview
- Tổng quan chỉ hiển thị tiến độ của tuần hiện tại, tóm tắt tối đa 3 bài tập hôm nay và sản phẩm gợi ý.
- Tạo lịch từ Tổng quan chuyển sang tab Lịch tập rồi mở bộ tạo lịch; xem tất cả sản phẩm chuyển sang tab Sản phẩm.
- Lịch tập và Tổng quan đọc cùng dữ liệu trên thiết bị; tạo hoặc đánh dấu hoàn thành trong tab Lịch tập cập nhật Tổng quan. Không phụ thuộc vào tuần đang chọn ở trình lập lịch.
- Bỏ các nhãn phiên bản, slogan phụ và dòng chữ trang trí không cần thiết; giữ logo 3D, NEVER GIVE UP. và glassmorphism.

### V10 – thiết kế & luyện tập
- Giao diện Miles Morales với bảng kính tinh gọn, kiểu chữ và nhịp khoảng cách thống nhất; biểu tượng tab dùng logo nhện hiện có, hình sản phẩm là minh họa vector.
- Lịch tập áp dụng 1 hoặc 4 tuần, xem trước số bài mới/trùng, thêm mẫu không dụng cụ; giữ các bài và dấu hoàn thành cũ.
- Đồng hồ nghỉ giữa set, bản nháp bài tập theo ngày, hoàn tác xóa, tìm kiếm danh mục sản phẩm.
- Cập nhật ngày khi qua nửa đêm/quay lại ứng dụng; không ghi đè bản lưu nếu quá trình đọc thất bại. Dữ liệu vẫn lưu riêng trên thiết bị, sản phẩm/giỏ hàng vẫn minh họa.

### V11 – điều hướng & giỏ hàng
- Navbar kính mờ cố định phía trên nội dung khi cuộn, chuyển tab không cần sidebar; màn hình nhỏ dùng thanh điều hướng dưới kết hợp logo và icon giỏ ở trên.
- Giỏ hàng chỉ mở từ icon trên navbar, hiển thị dạng panel trượt ngang hoặc bottom sheet trên màn hình nhỏ. Không còn khối giỏ hàng dưới danh mục; số lượng, tổng tiền và dữ liệu giỏ cũ được giữ nguyên.

### V12 – Firebase Authentication
- Firebase JS SDK dành cho Expo web/Android/iOS. Đăng ký bằng email/mật khẩu, đăng nhập, đăng xuất, xác minh email và đặt lại mật khẩu.
- Auth UID tách bản lưu trên thiết bị theo tài khoản; dữ liệu ChatGPT/thiết bị cũ vẫn giữ nguyên, không tự động nhập sang tài khoản mới. Lịch tập/giỏ hàng chưa đồng bộ qua Firestore.
- Project `gymflow-d6737` (Spark), Web App `GymFlow Web & Expo`, Email/Password đã bật, mật khẩu tối thiểu 8 ký tự. Client config công khai nằm trong `firebase-public.ts`. Có thể ghi đè bằng đủ bốn giá trị trong `.env.local` (copy từ `.env.example`). Không dùng service-account key, admin token hay mật khẩu trong repo.
- Chạy `npm run test:planner` (bảo toàn dữ liệu và kiểm tra form). Test SDK bằng dự án giả lập cục bộ: `npx -y firebase-tools@latest emulators:exec --only auth --project demo-gymflow "node scripts/test-auth-emulator.mjs"`.
- Chỉ cho mục đích preview local, `EXPO_PUBLIC_FIREBASE_AUTH_EMULATOR_URL=http://127.0.0.1:9099` bật cấu hình giả lập. Không dùng biến này khi build để deploy thật.
- Trang đã host riêng tư vẫn có lớp đăng nhập ChatGPT của nền tảng; Firebase quản lý tài khoản GymFlow bên trong ứng dụng.

### V13 – Cinematic authentication experience
- Nền thành phố đêm nguyên bản tạo bằng ImageGen, palette crimson/black/white; ảnh JPEG riêng cho desktop và mobile để giảm kích thước tải.
- Dùng lại logo nhện 3D, layout hai cột trên desktop và header gọn + form cuộn được trên mobile; keyboard-aware Expo, hỗ trợ autofill và nút ẩn/hiện mật khẩu.
- Chuyển Đăng nhập/Đăng ký bằng chỉ báo trượt và fade/translate của React Native Animated, tôn trọng reduced motion; Firebase Authentication, validation và bản lưu cũ giữ nguyên.

### V14 – Compact auth & màn hình khởi động
- Logo nhện cố định trong vùng trái, nền thành phố tăng overlay đen; chiều cao màn hình quyết định mật độ form. Màn hình desktop ngắn vẫn hiển thị đủ form mặc định, điện thoại/màn hình rất nhỏ vẫn có thể cuộn khi cần và không hiện scrollbar.
- Splash đen với logo nhện và tên GymFlow: HTML first paint trên web, React StartupSplash khi tải phiên/dữ liệu, config plugin expo-splash-screen cho bản native. Bản native cần rebuild để thấy splash hệ điều hành mới; Expo Go không mô phỏng đầy đủ splash OS.

### V15 – Màn hình thương hiệu & menu tài khoản
- Nút X đóng form đăng nhập/đăng ký (không chuyển vào chế độ khách); màn hình thương hiệu hiện logo nhện 3D, tên GymFlow và icon tài khoản ở góc phải.
- Icon tài khoản mở lại form sạch. Khi xác thực đang xử lý, nút đóng tạm vô hiệu hóa; đóng form xóa dữ liệu nhập, không thay đổi trạng thái đăng nhập.
- Overlay đen nhẹ hơn, giữ nền thành phố và card kính tối, dùng chung cho Expo Web/iOS/Android.

### V16 – Chuyển cảnh menu tài khoản
- Khi đóng hoặc mở, hai màn hình chuyển cảnh crossfade 320ms; menu trượt nhẹ theo bố cục desktop/mobile, logo trung tâm xuất hiện với zoom nhẹ.
- Overlay chuyển màu cùng màn hình, khóa thao tác trong chuyển cảnh để tránh kích hoạt nhầm, hủy animation khi rời màn hình và tôn trọng Reduce Motion (Web/Expo).

### V17 – Tối ưu hiệu năng Web / Expo
- Giữ logo gốc và khối xoay 3D; thay mesh 205 mặt cạnh bằng 7–17 lớp vector dùng chung texture, bỏ bộ lọc SVG động. Tự dừng khi logo ngoài vùng nhìn, cửa sổ ẩn hoặc đang chuyển cảnh/mở modal.
- Chuyển cảnh tài khoản bằng CSS opacity/transform trên web, native driver trên Expo; 260ms và hỗ trợ Reduce Motion. Tab login/register chuyển bằng CSS.
- Glassmorphism bằng gradient/border/shadow nhẹ, chỉ giữ blur nhỏ trên navbar desktop; tránh blur động khi cuộn.
- Memo hóa họa tiết tĩnh, chỉ dựng calendar khi vào lịch tập, chỉ tính preview modal khi mở. Reveal nhẹ hơn.
- Cache riêng tư các tài nguyên có hash (không cache API/hồ sơ); giảm thời gian chờ splash tối thiểu web từ 700ms xuống 250ms, vẫn đợi xác thực/dữ liệu.

### V18 – Spider-Verse Floating Dock
- Desktop: ba cụm capsule nổi (logo, điều hướng chính, giỏ hàng và avatar), viền Crimson với active pill chạy giữa 4 tab.
- Mobile: dock nổi gọn ở đáy, icon và nhãn luôn hiện, nút giỏ hàng vẫn trên header; chừa khoảng an toàn bên dưới.
- Một lớp indicator chuyển động bằng CSS transform (Web) và native driver (Expo), tôn trọng reduced motion; không blur động hoặc thư viện mới.

### V20 – Workout Journal & đồng bộ Firebase
- Ghi nhật ký theo ngày trong tab Lịch tập: chọn bài đã lên lịch hoặc tự nhập, ghi set × reps và kg thực tế; chỉnh sửa, xóa có xác nhận; PR theo mức tạ cao nhất (hoặc reps khi 0 kg).
- Đồng bộ lịch tập, mẫu tập, hồ sơ và nhật ký của UID Firebase qua Cloud Firestore. Giỏ hàng và dữ liệu khách/ChatGPT cũ vẫn lưu riêng trên thiết bị; không tự nhập hoặc xóa dữ liệu khách.
- Bản cục bộ được giữ khi mất mạng. Đồng bộ hợp nhất ba chiều theo ID, không nhân đôi khi thử lại; nếu cùng mục bị sửa khác nhau, người dùng chọn bản ưu tiên, không tự ghi đè. Có nút Đồng bộ ngay, trạng thái và thử lại.
- Firestore Standard dùng project GymFlow, database mặc định ở Singapore (asia-southeast1), Spark miễn phí, rules owner-only; không cho query/list collection. Mỗi UID có một tài liệu snapshot phiên bản, giới hạn 850 KB JSON; khi vượt giới hạn vẫn giữ bản thiết bị và báo lỗi. Không lưu mật khẩu, email, giỏ hàng hay dữ liệu tài khoản khách vào Firestore. Chưa hỗ trợ thanh toán thật.
- Chạy `npm run test:journal`, `npm run test:sync`, `npm run test:planner` và `npm run typecheck`. Triển khai Rules trong project đúng đích: `firebase deploy --only firestore:rules --project gymflow-d6737`. Dùng Auth + Firestore emulator với project demo và biến môi trường Auth emulator đã có.

### V21 – Bảo vệ xung đột đồng bộ
- Nếu sửa cùng một mục trên hai thiết bị đúng lúc Firestore trả kết quả, giữ cả bản cục bộ và bản máy chủ. Dừng ghi tự động cho tới khi chọn bản ưu tiên.
- Lưu ngữ cảnh xung đột theo UID qua lần tải lại; các thay đổi ở mục khác vẫn được hợp nhất, không ảnh hưởng tài khoản khác. Không thay đổi cấu hình/rules Firebase.

### V22 – Training Hub / Crimson Performance
- Tab Tập luyện: thẻ lớn cho ngày được chọn, vòng tiến độ kế hoạch, bài tiếp theo, số set và tổng tải từ nhật ký thực tế; nút Bắt đầu/Tiếp tục đưa đến danh sách bài tập. Ngày trống có thể tạo kế hoạch.
- Thẻ ngày dạng tuần, vẫn hỗ trợ tháng, hôm nay, mẫu lịch và sao chép tuần. Mỗi bài hiển thị tiến độ, thông tin kế hoạch và dòng nhật ký liên kết (nếu có), không giả định mức tạ hoặc nhóm cơ.
- Desktop bố cục hai cột; mobile một cột, giữ đồng hồ nghỉ, editor, lịch sử và PR. Bản nháp nhật ký giữ khi đổi ngày trong cùng tài khoản và đặt lại khi đổi tài khoản hoặc rời tab.
- Biểu đồ 7 ngày dùng số set đã ghi thực tế, có số liệu và chọn ngày; tổng tải = set × reps × kg, không tính kế hoạch chưa ghi.
- Không đổi schema, logic đồng bộ, Firebase hoặc dependencies. Kiểm tra thêm `npm run test:training`.


### V23 – Lịch thời gian thực và Workout Log Pro
- Mặc định mở Tập luyện ở ngày hiện tại theo múi giờ thiết bị; tự chuyển ngày và kỳ lịch tại nửa đêm hoặc khi quay lại app/tab, kiểm tra thay đổi giờ/múi giờ mỗi phút.
- Chọn ngày khác sẽ giữ nguyên ngày đang xem (kể cả qua nửa đêm); nút Hôm nay quay lại chế độ tự cập nhật. Bản nháp và dữ liệu vẫn theo khóa ngày cũ.
- Nhật ký: header thống kê set, tải và PR ngày; nhóm theo bài tập, ghi riêng từng set bằng nút ✓, + Set sao chép set trước, xem/thu gọn chi tiết, sửa/xóa và biểu đồ tối đa 7 ngày ghi. Nhóm set giống nhau đã lưu từ phiên bản cũ vẫn giữ nguyên; không tự tách hoặc nhân bản dữ liệu.
- PR mới chỉ báo khi có cải thiện thật; cùng mức tạ/reps không báo kỷ lục mới. Không đổi schema, Firebase hoặc dependencies. Kiểm thử: `npm run test:calendar`, `npm run test:log`.

### V24 – Performance Store
- Desktop: tìm kiếm, danh mục, bộ lọc khoảng giá/sắp xếp bên trái và lưới sản phẩm. Mobile: lưới hai cột (màn hình rất nhỏ một cột), bảng bộ lọc ở đáy có xem trước số kết quả.
- Whey và Protein là hai danh mục riêng: whey bột ở Whey; Protein dành cho sữa, thức uống và thực phẩm giàu protein chưa có trong catalog. Giữ nguyên 4 sản phẩm, ID, giá demo và giỏ hàng cũ.
- Tìm tiếng Việt có/không dấu, kết hợp danh mục và khoảng giá, sắp xếp giá/tên, xóa từng bộ lọc hoặc toàn bộ, kết quả trống có hướng dẫn. Chi tiết nhanh có số lượng, giá và thêm giỏ không rời trang.
- Chưa có tồn kho, đánh giá hay thanh toán thật. Không đổi Firebase, dữ liệu người dùng hay dependencies. Kiểm thử: `npm run test:catalog`.

### V25 – Crimson Motion
- Viền Crimson Edge và nâng thẻ tương tác nhẹ trên desktop; Product Lift phóng ảnh vector khi hover, không theo dõi con trỏ trên từng frame.
- Energy Pulse một lần khi hoàn thành bài, ghi set, đạt PR thật hoặc thêm giỏ; không chạy khi tải dữ liệu, đồng bộ hay bỏ đánh dấu. Tự dọn sau 550ms.
- Thanh tiến độ/biểu đồ chuyển động bằng scale transform; vòng SVG hiển thị ngay giá trị mới để tránh tô lại từng khung hình; không thay đổi giá trị thật. Hiệu ứng ngắn hơn trên thiết bị cảm ứng, tôn trọng prefers-reduced-motion.
- Không thêm dependency, particle, video hay blur động. Native giữ hành vi sẵn có; không đổi dữ liệu/Firebase.

### V26 – Spider-Verse Performance OS / Gear Lab
- Mỗi màn hình có huy hiệu và họa tiết vector riêng: Spider HQ, Hero Training, Gear Lab, Identity File. Hồ sơ hiển thị mục tiêu, kinh nghiệm và tần suất từ dữ liệu đã lưu; Spider-Sense dùng xung ngắn V25, không loop mới.
- Chi tiết sản phẩm: desktop hai cột, mobile sheet gần toàn màn hình; hình minh họa, mô tả, quy cách, thành phần, bảng dinh dưỡng theo khẩu phần (nếu có), hương vị, cách dùng, dị ứng và bảo quản. Các mục thu gọn; thanh số lượng và tổng giá cố định.
- Phụ kiện dùng thông số dung tích/chất liệu thay cho dinh dưỡng. Trường chưa có nhãn thật hiển thị Chưa cập nhật, không gán số 0, không giả định nguyên liệu, công dụng hoặc chứng nhận. Mô hình catalog hỗ trợ nhập thông tin xác minh sau. Giữ nguyên ID, giá, giỏ hàng và Firebase.

### V27 – Gear Lab: sản phẩm mẫu Whey
- Whey Protein có dữ liệu demo đầy đủ để xem thử mô tả, thành phần, khẩu phần/bảng dinh dưỡng, hương vị, cách dùng, cảnh báo và bảo quản. Nhãn DEMO và chú thích rõ tại card, thông tin chi tiết và bảng số liệu; không phải công thức hoặc hướng dẫn sản phẩm thật.
- Chỉ điền dữ liệu mẫu cho một sản phẩm. Các sản phẩm còn lại vẫn giữ trường chưa cập nhật, giá/ID/giỏ hàng và Firebase không thay đổi.

### V27.1 – Sửa cache sau deploy
- Đặt Cache-Control không lưu HTML trên cả URL trang chính `/` và `/index.html`. Tài nguyên Expo có tên hash vẫn cache dài hạn. Không xóa dữ liệu trình duyệt.
- Sau mỗi deploy kiểm tra header URL thật và bundle mới. Nếu tab đã mở từ trước, người dùng cần tải lại một lần; không tự reload để tránh mất bản nháp đang nhập. Kiểm thử: `npm run test:hosting`.

## Firebase Hosting (web độc lập)

Bản web dùng Expo static export và Firebase Authentication/Firestore hiện có. Không cần quyền ChatGPT Sites.

```bash
npm ci
npm run typecheck
npm run build:firebase
firebase login
firebase deploy --only hosting --project gymflow-d6737
```

Dùng Firebase CLI (`npm install -g firebase-tools`) và tài khoản Google có quyền Hosting trên project. `--only hosting` không ghi đè Firestore Rules hay cấu hình Authentication. URL dự kiến: `https://gymflow-d6737.web.app` (chỉ dùng sau khi deploy thành công). Bản web có thể mở công khai; dữ liệu Firebase riêng của mỗi tài khoản vẫn được bảo vệ bằng rules theo UID. Đăng nhập lại bằng chính tài khoản GymFlow cũ để truy cập lịch tập/nhật ký đã đồng bộ. Giỏ hàng, dữ liệu khách và dữ liệu chưa đồng bộ là dữ liệu trình duyệt cục bộ, không tự chuyển sang domain mới.

### V28 – Spider Gear 3D Showcase

- NutraBio Whey Protein Isolate is a separate demo listing in Whey; original catalogue entries and IDs remain intact. The supplied front photo shows Unflavored, 1,436 g and 50 servings. 1,590,000 VND is a fictional demo price; no verified nutrition, usage or back label is supplied.
- Web: open product details and select **Xem 3D · 360°** to load the standalone model-viewer runtime and local GLB. Drag/orbit, zoom, reset and return to the static photo. No auto-rotation, no 3D runtime in the app's entry bundle; native uses the photo. Network/model failures fall back to the photo, and retry bypasses failed URL-level cache entries.
- Model: lathed low-poly geometry and a front-label texture from the supplied photo. Reverse side explicitly says demo/back label not provided. Rebuild with `python scripts/build-nutrabio-model.py path/to/front-photo.png` (Pillow required).
- `npm run web` copies the viewer runtime to public for development; all web build scripts copy it to dist alongside the GLB and license. `npm run test:showcase` checks the static model and size budget.

### V29 – Gear Lab Studio Card

- Replaced the NutraBio photo frame and heavy 3D stage with one integrated dark studio card: subtle spotlight, thin orbital floor guide, small spider-web motif and segmented photo/3D controls.
- The supplied photo is unchanged on disk; a static SVG silhouette clips only the white backdrop, preserving the printed label. Catalog and cart thumbnails share this presentation.
- The product info and purchase footer stay intact. No new animation, dependency, 3D model or model runtime is loaded before the user selects 3D.

### V30 – SpiderBase Universe
- Five-tab navigation on desktop/mobile with public About / SpiderBase. Four stations, quick jump shortcuts, opt-in information popup and once-per-section scroll reveal with reduced-motion support. Dashboard links directly to SpiderBase.
- Visitors enter the dashboard without a login prompt; workouts, journal, profile and demo cart remain available locally. Login/registration are explicit, and only authenticated Firebase members sync.
- On deliberate guest login/registration, demo cart quantities are merged using the maximum per item, avoiding repeat-login inflation. A new-account registration offers an unchecked opt-in to copy guest plans, journal, routines and goals; existing member rows win collisions and the original guest snapshot stays unchanged. Existing-account login never imports guest workouts.
- Checkout, payment, shipping, returns, order history and member promotions are explicitly marked not yet implemented. No payment gateway or Firestore rule changes in this release.
- `npm run test:access` checks copy consent, UID-local snapshot preservation and idempotence.

### V30.1 – Responsive account form
- The existing city backdrop, logo and motto now occupy a fixed artwork region. Only the account form scrolls, so its height or validation errors cannot push the emblem off-screen.
- Short desktop/mobile viewports use a narrower, denser card with readable fields and the same optional guest-data consent. Login, registration, reset and guest return retain existing functionality.

### V30.2 – Cinematic account menu
- Closing the authentication menu with X restores the full-screen logo/motto and account icon. The icon reopens the compact form with cleared credentials. A separate “Về GymFlow” button returns guests to their prior screen without losing local data. Initial public access remains unchanged.

### V30.3 – Spider-Sense chat preview

- User-opened, responsive chat panel with Training, Gear Lab and Support modes, suggested questions and navigation shortcuts. No automatic popups or network-based AI.
- Rule-based replies are openly labeled demo; prices and labels come from the existing catalog, checkout remains unavailable, and unknown requests have an honest fallback. No medical/personalized supplement advice.
- No conversation data is persisted or transmitted. Guest progress is not accessed. Members may explicitly allow only a weekly aggregate; permission resets and personal summaries are removed when the chat is closed or permission is revoked. Account switching resets the chat.
- `npm run test:sense` checks routing, privacy gates, demo facts and safe fallback. Real generative AI and server-side security/rate limiting are future work.

### V30.4 – Gemini free pilot integration (activation pending)

- The default remains local Spider-Sense. A gated adult Vietnam-only pilot can be enabled after Gemini Developer API terms are accepted and provider access is verified. Spark billing must remain disabled; do not enable billing, change Auth/Firestore enforcement, or publish a Gemini API key.
- Production App Check uses a domain-restricted score-based reCAPTCHA Enterprise key, and Firebase AI Logic enforcement + replay protection. The Firebase client SDK lazily streams text with a free-tier Flash-Lite model, bounded output, cancellation, cooldown, a five-request session limit, and local fallback if the service fails or quota runs out.
- Only validated public enum/numeric training parameters are sent (split, days, time, general goal, experience, equipment, or allowlisted exercise). No raw messages, names, profile, session history, journal rows, or local progress are transmitted. General training only; Gear Lab and Support remain factual local guides. No automatic changes to workout data.
- Before setting `senseAiConfig.enabled` to true: finish provider setup and terms in Firebase Console; confirm the available free-tier model, choose an approved access mode and configure a conservative provider quota; verify an actual protected request and adult/region eligibility for the intended pilot. Leave the local guide available for all users.
- `npm run test:sense-ai` checks structured prompt extraction, rejected sensitive inputs, follow-up parameters and validation.

### V30.5 – Guest and member AI access (activation pending)
- Guests may use the same opt-in adult-only pilot without creating a Firebase Auth account. The original guest workout/cart namespace remains untouched; member authentication and progress consent are unchanged.
- Separate soft per-browser-tab allowances are 3 guest and 5 member requests. They persist across closing/reopening the panel and refreshing the tab, but are not security quotas. Firebase AI Logic provider quota and App Check enforce the independent service limits.
- Both modes may refine a training request using only structured, allowlisted parameters. Reject sensitive inputs and keep local answers when consent is off, quota is exhausted, or streaming fails.
- Free Spark remains unchanged. Public activation requires establishing eligibility under Gemini's age/region terms for the intended app, not merely an on-screen self-attestation. No real Gemini traffic from the public site until enabled; do not require new accounts or modify Auth/Firestore rules.

### V30.6 – XiaoZhi-inspired Spider Network
- Reviewed the supplied Pocket ESP AI archive: ESP32 firmware and transport/device-side logic, not an included LLM or inference backend. The source references XiaoZhi cloud configuration; its personal service entitlement is not a public web API. No embedded firmware, remote endpoint, access token, device identity, microphone capture or cloud service from the archive is copied into GymFlow.
- Inspired by [XiaoZhi ESP32](https://github.com/78/xiaozhi-esp32) (MIT), GymFlow now uses an original request-token state machine, with actual connected/streaming/fallback/stop states and stale-event rejection. The status bar distinguishes local results from generative AI; never simulate a provider response.
- The local guide can produce bounded example schedules for clear training requests (Upper/Lower, Full Body, PPL, flexible) with time/equipment follow-ups. It does not change plans or diagnose health; minors are directed to appropriate supervision. Gear and Support are grounded in the existing app. Only explicitly clicked allowlisted navigation actions run; no remote tool execution or writes.
- Gemini remains disabled because the site is intended for all ages. No external model is called. A separately approved eligible provider is needed for real generative streaming. Test: `npm run test:sense-session`.

### V30.7 – Mistral online training (activation pending)
- GymFlow is intended for all ages. Gemini Developer API is not used by the public app; its prior developer-only test is preserved in Git history. The new Worker uses Cloudflare-hosted Mistral Small 3.1 (Apache-2.0 model, Vietnamese support). No paid fallback; verify the actual Cloudflare Workers Free plan and provider access before enabling.
- Existing guest/member Auth and training data are untouched. Opt-in model access receives only validated enum/numeric schedule parameters, never raw questions, account IDs, email, auth tokens, history, or journal. Firebase App Check attests the allowed app via a signed project/app JWT; the Worker independently verifies signature, claims and expiration against Google's rotating public JWKS. It rejects other origins, malformed/oversized input and traffic above the approximate Cloudflare per-network/per-location limit. App Check standard tokens are not one-time replay protection on this custom backend; the Cloudflare Free account's daily AI limit is authoritative. Local 3/5 per-tab allowances are UX limits, not server account quotas.
- The real model selects exercise indices and order from an approved blueprint. The Worker parses the provider stream row by row, validates every choice, and emits only trusted text constructed from the existing exercise catalog; no free-form model language, diagnoses, diet advice, dose, links or tools are displayed. If any row is invalid, incomplete or unavailable, the client replaces the partial with the local example and clearly labels it. On close/dismiss/account switch the request cancels and private context resets. Gear and Support continue using the local guide.
- Deploy Worker from `sense-worker/wrangler.jsonc` only on a verified Workers Free account with the AI and rate-limit bindings; check health and run actual protected synthetic QA. Set the exact verified HTTPS Worker endpoint in `sense-ai-config.ts` and enable only after successful provider validation, then build and deploy Firebase Hosting only. No API key in the repository, no new Firestore or Auth settings. `npm run test:sense-worker` tests contract, signed token checks, abuse limits and stream failures without provider traffic.

### V30.8 – Adult-only GymFlow, Gemini Flash-Lite
- Supersedes the V30.7 proposed Mistral rollout; that Worker is **not deployed**. GymFlow is now expressly intended for adults age 18+ only, including guests, registration, member training, and shopping. The whole app is gated before its UI mounts, with an explicit age declaration per tab/session; under-18 choice blocks access. This is self-declaration, not identity or independently verified age. No date of birth is collected.
- Firebase AI Logic uses the Gemini Developer API (Flash-Lite), existing Spark project, reCAPTCHA Enterprise App Check and limited-use tokens, and no exposed Gemini key. Optional AI consent is limited to people in Vietnam; unpaid API prompts and outputs may be used by Google to improve its services. Do not send personal or sensitive data. Do not upgrade billing. Keep the app adult-targeted in marketing and review [provider terms](https://ai.google.dev/gemini-api/terms#age-requirements), regional eligibility and any applicable age-assurance requirements before extending availability.
- Sends fixed plan choices and public exercise labels only. The model selects IDs, and the parser validates each ordered row and completion before rendering known exercise descriptions. No raw generated content, health advice, or autonomous data changes. Local guide is used for other questions and replaces incomplete/failed responses.
- Run all tests, including `npm run test:age-gemini`, and verify actual protected free-tier inference before the Hosting-only production release. Guest and member namespaces and Auth/Firestore rules are unchanged. Guest/member soft 3/5 per-tab limits and provider quotas remain separate.

### V30.12 — Spider Hero Entry
- An interactive successful member login opens the rooftop intro. The existing logo zooms across the screen, the original GymFlow-themed hero overlooks the rainy city, and the account display name appears. The user presses the central ENTRY logo to trigger the swing and enter the dashboard. Registration, guest access, restored sessions and failed logins do not trigger the sequence.
- Original rooftop and two hero poses are generated art, optimized as three WebP assets (under 235 KB total); CSS transforms and opacity handle transitions without a video or 3D engine. Reduced-motion users see an interactive static entry instead. The intro never changes authentication or storage, and the dashboard retains its existing readiness checks.

### V30.13 — Miles Cinematic Motion Capture
- Interactive member login opens the full-body rainy rooftop with WELCOME BACK and the existing Spider ENTRY logo.
- ENTRY plays the approved silent 720p60, 2.75-second cinematic. Human motion capture (CMU 91/53) is retargeted and blended into the user-supplied swing; video loads only after successful login. No runtime 3D renderer or added dependencies.
- Responsive framing, keyboard access, reduced-motion static path, and media-error/timeout bypass preserve dashboard access. Credits: `public/hero-entry/CREDITS.txt`.
