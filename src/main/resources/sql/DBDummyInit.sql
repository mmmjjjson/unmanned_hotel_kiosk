INSERT INTO admin (admin_id, password, admin_name, admin_email, admin_phone, admin_grade, last_login_ip, statement)
VALUES ('admin', '$2a$10$p9NAgxpXX.xFki1xFNOR9OLQqAPFVhEVaQo3zAP0BauaezCWRGBci', '관리자', 'admin@test.com', '010-1234-5678', 'SUPER', '192.168.0.1', 'Working');


# 요일 정책 Dummy
INSERT INTO pricing_policy
(policy_name, repeat_type, repeat_value, start_date, end_date, discount_rate)
VALUES
    ('요일 정책', 'Weekly', '1,2,3,4,5,6,7', '2000-01-01', '2099-12-31', 0);