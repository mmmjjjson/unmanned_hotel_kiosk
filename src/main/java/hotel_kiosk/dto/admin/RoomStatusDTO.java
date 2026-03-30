package hotel_kiosk.dto.admin;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.time.LocalDateTime;

@Builder
@ToString
@AllArgsConstructor
@NoArgsConstructor
public class RoomStatusDTO {
    private Integer roomNo; // '객실 호수'
    private String currentStatus; // '객실 상태'
    private LocalDateTime updatedAt; // '객실 상태 마지막 수정 일시'
}
