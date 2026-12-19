# Thông số quy trình khắc ăn mòn ES-2041 (Thực hành giả lập)

> Tài liệu này là văn bản **giả lập** phục vụ thực hành workshop. Không liên quan đến quy trình thực tế.

## 1. Phạm vi áp dụng
Thông số này áp dụng cho dòng recipe P-OX-ETCH trong quy trình khắc ăn mòn màng oxit trên thiết bị ETCH-01/02.

## 2. Điều kiện quy trình
| Hạng mục | Tiêu chuẩn | Ghi chú |
|---|---|---|
| Áp suất quy trình | 55 ± 5 mTorr | Phán định sau 30 s ổn định |
| Công suất nguồn RF (Source) | 800 ± 20 W | |
| Công suất RF Bias | 120 ± 10 W | |
| Nhiệt độ mâm kẹp (Chuck) | 40 ± 2 °C | |
| Lưu lượng C4F8 | 45 ± 2 sccm | MFC-1 |
| Lưu lượng O2 | 8 ± 1 sccm | MFC-3 |

## 3. Tiêu chuẩn dừng quy trình
- Nếu áp suất quy trình **vượt quá 120 mTorr thì dừng quy trình** và thông báo cho đội thiết bị.
- Nếu công suất phản xạ RF (RF reflected power) vượt quá 60 W trong 3 giây trở lên thì tạm giữ (hold) lot đó.
- Khi không phát hiện tín hiệu điểm cuối (endpoint), chỉ cho phép chuyển sang chế độ thời gian 1 lần.

## 4. Biện pháp tiếp theo
Sau khi hoàn thành khắc ăn mòn, thực hiện ổn định buồng (chamber seasoning) mỗi 25 lot. Quy trình xả khẩn cấp tuân theo Mục 5 của thông số an toàn SF-9001.
