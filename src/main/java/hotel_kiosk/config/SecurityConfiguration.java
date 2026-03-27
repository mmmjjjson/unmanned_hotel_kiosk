//package hotel_kiosk.config;
//
//import jakarta.servlet.FilterChain;
//import jakarta.servlet.ServletException;
//import jakarta.servlet.http.HttpServletRequest;
//import jakarta.servlet.http.HttpServletResponse;
//import lombok.RequiredArgsConstructor;
//import org.springframework.context.annotation.Bean;
//import org.springframework.context.annotation.Configuration;
//import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
//import org.springframework.security.config.annotation.web.builders.HttpSecurity;
//import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
//import org.springframework.security.core.authority.SimpleGrantedAuthority;
//import org.springframework.security.core.context.SecurityContextHolder;
//import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
//import org.springframework.security.crypto.password.PasswordEncoder;
//import org.springframework.security.web.SecurityFilterChain;
//import org.springframework.web.filter.OncePerRequestFilter;
//
//import java.io.IOException;
//import java.util.List;
//
///**
// * SecurityConfiguration
// * ─────────────────────────────────────────────────────
// * Spring Security 설정
// *   - 로그인/로그아웃 URL 매핑
// *   - 권한별 접근 제어 (SUPER_ADMIN / GENERAL_ADMIN)
// *   - BCrypt 비밀번호 인코더
// * ─────────────────────────────────────────────────────
// */
//@Configuration
//@EnableWebSecurity
//@RequiredArgsConstructor
//public class SecurityConfiguration {
//
//    /* 강제 SUPER_ADMIN 설정 (반드시 개발용으로만 사용하고 프로젝트 완성 시 삭제 할 것) */
//    @Bean
//    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
//
//        // 🔥 여기서 필터 추가
//        http.addFilterBefore(new DevAuthFilter(),
//                org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter.class);
//
//        http
//                .authorizeHttpRequests(auth -> auth
//                        .anyRequest().authenticated()
//                )
////                .csrf(csrf -> csrf.disable());
//                .formLogin(form -> form.disable());
//
//        return http.build();
//    }
//
//    @Bean
//    public PasswordEncoder passwordEncoder() {
//        return new BCryptPasswordEncoder();
//    }
//
//    static class DevAuthFilter extends OncePerRequestFilter {
//        @Override
//        protected void doFilterInternal(HttpServletRequest request,
//                                        HttpServletResponse response,
//                                        FilterChain filterChain)
//                throws ServletException, IOException {
//
//            var roles = List.of(new SimpleGrantedAuthority("ROLE_SUPER_ADMIN"));
//
//            var auth = new UsernamePasswordAuthenticationToken("devAdmin", null, roles);
//
//            SecurityContextHolder.getContext().setAuthentication(auth);
//
//            filterChain.doFilter(request, response);
//        }
//    }
//
//
//
//    /* 프로젝트 완성 후 주석 해제 */
////    @Bean
////    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
////        http
////            /* ───────────── 접근 권한 설정 ──────────────── */
////            .authorizeHttpRequests(auth -> auth
////
////                // 로그인 페이지 · 정적 리소스 · 이메일 인증 API 는 누구나 접근 가능
////                .requestMatchers(
////                    "/admin/login",
////                    "/css/**",
////                    "/js/**",
////                    "/api/admin/email/verify",
////                    "/api/admin/email/verify/confirm"
////                ).permitAll()
////
//////                // 통계·리포트, 계정 관리 → 최고 관리자만
//////                .requestMatchers(
//////                    "/admin/stats/**",
//////                    "/admin/accounts/**",
//////                    "/api/admin/stats/**",
//////                    "/api/admin/accounts/**"
//////                ).hasRole("SUPER_ADMIN")
//////
//////                // 그 외 /admin/** → 로그인한 관리자라면 모두 접근 가능
//////                .requestMatchers("/admin/**", "/api/admin/**")
//////                .hasAnyRole("SUPER_ADMIN", "GENERAL_ADMIN")
//////
//////                // 나머지 요청도 인증 필요
//////                .anyRequest().authenticated()
////
////                .anyRequest().permitAll() // 모든 요청 허용 (*** 기능 구현 시에만 사용 후 프로젝트 완성 시 삭제할 것)
////            )
////
////            /* ─────────────── 로그인 설정 ────────────────── */
////            .formLogin(form -> form
////                // GET /admin/login  → AdminLoginController.loginPage()
////                .loginPage("/admin/login")
////
////                // POST /admin/login → Spring Security 가 인증 처리 (Controller 불필요)
////                .loginProcessingUrl("/admin/login")
////
////                // 성공 시 이동 (항상 대시보드로)
////                .defaultSuccessUrl("/admin/dashboard", true)
////
////                // 실패 시 이동 → AdminLoginController.loginPage() 에서 ?error 감지
////                .failureUrl("/admin/login?error")
////
////                // 파라미터 이름 (HTML name 속성과 일치해야 함)
////                .usernameParameter("username")
////                .passwordParameter("password")
////
////                .permitAll()
////            )
////
////            /* ────────────── 로그아웃 설정 ───────────────── */
////            .logout(logout -> logout
////                // POST /logout → layout.html 의 로그아웃 폼이 이 URL 로 전송
////                .logoutUrl("/logout")
////                .logoutSuccessUrl("/admin/login")
////                .invalidateHttpSession(true)         // 세션 무효화
////                .deleteCookies("JSESSIONID")         // 쿠키 삭제
////                .permitAll()
////            )
////
////            /* ──────────────── 세션 관리 ─────────────────── */
////            .sessionManagement(session -> session
////                // 동일 계정 동시 로그인 1개로 제한
////                .maximumSessions(1)
////                // 새 로그인 시 기존 세션 만료 (true 이면 새 로그인 차단)
////                .maxSessionsPreventsLogin(false)
////            );
////
////        return http.build();
////    }
////
////    /* ────────────── BCrypt 비밀번호 인코더 ────────────── */
////    @Bean
////    public PasswordEncoder passwordEncoder() {
////        return new BCryptPasswordEncoder();
////    }
//}
