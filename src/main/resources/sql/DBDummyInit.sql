INSERT INTO admin (admin_id, password, admin_name, admin_email, admin_phone, admin_grade)
VALUES ('admin', '$2a$10$p9NAgxpXX.xFki1xFNOR9OLQqAPFVhEVaQo3zAP0BauaezCWRGBci', '관리자', 'admin@test.com', '01012345678',
        'SUPER');

-- 객실 정보 (*** 추후 img_url 추가 필요 ***)
INSERT INTO room_master (room_no, room_name, room_type, room_view, room_floor, base_price, max_people, bed_type, area,
                         rating, room_status)
VALUES (1101, '스탠다드 시티', 'Standard', 'City', 11, 150000, 2, '더블 1', 26.0, 4.2, 'active'),
       (1102, '슈페리어 시티', 'Superior', 'City', 11, 170000, 2, '퀸 1', 30.0, 4.5, 'active'),
       (1103, '스탠다드 트윈 오션', 'Standard', 'Ocean', 11, 180000, 2, '싱글 2', 26.0, 4.1, 'active'),
       (1104, '슈페리어 마운틴', 'Superior', 'Mountain', 11, 180000, 2, '퀸 1', 30.0, 4.3, 'active'),
       (1105, '슈페리어 오션', 'Superior', 'Ocean', 11, 200000, 2, '퀸 1', 30.0, 4.5, 'active'),
       (1201, '슈페리어 시티', 'Superior', 'City', 12, 180000, 2, '퀸 1', 30.0, 4.4, 'active'),
       (1202, '디럭스 시티', 'Deluxe', 'City', 12, 210000, 3, '킹 1', 38.0, 4.5, 'active'),
       (1203, '디럭스 마운틴', 'Deluxe', 'Mountain', 12, 215000, 3, '킹 1', 38.0, 4.6, 'active'),
       (1204, '디럭스 트윈 오션', 'Deluxe', 'Ocean', 12, 220000, 3, '퀸 1 + 싱글 1', 38.0, 4.7, 'active'),
       (1205, '디럭스 킹 오션', 'Deluxe', 'Ocean', 12, 240000, 3, '킹 1', 38.0, 4.8, 'active'),
       (1301, '스위트 패밀리 시티', 'Suite', 'City', 13, 290000, 4, '퀸 1 + 싱글 2', 52.0, 4.6, 'active'),
       (1302, '스위트 더블 마운틴', 'Suite', 'Mountain', 13, 300000, 4, '킹 2', 55.0, 4.7, 'active'),
       (1303, '스위트 더블 레이크', 'Suite', 'Lake', 13, 316000, 4, '킹 2', 55.0, 4.9, 'active'),
       (1304, '스위트 더블 오션', 'Suite', 'Ocean', 13, 330000, 4, '킹 2', 55.0, 4.8, 'active'),
       (1401, '로얄 스위트 오션', 'Suite', 'Ocean', 14, 450000, 5, '킹 2', 65.0, 5.0, 'active');

