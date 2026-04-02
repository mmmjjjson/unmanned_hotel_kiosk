package hotel_kiosk.dto.admin;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class InformBoardDTO {
    private Long informId; // '게시글 ID'
    private String title; // '게시글 제목'
    private String content; // '게시글 내용'
    private String writer; // '작성자'
    private LocalDate regDate; // '작성일'
    private LocalDate modDate; // '수정일'
}
