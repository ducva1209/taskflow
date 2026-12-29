# TaskFlow — Hướng dẫn sử dụng

**Link app:** https://ducva1209.github.io/taskflow/

TaskFlow là app quản lý công việc cá nhân dạng PWA (Progressive Web App): cài lên màn hình chính như app thường, mở là vào thẳng **Today**, dùng được cả khi offline. Miễn phí hoàn toàn, không cần đăng ký tài khoản.

---

## 1. Cài app lên điện thoại Android

1. Mở **Chrome** trên điện thoại, vào link: `https://ducva1209.github.io/taskflow/`
2. Chrome sẽ hiện thanh **“Cài đặt TaskFlow”** (hoặc thẻ *Cài TaskFlow lên màn hình chính* trong trang Today) → bấm **Cài đặt**.
   - Nếu không thấy: bấm menu **⋮** (góc trên phải) → **Cài đặt ứng dụng** / **Thêm vào màn hình chính** → **Cài đặt**.
3. Icon TaskFlow (ô tím có dấu ✓) xuất hiện trên màn hình chính / ngăn kéo ứng dụng. Từ giờ mở từ icon này: app chạy toàn màn hình, có màn hình khởi động, không còn thanh địa chỉ.
4. **Mẹo:** nhấn giữ icon TaskFlow để thấy 2 lối tắt: *Thêm việc* và *Ghi nhanh* (vào thẳng Inbox).
5. **Chia sẻ vào Inbox:** ở bất kỳ app nào (Chrome, Zalo, Gmail…), chọn *Chia sẻ* → **TaskFlow** → nội dung được lưu ngay vào Inbox.

**iPhone (Safari):** mở link → nút **Chia sẻ** → **Thêm vào MH chính**. (Thông báo trên iPhone cần iOS 16.4+ và phải mở app từ màn hình chính.)

**Bật thông báo nhắc nhở:** Settings → *Thông báo nhắc nhở* → **Bật thông báo** → Cho phép.

---

## 2. Sử dụng nhanh

| Màn hình | Dùng để |
|---|---|
| **Today** | Mặc định khi mở app. Ngày hiện tại, thanh tiến độ, việc **Quá hạn**, **Hôm nay**, **Đã hoàn thành**, **Sắp đến hạn (7 ngày)**. |
| **Calendar** | Xem theo **Ngày / Tuần / Tháng**, lọc theo danh mục & ưu tiên, danh sách deadline 30 ngày tới. |
| **Inbox** | Ghi nhanh mọi ý tưởng chưa cần phân loại. Sau đó: **Làm hôm nay** hoặc **Thành việc** (mở form để thêm ngày, deadline, danh mục). |
| **All Tasks** | Tìm kiếm, tab *Đang mở / Quá hạn / Hoàn thành / Tất cả*, lọc danh mục & ưu tiên. |
| **Settings** | Danh mục, sao lưu/khôi phục, đồng bộ, thông báo, cài app. |

**Thao tác chính**

