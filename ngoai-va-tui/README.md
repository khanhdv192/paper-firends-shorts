# Ngoại và tui · ảnh bài Facebook/Instagram

Ảnh các bài FB/IG của kênh Ngoại và tui đang hẹn trên Buffer. Buffer lấy ảnh qua link raw.githubusercontent.com khoá theo commit.
Trước đây ảnh lấy từ link Google Drive (`lh3.googleusercontent.com`); ngày 29/11/2026 bài #4 lỗi vì Facebook và Instagram không tải được ảnh từ Drive, nên chuyển sang kho này.

- `fbig/<ngày đăng>/NN.jpg`: ảnh theo đúng thứ tự trong bài.
- `fbig/manifest.json`: file, ID ảnh gốc trên Drive, số byte, SHA-256.

## Kiểm tra hằng ngày
- `manifest.json` ghi `media_commit` (commit Buffer đang dùng) và SHA-256 từng ảnh.
- Workflow "Verify Short videos" (`scripts/verify_media.mjs`) kiểm cả ảnh Ngoại và tui cùng với video Paper Friends, mỗi ngày 11:47 giờ VN và mỗi lần đổi `ngoai-va-tui/`: so link khoá commit, nhánh main và bản checkout. Lệch thì workflow báo lỗi qua email GitHub.

## Hẹn giờ tự động (từ 29/11/2026, giống Paper Friends)
- `posts.json`: lịch FB/IG (giờ VN), caption từng mạng, danh sách ảnh, `media_commit`, `approved`.
- Workflow "Schedule Ngoại và tui to Buffer" (`scripts/schedule_nvt.mjs`) chạy 20:05 giờ VN mỗi ngày: hẹn các bài `approved: true` trong `window_days` tới khi hàng chờ Buffer mỗi kênh còn dưới `queue_max`, kiểm SHA-256 ảnh trước khi tạo bài, ghi ID vào `state.json`.
- Secret `BUFFER_API_KEY_NVT` = API key Buffer của tổ chức Ngoại và tui (khác key Paper Friends). Chưa có secret thì workflow báo lỗi, không làm gì.
- Thêm bài mới: chép ảnh vào `fbig/<ngày>/NN.jpg`, thêm vào `manifest.json` (SHA-256), commit; rồi thêm bài vào `posts.json` với `media_commit` = commit vừa có ảnh, `approved: true` khi Khanh đã duyệt caption.
