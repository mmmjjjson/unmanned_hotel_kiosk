package hotel_kiosk.domain.admin;


import lombok.*;

@Data
@ToString
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class Auth {
    private String adminId; // 관리자 ID
    private String password; // 관리자 PW
    private String adminGrade; // 관리자 등급
}