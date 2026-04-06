//package hotel_kiosk.dto.customer;
//
//import lombok.*;
//import org.springframework.data.relational.core.sql.In;
//
//import java.time.LocalDate;
//import java.time.LocalDateTime;
//
//@Data
//@Builder
//@ToString
//@EqualsAndHashCode(of="reservationId")
//@AllArgsConstructor
//@NoArgsConstructor
//public class ReservationDTO {
//    private Integer reservationId;       // 예약 번호
//    private Integer roomNo;               // 객실 호수 (FK),
//    private Long memberNo;            // 고객 번호 (FK),
//    private String status;            // 예약 상태 ('Reserved', 'In', 'Out', 'Cancelled')
//    private LocalDate checkinDate;    // 입실 예정 날짜
//    private LocalDate checkoutDate;   // 퇴실 예정 날짜
//    private LocalDateTime checkInAt;  // 실제 입실 일시
//    private LocalDateTime checkOutAt; // 실제 퇴실 일시
//    private Integer regPeople;            // 예약 인원
//    private String parkingNum;        // 주차 등록 번호
//    private Integer addOption;            // 옵션 추가 여부 (0 = false, 1 = true)
//    private String payStatus;         // 결제 여부 ('Success', 'Waiting', 'Refund', 'Failed')
//    private String smsStatus;         // 예약 완료 문자 발송 여부 ('Success', 'Sending', 'Failed')
//
//    private String memberName;          // members에서 조인해서 가져옴
//}
