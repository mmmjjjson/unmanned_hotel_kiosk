package hotel_kiosk.dto.tossPay;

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
    private Long pno;               // 프라이머리 키
    private String paymentId;       // 결제번호
    private String roomName;        // 객실명
    private String guestName;       // 예약자명
    private String guestPhone;      // 예약자 연락처
    private int amount;             // 결제 금액
    private String paymentKey;      // 토스 결제 키
    private LocalDateTime createdAt; // 생성일시
}
