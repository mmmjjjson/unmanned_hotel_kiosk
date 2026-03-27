INSERT INTO hotel_kiosk.auth (admin_id, password, admin_name, admin_email, admin_phone, admin_grade)
VALUES ('admin', '$2a$10$p9NAgxpXX.xFki1xFNOR9OLQqAPFVhEVaQo3zAP0BauaezCWRGBci', '관리자', 'admin@test.com', '01012345678', 'SUPER');

INSERT INTO hotel_kiosk.members (member_name, member_phone, member_birth, reg_date, reservation_count)
    VALUES ('test', '01000000000', localtime, localtime, 1);

INSERT INTO hotel_kiosk.reservations (room_no, member_no, status, checkin_date, checkout_date, reg_people, add_option)
VALUES (1000, 1, 'Reserved', localtime, '2026-03-28 12:00:00', 2, 0);