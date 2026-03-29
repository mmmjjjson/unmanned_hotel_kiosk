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


-- 옵션 정보 (**** UI 때문에 더미 데이터 꼭 지켜주세요****)
INSERT INTO option_master (option_name, option_category, option_target, option_price) VALUES
-- 조식 관련
('조식 (성인)', 'Meal', 'Adult', 30000),
('조식 (소인)', 'Meal', 'Child', 18000),

-- 석식 관련
('석식 (성인)', 'Meal', 'Adult', 50000),
('석식 (소인)', 'Meal', 'Child', 30000),

-- 수영장 관련
('수영장 (성인)', 'Leisure', 'Adult', 40000),
('수영장 (소인)', 'Leisure', 'Child', 20000),

-- 헬스장 및 기타 서비스
('헬스장 (1일)', 'Leisure', 'Adult', 10000),
('침구류 추가', 'Consumable', 'Common', 33000),
('어메니티 추가', 'Consumable', 'Common', 5000);
