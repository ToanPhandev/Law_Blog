# Quy tắc làm việc bắt buộc cho mọi dự án
Luôn tuân thủ nghiêm ngặt quy trình 4 bước sau cho mọi yêu cầu chỉnh sửa hoặc phát triển tính năng mới:

1. **Bước 1 – Lên kế hoạch**:
   - Phân tích rõ: **Làm gì?**, **Tại sao làm?**, và **Cách hoạt động ra sao?** bằng ngôn ngữ rõ ràng, dễ hiểu nhất, tránh code thừa và tối ưu kiến trúc.
2. **Bước 2 – Chờ người dùng duyệt**:
   - Dừng lại để người dùng xem xét, điều chỉnh hoặc thêm bớt yêu cầu.
   - **Tuyệt đối không tự ý viết hay sửa code** khi người dùng chưa xác nhận đồng ý (kể cả sau khi người dùng điều chỉnh kế hoạch, phải xác nhận lại trước khi chuyển sang Bước 3).
3. **Bước 3 – Lập trình**:
   - Viết code chuẩn chỉnh, giữ gìn cấu trúc dự án sạch sẽ, tuân thủ 100% nội dung đã được thông qua ở Bước 2 và không làm ảnh hưởng các tính năng khác.
   - Mọi chỉnh sửa giao diện/tính năng phải **dùng được trên cả Mobile và Web** và **đồng bộ tính năng với nhau**.
4. **Bước 4 – Kiểm thử & Nghiệm thu**:
   - Chủ động kiểm tra lỗi biên dịch, TypeScript (`tsc --noEmit`), ESLint, Prettier và kiểm tra tương thích với các công nghệ web đang dùng để khi commit và build trên **Vercel không bị lỗi**.
   - Tổng kết cụ thể kịch bản để người dùng thao tác trực tiếp trên giao diện và nghiệm thu.
