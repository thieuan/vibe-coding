---
name: gds-inspect
description: Thống kê cell/layer của tệp layout GDS/OASIS, tính diện tích/mật độ, kiểm tra rule đơn giản và so sánh giữa các revision. Dùng khi có yêu cầu "mở GDS", "diện tích layer", "kiểm tra mật độ", "so sánh layout". Bắt buộc sử dụng module Python của klayout (pya).
---

# Kiểm tra & thống kê layout GDS

`.gds` là định dạng nhị phân — **chỉ sử dụng module Python của klayout** (`pip install klayout`).
Cấm tự viết code mới để parse trực tiếp tệp nhị phân GDS.
Vì hoạt động không cần GUI nên có thể dùng trực tiếp trên môi trường server/batch.

## Mẫu cơ bản

```python
import klayout.db as db

ly = db.Layout()
ly.read("chip.gds")
top = ly.top_cell()
print("dbu =", ly.dbu)        # Đơn vị tọa độ (thường là 0.001 = 1nm)
```

## Những việc có thể làm

1. **Tóm tắt cây cell**: Lập bảng phân cấp cell từ top cell, số lượng instance, có mảng (AREF) hay không.
2. **Thống kê layer**: Số lượng hình và tổng diện tích theo từng layer (layer/datatype):
   ```python
   for li in ly.layer_indexes():
       info = ly.get_info(li)
       reg = db.Region(top.begin_shapes_rec(li))
       area_um2 = reg.area() * ly.dbu * ly.dbu     # dbu² → µm²
   ```
3. **Kiểm tra mật độ**: Mật độ kim loại theo từng cửa sổ (window) — cắt `Region` thành các tile để tính tỷ lệ diện tích,
   báo cáo các tile nằm ngoài tiêu chuẩn (ví dụ: M1 20~80%) kèm theo tọa độ.
4. **Sàng lọc rule đơn giản**: Phát hiện ứng viên vi phạm độ rộng/khoảng cách tối thiểu —
   xuất kết quả `reg.width_check(w)` / `reg.space_check(s)` thành danh sách tọa độ marker.
5. **Diff giữa các revision**: So sánh hai tệp GDS bằng `Region` XOR theo từng layer, tóm tắt diện tích và vị trí khác biệt.

## Quy tắc tuyệt đối — Đơn vị

- Tọa độ KLayout là **số nguyên dbu**. Khi báo cáo bằng µm, bắt buộc phải nhân với `ly.dbu`.
  (Diện tích là `dbu²` nên phải nhân **hai lần**.) Nếu nhầm thành µm sẽ sai lệch 1.000 lần.

## Giới hạn (Những việc skill không làm)

- Phán quyết sign-off DRC/LVS thuộc về công cụ EDA chuyên dụng — ở đây chỉ dừng lại ở **sàng lọc ứng viên · thống kê · báo cáo**.
- Việc chỉnh sửa layout (thêm/xóa hình) chỉ thực hiện khi người dùng yêu cầu rõ ràng và chỉ định cell/layer mục tiêu,
  bản sửa đổi bắt buộc phải lưu thành tệp mới (`ly.write("chip_mod.gds")`).

## Bảo mật

- Layout là tài sản thiết kế cốt lõi. Chỉ xử lý trong môi trường được công ty phê duyệt và không đưa tọa độ hay cấu trúc ra bên ngoài.
