# Ngoại và tui · ảnh bài Facebook/Instagram

Ảnh các bài FB/IG của kênh Ngoại và tui đang hẹn trên Buffer. Buffer lấy ảnh qua link raw.githubusercontent.com khoá theo commit.
Trước đây ảnh lấy từ link Google Drive (`lh3.googleusercontent.com`); ngày 29/11/2026 bài #4 lỗi vì Facebook và Instagram không tải được ảnh từ Drive, nên chuyển sang kho này.

- `fbig/<ngày đăng>/NN.jpg`: ảnh theo đúng thứ tự trong bài.
- `fbig/manifest.json`: file, ID ảnh gốc trên Drive, số byte, SHA-256.

## Kiểm tra hằng ngày
- `manifest.json` ghi `media_commit` (commit Buffer đang dùng) và SHA-256 từng ảnh.
- Workflow "Verify Short videos" (`scripts/verify_media.mjs`) kiểm cả ảnh Ngoại và tui cùng với video Paper Friends, mỗi ngày 11:47 giờ VN và mỗi lần đổi `ngoai-va-tui/`: so link khoá commit, nhánh main và bản checkout. Lệch thì workflow báo lỗi qua email GitHub.
