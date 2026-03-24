package hotel_kiosk.domain.admin;

import java.time.LocalDate;

public class InformBoard {
    private Long inform_id; // '게시글 ID'
    private String title; // '게시글 제목'
    private String content; // '게시글 내용'
    private String writer; // '작성자'
    private LocalDate reg_date; // '작성일'
    private LocalDate mod_date; // '수정일'
}
