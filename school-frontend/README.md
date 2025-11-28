# edu-mekong (Starter PWA + PouchDB)

Ứng dụng mẫu MVP cho **edu-mekong** — quản lý hồ sơ học sinh, offline-first với PouchDB.
Ngôn ngữ giao diện: Tiếng Việt.

## Yêu cầu
- Node.js (LTS)
- npm

## Chạy ứng dụng (local)
1. Giải nén / clone project
2. Mở terminal ở thư mục dự án
3. Cài dependencies:
```bash
npm install
```
4. Chạy development server:
```bash
npm run dev
```
Mở `http://localhost:5173`

## Thêm cấu hình đồng bộ (tùy chọn)
Bạn có thể cấu hình `src/db.js` để sync với CouchDB. Mở file `src/db.js`, set `db.remoteUrl` thành đường dẫn CouchDB có username:password, ví dụ:

```js
db.remoteUrl = 'https://username:password@your-couchdb-host/edu_mekong'
```

Sau đó app sẽ cố gắng replicate khi có mạng.

## Gợi ý phát triển tiếp
- Thêm module Giáo viên, Sự cố, Báo cáo.
- Thêm xác thực (Auth) và phân quyền.
- Tạo API trung tâm và bridge sync CouchDB -> PostgreSQL.
- Nén ảnh trước khi upload, xử lý conflicts khi sync.

