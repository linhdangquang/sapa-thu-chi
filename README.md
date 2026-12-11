# Sổ chuyến

Web thu chi cho nhóm bạn đi Sapa: ghi khoản chi, chia đều (hoặc chia cho một số người), góp và chi từ quỹ chung, xem ai trả bao nhiêu và chốt sổ bằng một danh sách chuyển khoản gọn.

- React + Vite, dữ liệu Supabase (không cần đăng nhập, link chuyến là quyền truy cập).
- Chưa cấu hình Supabase thì app chạy **chế độ demo**: dữ liệu mẫu lưu trong `localStorage` của trình duyệt.
- Tiếng Việt, tối ưu cho điện thoại, tiền VND.

## Chạy thử

```bash
npm install
npm run dev
```

Mở URL Vite in ra. Chế độ demo có sẵn chuyến mẫu “Ae mình đi Sapa” (5 người, 8 khoản chi).

## Nối Supabase (khoảng 5 phút)

1. Tạo project mới tại [supabase.com](https://supabase.com).
2. Mở **SQL Editor**, dán toàn bộ `supabase/schema.sql`, bấm **Run**.
3. Vào **Project Settings → API**, copy **Project URL** và **anon public key**.
4. Tạo file `.env` từ mẫu:

```bash
cp .env.example .env
```

```env
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

5. Khởi động lại `npm run dev`. App chuyển sang chế độ Supabase: bấm **Chia sẻ** để lấy link `?trip=...` gửi cho cả nhóm.

Realtime đã bật trong schema để máy khác thấy khoản mới sau vài giây.

## Deploy

- Bản đang chạy: https://linhdangquang.github.io/sapa-thu-chi/ (GitHub Pages, phục vụ từ nhánh `gh-pages`).
- Cập nhật: `npm run build` rồi đẩy nội dung `dist/` lên nhánh `gh-pages` (kèm file `.nojekyll`).
- Muốn tự động bằng GitHub Actions: thêm workflow build + deploy; token `gh` hiện tại cần thêm scope `workflow` để đẩy file workflow.
- Vẫn có thể deploy `dist/` lên Vercel, Netlify, Cloudflare Pages; nhớ khai báo hai biến `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY` trong Environment Variables.

## Bảo mật

Link chuyến là quyền truy cập: ai có link đều đọc và sửa được sổ của chuyến đó. Anon key nằm trong bundle là bình thường với Supabase, nhưng schema này **không dành cho dữ liệu nhạy cảm**. Nếu sau này cần chặt hơn, thêm Supabase Auth và policy theo thành viên.

## Ghi chú

- Tiền là số nguyên VND; phần lẻ khi chia được dồn 1 ₫ cho những người đầu danh sách để tổng luôn khớp.
- Nút **Đã trả** ghi lại một lượt chuyển; bấm nút hoàn tác trong “Đã soát” để bỏ.
- **Quỹ chung** là một thành viên ảo ẩn khỏi danh sách người: góp quỹ ghi thành một lượt chuyển vào quỹ, khoản chi từ quỹ chọn “Quỹ chung” ở ô Người trả. Số dư quỹ tự trừ vào lượt chốt sổ.
- Project Supabase tạo trước bản có quỹ chung: chạy lại `supabase/schema.sql` để thêm cột `is_fund` (các lệnh `alter table ... if not exists` an toàn khi chạy lại).
- Demo lưu ở `localStorage` key `sochuyen.demo.v1`; xoá key này để nạp lại dữ liệu mẫu.
- Test thuật toán chia tiền/chốt sổ: `npm test`.