package hotel_kiosk.controller.admin;

import hotel_kiosk.domain.admin.Admin;
import hotel_kiosk.security.AuthMapper;
import hotel_kiosk.service.admin.AdminAuthService;
import hotel_kiosk.service.admin.EmailService;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.util.Map;

/**
 * AdminAuthController
 * ─────────────────────────────────────────────────────
 * 담당 URL
 * GET  /admin/login          → 로그인 페이지 렌더
 * POST /admin/login          → Spring Security 가 처리 (직접 구현 X)
 * POST /api/admin/email/verify          → 인증번호 발송
 * POST /api/admin/email/verify/confirm  → 인증번호 확인
 * ─────────────────────────────────────────────────────
 */
@Log4j2
@Controller
@RequiredArgsConstructor
public class AdminAuthController {
    private final AdminAuthService adminAuthService;
    private final EmailService emailService;
    private final AuthMapper authMapper;

    // ───────────────── 세션 키 상수 ───────────────────────
    /* 마지막 로그인 아이디 세션 키 */
    private static final String SESSION_LAST_ID = "LAST_LOGIN_ID";

    /* 이메일 인증번호 세션 키 */
    private static final String SESSION_VERIFY_CODE = "emailVerifyCode";

    /* 이메일 인증번호 만료 시각 세션 키 (System.currentTimeMillis 기준) */
    private static final String SESSION_VERIFY_EXPIRE = "emailVerifyExpire";

    /* 인증번호 유효 시간 (밀리초, 5분) */
    private static final long VERIFY_EXPIRE_MS = 5 * 60 * 1000L;

    /* ═══════════════════════════════════════════════════
       1. 로그인 페이지 (GET /admin/login)
    ═══════════════════════════════════════════════════ */

    /**
     * 로그인 폼을 렌더링합니다.
     *
     * <p>Spring Security 가 인증 실패 시 /admin/login?error 로 리다이렉트하므로
     * {code param.error} 파라미터를 감지해 에러 메시지와 실패 횟수를 모델에 담아 전달합니다.</p>
     *
     * <p>실패 횟수가 5회 이상이면 {code locked = true} 를 전달해
     * Thymeleaf 가 잠금 모달을 자동으로 열도록 합니다.</p>
     * <p>
     * param error   Spring Security 실패 시 ?error 파라미터 (없으면 null)
     * param session 현재 HTTP 세션
     * param model   Thymeleaf 모델
     * return 템플릿 경로: admin/login
     */
    @GetMapping("/admin/login")
    public String loginPage(
            @RequestParam(value = "error", required = false) String error,
            HttpSession session,
            Model model
    ) {
        // 최고 관리자 연락처 (DB 또는 설정에서 가져오기)
        model.addAttribute("superAdminPhone", adminAuthService.findSuperAdminPhone());

        String username = (String) session.getAttribute(SESSION_LAST_ID);

        int failCount = 0;

        if (username != null) {
            Admin admin = authMapper.findByAdminId(username);
            if (admin != null) {
                failCount = admin.getFailCount();
            }
        }

        if (error != null) {
            String errorMsg;

            // ──────────── 에러 메시지 결정 ────────────────
            switch (error) {
                case "locked":
                    errorMsg = "로그인 5회 실패로 계정이 잠겼습니다. 최고 관리자에게 문의하세요.";
                    break;
                case "leave", "absence":
                    errorMsg = "해당 계정은 사용할 수 없습니다.";
                    break;
                case "fail":
                default:
                    errorMsg = "아이디 또는 비밀번호가 올바르지 않습니다. (" + failCount + "/5)";
            }

            model.addAttribute("errorMsg", errorMsg);
            model.addAttribute("failCount", failCount);

        }

        return "admin/management/auth/login";   // templates/admin/login.html
    }

    @PostMapping("/admin/login")
    public String loginFail(
            @RequestParam String username,
            RedirectAttributes redirectAttributes,
            HttpSession session
    ) {
        session.setAttribute(SESSION_LAST_ID, username);

        // 로그인 실패 횟수 증가
        authMapper.increaseFailCount(username);

        // 로그인 실패 횟수 조회
        int failCount = authMapper.findFailCount(username);

        // 로그인 실패 횟수 5회 이상 시 계정 잠금
        if (failCount >= 5) {
            authMapper.lockAdmin(username);
            redirectAttributes.addFlashAttribute("locked", true);
        }

        redirectAttributes.addFlashAttribute("failCount", failCount);
        redirectAttributes.addFlashAttribute("errorMsg", "아이디 또는 비밀번호가 올바르지 않습니다. (" + failCount + "/5)");

        return "redirect:/admin/login";
    }



