# Ông bà nhà tôi · ảnh bài Facebook/Instagram

Ảnh các bài FB/IG của kênh Ông bà nhà tôi đang hẹn trên Buffer. Buffer lấy ảnh qua link raw.githubusercontent.com khoá theo commit.
Trước đây ảnh lấy từ link Google Drive (`lh3.googleusercontent.com`). Ngày 30/11/2026 bài FB #2 lỗi "trouble uploading that image", nên chuyển sang kho này, giống Ngoại và tui.

- `fbig/<ngày đăng>/NN.jpg`: ảnh carousel Instagram (và ảnh bài nhẹ) theo đúng thứ tự trong bài.
- `fbig/<ngày đăng>/fb.jpg`: **Facebook đăng 1 tấm 4:5 gom 4–6 tranh** (Khanh 30/11), dựng bằng `fbpage_obnt.py` của máy dựng.
- `fbig/manifest.json`: file, ID ảnh gốc trên Drive, số byte, SHA-256, `media_commit`.
- `posts.json`: lịch FB/IG (giờ VN), caption từng mạng, ảnh, `approved`. `state.json`: ID bài đã hẹn trên Buffer.

## Hẹn giờ tự động
- Workflow "Schedule Ông bà nhà tôi to Buffer" (`scripts/schedule_nvt.mjs`, `CHANNEL_DIR=ong-ba-nha-toi`) chạy 12:25 và 19:35 giờ VN mỗi ngày.
- Secret `BUFFER_API_KEY_OBNT` = API key Buffer của tổ chức Ông bà nhà tôi (`6b07e190528590df52113663`).
- Thêm bài mới: chép ảnh vào `fbig/<ngày>/`, thêm vào `manifest.json`, commit; rồi thêm bài vào `posts.json` với `media_commit` = commit vừa có ảnh, `approved: true` khi Khanh đã duyệt caption.
