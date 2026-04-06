package hotel_kiosk.config;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.User;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ModelAttribute;

@ControllerAdvice
@RequiredArgsConstructor
public class GlobalControllerAdvice {
    /* 전역 권한 설정 */
    @ModelAttribute
    public void addAdminInfo(Model model, Authentication authentication) {

        if (authentication == null) return;

        Object principal = authentication.getPrincipal();

        if (principal instanceof User user) {

            model.addAttribute("adminId", user.getUsername());

            boolean isSuper = user.getAuthorities().stream()
                    .anyMatch(auth -> auth.getAuthority().equals("ROLE_SUPER"));

            model.addAttribute("adminRole", isSuper ? "SUPER" : "GENERAL");
        }
    }
}
