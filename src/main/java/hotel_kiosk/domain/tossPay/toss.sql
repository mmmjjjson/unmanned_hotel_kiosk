-- 결제 주문 테이블
CREATE TABLE toss_payment
(
    pno           BIGINT       NOT NULL PRIMARY KEY AUTO_INCREMENT COMMENT '프라이머리 키',
    payment_id    VARCHAR(100) NOT NULL UNIQUE COMMENT '결제번호',
    room_name     VARCHAR(50)  NOT NULL COMMENT '객실명',
    guest_name    VARCHAR(20)  NOT NULL COMMENT '예약자명',
    guest_phone   VARCHAR(13)  NOT NULL COMMENT '예약자 연락처',
    amount        INT          NOT NULL COMMENT '결제 금액',
    payment_key   VARCHAR(200) UNIQUE COMMENT '토스 결제 키 (승인 후 발급되므로 NULL 허용)',
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시'

) COMMENT = '토스페이먼츠 결제 주문';

-- 결제 로그 테이블
CREATE TABLE toss_log
(
    lno            BIGINT PRIMARY KEY NOT NULL AUTO_INCREMENT COMMENT '프라이머리 키',
    payment_id     VARCHAR(100)       NOT NULL COMMENT '결제번호',
    payment_key    VARCHAR(200) COMMENT '토스 결제 키',
    result_code    VARCHAR(20) COMMENT '결과코드 (성공/실패)',
    result_message VARCHAR(500) COMMENT '결과 메시지',
    log_content    TEXT COMMENT '로그 기록',
    created_at     DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
    FOREIGN KEY (payment_id) REFERENCES toss_payment (payment_id)
) COMMENT = '토스페이먼츠 결제 로그';
