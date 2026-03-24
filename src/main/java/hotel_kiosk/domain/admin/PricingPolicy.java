package hotel_kiosk.domain.admin;

import java.time.LocalDate;

public class PricingPolicy {
    private Long policy_id; // '요금 정책 ID'
    private String policy_name; // '요금 정책 이름'
    private String repeat_type; // '반복 주기'
    private String repeat_value; // '반복 조건'
    private LocalDate start_date; // '요금 적용 시작일'
    private LocalDate end_date; // '요금 적용 종료일'
    private Double discount_rate; // '할인율'
}