- **Nút (+)** góc dưới phải: thêm việc. Gõ tên → **Enter** là lưu ngay (mặc định: hôm nay, ưu tiên trung bình). Chọn nhanh ngày / ưu tiên / danh mục bằng các nút chip.
- Mở **“Ghi chú, deadline, nhắc nhở & trạng thái”** để thêm mô tả, deadline + giờ, giờ nhắc, trạng thái *Chưa làm / Đang làm / Hoàn thành*.
- **Chạm vòng tròn** bên trái để đánh dấu hoàn thành (có nút *Hoàn tác*). Màu vòng tròn = ưu tiên: đỏ Cao, cam Trung bình, xám Thấp.
- **Chạm vào công việc** để sửa. Trong đó có: **Dời ngày** (hôm nay / ngày mai / +1 ngày / tuần sau), **Nhân bản**, **Google Cal** (thêm vào Google Calendar để chắc chắn được nhắc), **Xóa** (có hoàn tác).
- Mục **Quá hạn** có nút **“Dời sang hôm nay”** để dời tất cả một lần.
- Việc lên lịch hôm trước nhưng chưa xong sẽ tự sang **Quá hạn** (nếu không có deadline) — không bị “trôi mất”.
- Trên máy tính: phím **N** = thêm việc, **/** = tìm kiếm, **Esc** = đóng form.

**Danh mục có sẵn:** HOYA, Học tập (HUST/NAIST/Nghiên cứu), Personal, Finance, Projects, Other. Thêm/sửa/xóa trong Settings → Danh mục (xóa danh mục thì các việc thuộc nó chuyển thành “không danh mục”, không bị mất).

---

## 3. Sao lưu & khôi phục dữ liệu

Dữ liệu lưu ngay trong bộ nhớ của app trên thiết bị (không mất khi đóng app/tải lại trang). **Chỉ mất nếu bạn gỡ app hoặc xóa dữ liệu trình duyệt**, vì vậy nên:

**Sao lưu (xuất file)**
1. Settings → *Sao lưu & khôi phục* → **Xuất file sao lưu** → file `taskflow-backup-YYYY-MM-DD.json` được lưu vào thư mục *Download*.
2. Hoặc **Chia sẻ / lưu Drive** → chọn Google Drive / Zalo / Gmail để cất file ở nơi an toàn.
3. App hiển thị “Sao lưu gần nhất: … ngày trước” để nhắc bạn. Khuyến nghị: 1–2 tuần/lần (không cần nếu đã bật đồng bộ).

**Khôi phục (nhập file)**
1. Settings → **Nhập từ file** → chọn file `.json` đã sao lưu.
2. Chọn:
   - **Gộp**: giữ dữ liệu hiện tại, thêm/cập nhật từ file (không tạo bản trùng).
   - **Thay thế toàn bộ**: dữ liệu trên máy trở về đúng như trong file.

---

## 4. Đồng bộ điện thoại ↔ máy tính (miễn phí, tùy chọn)

Đồng bộ qua một **GitHub Gist riêng tư** trong tài khoản GitHub của bạn — không tốn phí, không cần server.

1. Trên máy tính, mở https://github.com/settings/tokens/new?scopes=gist&description=TaskFlow%20sync
   - *Note*: TaskFlow sync · *Expiration*: **No expiration** · chỉ tick **gist** → **Generate token** → copy token (`ghp_…`).
2. Mở TaskFlow → Settings → *Đồng bộ* → dán token → **Kết nối**.
3. Làm lại bước 2 trên điện thoại với **cùng token**. App tự tìm đúng Gist và gộp dữ liệu hai bên.
4. Từ đó app tự đồng bộ khi mở app, khi quay lại app, và vài giây sau mỗi thay đổi. Có nút **Đồng bộ ngay** nếu muốn.

Lưu ý: token chỉ được lưu trên thiết bị của bạn và chỉ có quyền đọc/ghi Gist. Khi sửa cùng một việc trên hai máy, bản sửa sau cùng được giữ. Gist này cũng chính là một bản sao lưu tự động trên cloud.

---

## 5. Về thông báo nhắc deadline

- App nhắc theo **“Nhắc nhở lúc”** của từng việc khi app đang mở hoặc vừa chạy nền; nếu lỡ giờ khi app đóng, app sẽ nhắc ngay khi bạn mở lại (trong vòng 24h).
- PWA miễn phí không có server đẩy thông báo nên **không đảm bảo nhắc khi app đã bị tắt hẳn**. Với việc quan trọng, mở việc → **Google Cal** → lưu sự kiện: Google Calendar sẽ nhắc chắc chắn.

---

## 6. Có cần đóng gói APK không?

**Không cần.** PWA cài qua Chrome trên Android đã là một “WebAPK” thật: có icon, splash, chạy toàn màn hình, nằm trong danh sách ứng dụng, nhận Share, hoạt động offline — giống app native cho nhu cầu này.

Nếu sau này muốn file `.apk` (ví dụ để cài trên máy không có Chrome hoặc đưa lên Google Play): dùng **PWABuilder** (https://www.pwabuilder.com) → nhập link app → *Package for stores* → *Android* → tải về APK/AAB ký sẵn (miễn phí, ~5 phút, không cần viết thêm code). APK đó chỉ là “vỏ” (Trusted Web Activity) mở chính web app này, nên dữ liệu và cập nhật vẫn dùng chung.

---

## 7. Cập nhật app

Khi có phiên bản mới, app tự tải nền và hiện thông báo **“Đã có phiên bản mới — Tải lại”**. Dữ liệu không bị ảnh hưởng.
