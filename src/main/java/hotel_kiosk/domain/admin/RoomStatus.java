package hotel_kiosk.domain.admin;

import java.time.LocalDateTime;

import lombok.*;

@Getter
@ToString
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RoomStatus {
    private Integer roomNo; // '객실 호수'
    private String currentStatus; // '객실 상태'
    private LocalDateTime updatedAt; // '객실 상태 마지막 수정 일시'
}
