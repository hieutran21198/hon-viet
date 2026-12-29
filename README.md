# Cải Lương 3D · Hồn Việt Trong Diện Mạo Số

[Trải nghiệm bản demo](https://hieutran21198.github.io/hon-viet/) · [Tra cứu vé mẫu](https://hieutran21198.github.io/hon-viet/tra-cuu/) · [GitHub Actions](https://github.com/hieutran21198/hon-viet/actions/workflows/pages.yml)

Bản demo tĩnh của dự án Hồn Việt, xây dựng bằng Next.js, React và Three.js. Lịch diễn, giá vé và trạng thái ghế đều là dữ liệu minh hoạ.

## Trải nghiệm

1. Mở sân khấu 3D. Có thể chọn ảnh hoặc video từ thiết bị để thử trình chiếu tại chỗ.
2. Chọn suất diễn và tối đa 8 ghế. Trình duyệt thiếu WebGL 2 sẽ dùng ảnh tĩnh và sơ đồ 2D.
3. Xác nhận đặt thử, lưu mã đơn rồi chọn **Mô phỏng thanh toán**. Không chuyển tiền.
4. Mở **Tra cứu đơn / vé** để xem vé và mã QR minh hoạ cho từng ghế.

Trang lưu tối đa 20 đơn gần nhất trong `localStorage` của trình duyệt. Xoá dữ liệu trang sẽ xoá đơn. Không thu tên, email hay số điện thoại. Bản Pages không đồng bộ giữa các máy, giữ chỗ thật, nhận thanh toán, cấp vé vào cửa hoặc chạy trang quản trị và API Supabase.

## Chạy trên máy

Dùng Node.js 24 và npm. Không cần tệp môi trường hay khoá dịch vụ.

```sh
npm ci --ignore-scripts
npm run dev
```

Mở http://localhost:3000. Kiểm tra bản xuất tĩnh bằng các lệnh sau.

```sh
npm run lint
NEXT_PUBLIC_BASE_PATH=/hon-viet npm run build
```

## Cập nhật trang

- Sửa thông tin, lịch và giá tại `src/data/show.ts`. Sơ đồ ghế nằm ở `src/data/seats.ts`.
- Để đổi phông sân khấu, thêm tệp vào `public/images/` và sửa `STAGE_MEDIA` trong `src/data/stageMedia.ts`. Giữ tiền tố `base` để đường dẫn hoạt động trên Pages.
- Pull request vào `main` được kiểm tra lint và build. Mỗi lần đẩy hoặc gộp thay đổi vào `main`, [workflow Pages](.github/workflows/pages.yml) tự xuất thư mục `out/` và triển khai lên GitHub Pages. Có thể chạy lại từ tab Actions.
- Chỉ đưa nội dung dành cho công chúng vào repo. Mọi tệp trong `public/` được phát hành cùng website.
