package hotel_kiosk.config;

import hotel_kiosk.service.admin.AdminDetailsService;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AccountExpiredException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.LockedException;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

/**
 * SecurityConfiguration
 * ─────────────────────────────────────────────────────
 * Spring Security 설정
 * - 로그인/로그아웃 URL 매핑
 * - 권한별 접근 제어 (SUPER_ADMIN / GENERAL_ADMIN)
 * - BCrypt 비밀번호 인코더
 * ─────────────────────────────────────────────────────
 */
@Log4j2
@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfiguration {
    private final AdminDetailsService adminDetailsService;

    /**
     * 로그인 실패 횟수 세션 키
     */
    private static final String SESSION_FAIL_COUNT = "loginFailCount";

    /**
     * 계정 잠금 세션 키
     */
    private static final String SESSION_LOCKED = "accountLocked";

    /**
     * 계정 잠금 임계값
     */
    private static final int MAX_FAIL_COUNT = 5;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .userDetailsService(adminDetailsService)

                /* ───────────── 접근 권한 설정 ──────────────── */
                .authorizeHttpRequests(auth -> auth

                        // 로그인 페이지 · 정적 리소스 · 이메일 인증 API 는 누구나 접근 가능
                        .requestMatchers(
                                "/admin/login",
                                "/css/**",
                                "/js/**",
                                "/api/admin/email/**"
                        ).permitAll()

                        // 통계·리포트, 계정 관리 → 최고 관리자만
                        .requestMatchers(
                                "/admin/statistic/**",
                                "/admin/account/**"
                        ).hasRole("SUPER")

                        // 그 외 /admin/** → 로그인한 관리자라면 모두 접근 가능
                        .requestMatchers("/admin/**", "/api/admin/**")
                        .hasAnyRole("SUPER", "GENERAL")

                        // 나머지 요청도 인증 필요
                        .anyRequest().authenticated()
                )

                /* ─────────────── 로그인 설정 ────────────────── */
                .formLogin(form -> form
                        // GET /admin/login  → AdminLoginController.loginPage()
                        .loginPage("/admin/login")

                        // POST /admin/login → Spring Security 가 인증 처리 (Controller 불필요)
                        .loginProcessingUrl("/admin/login")

                        // 로그인 성공
                        .successHandler((request, response, authentication) -> {
                            HttpSession session = request.getSession();

                            // 로그인 성공 -> 로그인 실패 횟수 초기화
                            session.setAttribute(SESSION_FAIL_COUNT, 0);
                            session.setAttribute(SESSION_LOCKED, false);

                            response.sendRedirect("/admin/dashboard");
                        })

                        // 로그인 실패
                        .failureHandler((request, response, exception) -> {
                            /*
                             * Spring Security 내부에서 UserDetailsService에서 발생한 예외를
                             * 그대로 던지지 않고 InternalAuthenticationServiceException으로 감싸서 전달함
                             * LockedException → InternalAuthenticationServiceException (cause에 담김)
                             * 따라서 exception instanceof만 체크하면 절대 잡히지 않음
                             * 반드시 exception.getCause()까지 확인해야 함
                             */
                            Throwable cause = exception.getCause();

                            // 잠긴 계정
                            if (exception instanceof LockedException || cause instanceof LockedException) {
                                response.sendRedirect("/admin/login?error=locked");
                                return;
                            }

                            // 퇴사 계정
                            if (exception instanceof DisabledException || cause instanceof DisabledException) {
                                response.sendRedirect("/admin/login?error=leave");
                                return;
                            }

                            // 휴직 계정
                            if (exception instanceof AccountExpiredException || cause instanceof AccountExpiredException) {
                                response.sendRedirect("/admin/login?error=absence");
                                return;
                            }

                            HttpSession session = request.getSession();

                            Integer failCount = (Integer) session.getAttribute(SESSION_FAIL_COUNT);
                            failCount = (failCount == null) ? 1 : failCount + 1;

                            session.setAttribute(SESSION_FAIL_COUNT, failCount);

                            // 5회 이상 실패 시 계정 잠금
                            if (failCount >= MAX_FAIL_COUNT) {
                                session.setAttribute(SESSION_LOCKED, true);
                                response.sendRedirect("/admin/login?error=locked");
                            } else {
                                response.sendRedirect("/admin/login?error=fail");
                            }
                        })

                        // 파라미터 이름 (HTML name 속성과 일치해야 함)
                        .usernameParameter("username")
                        .passwordParameter("password")

                        .permitAll()
                )

                /* ────────────── 로그아웃 설정 ───────────────── */
                .logout(logout -> logout
                        // POST /logout → layout.html 의 로그아웃 폼이 이 URL 로 전송
                        .logoutUrl("/logout")
                        .logoutSuccessUrl("/admin/login")
                        .invalidateHttpSession(true) // 세션 무효화
                        .deleteCookies("JSESSIONID") // 쿠키 삭제
                )

                /* ──────────────── 세션 관리 ─────────────────── */
                .sessionManagement(session -> session
                        // 동일 계정 동시 로그인 1개로 제한
                        .maximumSessions(1)
                        // 새 로그인 시 기존 세션 만료 (true 이면 새 로그인 차단)
                        .maxSessionsPreventsLogin(false)
                );

        return http.build();
    }

    /* ────────────── BCrypt 비밀번호 인코더 ────────────── */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