    /* ═══════════════════════════════════════════════════
       2. 이메일 인증번호 발송 (POST /api/admin/email/verify)
    ═══════════════════════════════════════════════════ */

    /**
     * 입력된 이메일로 6자리 인증번호를 발송합니다.
     *
     * <p>인증번호와 만료 시각을 세션에 저장하고,
     * 실제 이메일 발송은 {@code EmailService} 에 위임합니다.</p>
     *
     * @param body    요청 바디 {@code { "email": "..." }}
     * @param session HTTP 세션 (인증번호 저장용)
     * @return {@code { "success": true/false, "message": "..." }}
     */
    @PostMapping("/api/admin/email/verify")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> sendVerifyCode(
            @RequestBody Map<String, String> body,
            HttpSession session
    ) {
        String email = body.get("email");

        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", "이메일을 입력해주세요."));
        }

        // ──────────── 이메일 존재 여부 확인 ───────────────
        boolean exists = adminAuthService.existsByEmail(email);

        if (!exists) {
            return ResponseEntity.ok(
                    Map.of("success", false, "message", "등록된 이메일이 아닙니다."));
        }

        // ──────────── 6자리 인증번호 생성 ─────────────────
        String code = String.format("%06d", (int) (Math.random() * 900000) + 100000);

        // 세션에 인증번호 + 만료 시각 저장
        session.setAttribute(SESSION_VERIFY_CODE, code);
        session.setAttribute(SESSION_VERIFY_EXPIRE, System.currentTimeMillis() + VERIFY_EXPIRE_MS);

        // ───────────────── 이메일 발송 ────────────────────
        emailService.sendVerifyCode(email, code);

        log.info("인증번호 발송 완료: {}, {}", email, code);

        return ResponseEntity.ok(
                Map.of("success", true, "message", "인증번호가 발송되었습니다."));
    }


    /* ═══════════════════════════════════════════════════
       3. 인증번호 확인 (POST /api/admin/email/verify/confirm)
    ═══════════════════════════════════════════════════ */

    /**
     * 사용자가 입력한 인증번호를 세션에 저장된 값과 비교합니다.
     * <p>
     * 일치하고 만료 시각 이내이면 성공,
     * 그 외에는 실패 응답을 반환합니다.
     *
     * @param body    요청 바디 {@code { "code": "123456" }}
     * @param session HTTP 세션 (저장된 인증번호 조회용)
     * @return {@code { "success": true/false, "message": "..." }}
     */
    @PostMapping("/api/admin/email/verify/confirm")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> confirmVerifyCode(
            @RequestBody Map<String, String> body,
            HttpSession session
    ) {
        String inputCode = body.get("code");
        String savedCode = (String) session.getAttribute(SESSION_VERIFY_CODE);
        Long expireTime = (Long) session.getAttribute(SESSION_VERIFY_EXPIRE);

        // 세션에 인증번호 없음
        if (savedCode == null || expireTime == null) {
            return ResponseEntity.ok(
                    Map.of("success", false, "message", "인증번호를 먼저 발송해주세요."));
        }

        // 시간 초과 확인
        if (System.currentTimeMillis() > expireTime) {
            return ResponseEntity.ok(
                    Map.of("success", false, "message", "인증번호가 만료되었습니다. 다시 발송해주세요."));
        }

        // 코드 일치 여부 확인
        if (!savedCode.equals(inputCode)) {
            return ResponseEntity.ok(
                    Map.of("success", false, "message", "인증번호가 올바르지 않습니다."));
        }

        // ──────────── 인증 성공: 세션 정리 ────────────────
        session.removeAttribute(SESSION_VERIFY_CODE);
        session.removeAttribute(SESSION_VERIFY_EXPIRE);

        // TODO: 비밀번호 재설정 링크 발송 또는 임시 비밀번호 발급
        // String email = (String) session.getAttribute("VERIFY_EMAIL");
        // adminAuthService.sendTempPassword(email);

        return ResponseEntity.ok(
                Map.of("success", true, "message", "인증이 완료되었습니다."));
    }
}
