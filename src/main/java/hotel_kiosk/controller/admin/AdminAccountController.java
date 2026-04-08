package hotel_kiosk.controller.admin;

import hotel_kiosk.dto.admin.AdminDTO;
import hotel_kiosk.service.admin.AdminAccountService;
import hotel_kiosk.service.admin.AdminAuthService;
import hotel_kiosk.service.admin.AdminService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Log4j2
@RestController
@RequestMapping("/api/admin/account")
@RequiredArgsConstructor
public class AdminAccountController {
    private final AdminService adminService;
    private final AdminAuthService adminAuthService;
    private final AdminAccountService adminAccountService;

    /* 관리자 계정 목록 */
    @GetMapping("")
    public ResponseEntity<Map<String, Object>> getAccounts(
            @RequestParam(required = false) String keyword
    ) {
        log.info("계정 목록 조회 - keyword={}", keyword);

        List<AdminDTO> list;

        if (keyword == null || keyword.isBlank()) {
            list = adminService.getAll();  // 전체 조회
        } else {
            list = adminService.searchKeyword(keyword);  // 검색 키워드 조회
        }

        return ResponseEntity.ok(Map.of("list", list));
    }

    /* 관리자 계정 등록 */
    @PostMapping("")
    public ResponseEntity<?> registerAccount(
            @RequestBody AdminDTO adminDTO,
            HttpServletRequest request
    ) {
        log.info("계정 등록 - adminId={}", adminDTO.getAdminId());

        String ip = request.getRemoteAddr();

        try {
            if (adminDTO.getAdminId() == null || adminDTO.getAdminId().isBlank()) {
                throw new IllegalArgumentException("관리자 아이디는 필수입니다.");
            }

            adminService.add(adminDTO, ip);

            return ResponseEntity.status(201).build(); // 새로운 리소스(데이터) 생성됨 (201)
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /* 아이디 / 이메일 중복 체크 */
    @GetMapping("/check")
    public ResponseEntity<Map<String, Boolean>> checkDuplicate(
            @RequestParam String type,
            @RequestParam String value
    ) {
        log.info("중복 체크 - type={}, value={}", type, value);

        boolean exists = false;

        if ("id".equals(type)) {
            exists = adminAuthService.existsById(value);
        } else if ("email".equals(type)) {
            exists = adminAuthService.existsByEmail(value);
        }

        return ResponseEntity.ok(Map.of("exists", exists));
    }

    /* 관리자 계정 수정 */
    @PutMapping("/{adminId}")
    public ResponseEntity<?> updateAccount(@PathVariable String adminId, @RequestBody AdminDTO adminDTO) {
        log.info("계정 수정 - id={}", adminId);

        AdminDTO target = adminService.getOne(adminId);
        if (target == null) {
            throw new IllegalArgumentException("존재하지 않는 관리자입니다.");
        }

        adminDTO.setAdminId(adminId);
        adminService.modify(adminDTO);

        return ResponseEntity.noContent().build(); // 요청 성공. but 응답 없음. (204)
    }

    /* 관리자 권한 변경 */
    // @PatchMapping -> 부분 수정
    @PatchMapping("/{adminId}/adminGrade")
    public ResponseEntity<?> updateRole(
            @PathVariable String adminId,
            @RequestBody Map<String, String> body
    ) {
        String adminGrade = body.get("adminGrade");

        log.info("권한 변경 요청 - id={}, grade={}", adminId, adminGrade);

        if (adminGrade == null || adminGrade.isBlank()) {
            throw new IllegalArgumentException("권한 값이 없습니다.");
        }

        AdminDTO target = adminService.getOne(adminId);
        if (target == null) {
            throw new IllegalArgumentException("존재하지 않는 관리자입니다.");
        }

        adminAccountService.updateRole(adminId, adminGrade);

        return ResponseEntity.noContent().build();
    }

    /* 관리자 상태 변경 */
    @PatchMapping("/{adminId}/statement")
    public ResponseEntity<?> updateStatement(
            @PathVariable String adminId,
            @RequestBody Map<String, String> body
    ) {
        String statement = body.get("statement");

        log.info("상태 변경 요청 - id={}, statement={}", adminId, statement);

        if (statement == null || statement.isBlank()) {
            throw new IllegalArgumentException("상태 값이 없습니다.");
        }

        AdminDTO target = adminService.getOne(adminId);
        if (target == null) {
            throw new IllegalArgumentException("존재하지 않는 관리자입니다.");
        }

        adminAccountService.updateStatement(adminId, statement);

        return ResponseEntity.noContent().build();
    }
}

