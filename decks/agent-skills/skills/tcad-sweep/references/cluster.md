# Quy tắc submit lên cluster (Vị trí mẫu thực hành — hãy thay bằng môi trường của nhóm bạn)

- Lệnh submit: `bsub -q tcad -n 4 -o %J.log stcad run.cmd` *(ví dụ — hãy thay bằng tên queue của nhóm)*
- License: Chạy đồng thời tối đa 8 split. Phần vượt quá đưa vào hàng đợi chờ.
- Khuyến khích chạy sweep khối lượng lớn vào ban đêm (sau 20 giờ), ban ngày chạy tối đa 4 split.
- Quy tắc thư mục kết quả: `/proj/<mã_đề_tài>/splits/<tổ_hợp_điều_kiện>/`
