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

/*INSERT INTO hotel_kiosk.auth (admin_id, password, admin_name, admin_email, admin_phone, admin_grade)
VALUES ('admin', '$2a$10$p9NAgxpXX.xFki1xFNOR9OLQqAPFVhEVaQo3zAP0BauaezCWRGBci', '관리자', 'admin@test.com', '01012345678', 'SUPER');

-- members 더미 (reservations FK 때문에 필요)
INSERT INTO members (member_name, member_phone, member_birth, reg_date, reservation_count, member_point)
VALUES ('테스트', '01011111111', '1990-01-01', CURDATE(), 1, 100);
-- member_no = 1 로 가정*/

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

-- room_status 더미 데이터 (코드 구현 테스트용)
INSERT INTO room_status (room_no, current_status)
VALUES (1101, 'Available'),
       (1102, 'Occupied'),          -- 테스트: 조회 결과에서 제외되어야 함
       (1103, 'Available'),
       (1104, 'Cleaning'),          -- 테스트: 조회 결과에서 제외되어야 함
       (1105, 'Available'),
       (1201, 'Available'),
       (1202, 'Available'),
       (1203, 'Occupied'),          -- 테스트: 조회 결과에서 제외되어야 함
       (1204, 'Available'),
       (1205, 'Cleaning Required'), -- 테스트: 조회 결과에서 제외되어야 함
       (1301, 'Available'),
       (1302, 'Available'),
       (1303, 'Maintenance'),       -- 테스트: 조회 결과에서 제외되어야 함
       (1304, 'Available'),
       (1401, 'Available');

-- members 더미 (reservations FK 때문에 필요)
INSERT INTO members (member_name, member_phone, member_birth, reg_date, reservation_count, member_point)
VALUES ('테스트1', '01022222222', '1990-10-11', CURDATE(), 1, 100),
('테스트2', '01033333333', '1990-02-02', CURDATE(), 1, 100),
('테스트3', '01044444444', '1990-03-04', CURDATE(), 1, 100),
('테스트4', '01055555555', '1990-05-05', CURDATE(), 1, 100),
('테스트5', '01066666666', '1990-06-07', CURDATE(), 1, 100),
('테스트6', '01077777777', '1990-09-08', CURDATE(), 1, 100);
-- member_no = 1 로 가정

-- reservations 더미 (신규 요청: 3/30 ~ 4/1)
INSERT INTO reservations (room_no, member_no, status, checkin_date, checkout_date, reg_people, add_option, pay_status)
VALUES (1101, 1, 'Reserved', '2026-03-30', '2026-04-01', 2, 0, 'Success'),
       (1102, 1, 'Reserved', '2026-03-28', '2026-03-31', 2, 0, 'Success'),
       (1103, 1, 'Reserved', '2026-03-31', '2026-04-02', 2, 0, 'Success'),
       (1104, 1, 'Reserved', '2026-03-29', '2026-04-02', 2, 0, 'Success'),
       (1105, 1, 'Reserved', '2026-03-28', '2026-03-30', 2, 0, 'Success'),
       (1201, 1, 'Reserved', '2026-04-01', '2026-04-03', 2, 0, 'Success'),
       (1202, 1, 'Cancelled', '2026-03-30', '2026-04-01', 3, 0, 'Refund');


-- pricing_policy 더미 데이터
INSERT INTO pricing_policy (policy_name, repeat_type, repeat_value, start_date, end_date, discount_rate)
VALUES ('주말 할증', 'Weekly', '6,7', '2026-01-01', '2026-12-31', 1.2), -- 토/일 20% 할증
       ('봄 성수기', 'None', NULL, '2026-03-28', '2026-04-05', 1.15),   -- 봄 성수기 15% 할증
       ('비수기 할인', 'None', NULL, '2026-05-01', '2026-06-30', 0.9);
-- 비수기 10% 할인

-- pricing_policy_room 더미 데이터
INSERT INTO pricing_policy (policy_name, repeat_type, repeat_value, start_date, end_date, discount_rate)
VALUES ('봄 성수기', 'None', NULL, '2026-03-28', '2026-04-05', 1.15),
       ('주말 할증', 'Weekly', '6,7', '2026-01-01', '2026-12-31', 1.2),
       ('비수기 할인', 'None', NULL, '2026-05-01', '2026-06-30', 0.9);

-- pricing_policy_room (policy_id 1 - 봄 성수기, 전 객실)
INSERT INTO pricing_policy_room (policy_id, room_no, room_price)
VALUES (1, 1101, 172500),
       (1, 1102, 195500),
       (1, 1103, 207000),
       (1, 1104, 207000),
       (1, 1105, 230000),
       (1, 1201, 207000),
       (1, 1202, 241500),
       (1, 1203, 247250),
       (1, 1204, 253000),
       (1, 1205, 276000),
       (1, 1301, 333500),
       (1, 1302, 345000),
       (1, 1303, 363400),
       (1, 1304, 379500),
       (1, 1401, 517500);

-- pricing_policy_room (policy_id 2 - 주말 할증, 전 객실)
INSERT INTO pricing_policy_room (policy_id, room_no, room_price)
VALUES (2, 1101, 180000),
       (2, 1102, 204000),
       (2, 1103, 216000),
       (2, 1104, 216000),
       (2, 1105, 240000),
       (2, 1201, 216000),
       (2, 1202, 252000),
       (2, 1203, 258000),
       (2, 1204, 264000),
       (2, 1205, 288000),
       (2, 1301, 348000),
       (2, 1302, 360000),
       (2, 1303, 379200),
       (2, 1304, 396000),
       (2, 1401, 540000);

-- pricing_policy_room (policy_id 3 - 비수기 할인, 전 객실)
INSERT INTO pricing_policy_room (policy_id, room_no, room_price)
VALUES (3, 1101, 135000),
       (3, 1102, 153000),
       (3, 1103, 162000),
       (3, 1104, 162000),
       (3, 1105, 180000),
       (3, 1201, 162000),
       (3, 1202, 189000),
       (3, 1203, 193500),
       (3, 1204, 198000),
       (3, 1205, 216000),
       (3, 1301, 261000),
       (3, 1302, 270000),
       (3, 1303, 284400),
       (3, 1304, 297000),
       (3, 1401, 405000);
INSERT INTO admin (admin_id, password, admin_name, admin_email, admin_phone, admin_grade, last_login_ip, statement)
VALUES ('admin', '$2a$10$p9NAgxpXX.xFki1xFNOR9OLQqAPFVhEVaQo3zAP0BauaezCWRGBci', '관리자', 'admin@test.com', '010-1234-5678', 'SUPER', '192.168.0.1', 'Working');


# 요일 정책 Dummy
INSERT INTO pricing_policy
(policy_name, repeat_type, repeat_value, start_date, end_date, discount_rate)
VALUES
    ('요일 정책', 'Weekly', '1,2,3,4,5,6,7', '2000-01-01', '2099-12-31', 0);