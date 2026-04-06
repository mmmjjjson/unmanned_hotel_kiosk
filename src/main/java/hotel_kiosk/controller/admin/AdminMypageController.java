package hotel_kiosk.controller.admin;

import hotel_kiosk.dto.admin.AdminDTO;
import hotel_kiosk.service.admin.AdminAuthService;
import hotel_kiosk.service.admin.AdminMypageService;
import hotel_kiosk.service.admin.AdminService;
import hotel_kiosk.service.admin.EmailAuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/mypage")
@RequiredArgsConstructor
public class AdminMypageController {
    private final AdminService adminService;
    private final EmailAuthService emailAuthService;
    private final AdminMypageService adminMypageService;

    /* 관리자 개인정보 조회 */
    @GetMapping("")
    public ResponseEntity<AdminDTO> getMyInfo(Authentication auth) {
        String adminId = auth.getName();

        return ResponseEntity.ok(adminService.getOne(adminId));
    }

    /* 관리자 개인정보 수정 */
    @PutMapping("")
    public ResponseEntity<Void> updateMyInfo(
            Authentication auth,
            @RequestBody AdminDTO adminDTO
    ) {
        String adminId = auth.getName();

        adminDTO.setAdminId(adminId);
        adminService.modify(adminDTO);

        return ResponseEntity.noContent().build();
    }

    /* 관리자 개인 비밀번호 수정 */
    @PatchMapping("/password")
    public ResponseEntity<Void> changePassword(
            Authentication auth,
            @RequestBody Map<String, String> body
    ) {
        String adminId = auth.getName();

        String currentPw = body.get("currentPassword");
        String newPw = body.get("newPassword");

        if (currentPw == null || newPw == null ||
                currentPw.isBlank() || newPw.isBlank()) {
            throw new IllegalArgumentException("비밀번호 값이 없습니다.");
        }

        adminMypageService.changePassword(adminId, currentPw, newPw);

        return ResponseEntity.noContent().build();
    }
}
