package hotel_kiosk.dto.customer;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class TossPaymentDTO {
    /*
    결제 할 때 필요한 정보
    1. 결제 번호 ->
     */
    private Long pno;               // 프라이머리 키
    private String paymentId;       // 결제번호 -> payments 테이블
    private String roomNo;          // 객실호수 -> reservations 테이블
    private String memberName;      // 예약자명 -> members 테이블
    private String memberPhone;     // 예약자 연락처 -> members 테이블
    private int total_charge;       // 최종 결제 금액 -> payments 테이블
    private String tossKey;         // 토스 결제 키 -> 자동 입력!?
    private LocalDateTime createdAt; // 생성일시 -> LocalDateTime.now()
}