package hotel_kiosk.domain.admin;

import java.time.LocalDateTime;

public class RoomMaster {
    private Integer room_no; // '객실 호수'
    private String room_name; // '객실명'
    private String room_type; // '객실 종류'
    private String room_view; // '객실 조망'
    private Integer room_floor; // '객실 층수'
    private Integer base_price; // '객실 기본 숙박 요금'
    private Integer max_people; // '객실 제한 인원'
    private String bed_type; // '침대 종류'
    private Double area; // '객실 면적'
    private Double rating; // '객실 평점'
    private String image_url; // '객실 이미지 경로'
    private LocalDateTime updated_at; // '객실 정보 마지막 수정 일시'
    private String room_status; // '객실 활성화/비활성화 여부'   ------------------***
}
