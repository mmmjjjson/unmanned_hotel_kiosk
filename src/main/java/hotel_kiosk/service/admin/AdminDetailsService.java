package hotel_kiosk.service.admin;

import hotel_kiosk.domain.admin.Admin;
import hotel_kiosk.mapper.admin.AdminMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Log4j2
@Service
@RequiredArgsConstructor
public class AdminDetailsService implements UserDetailsService {
    @Autowired
    private final AdminMapper adminMapper;

    @Override
    /* 관리자 인증 */
    public UserDetails loadUserByUsername(String username) {
        log.info("loadUserByUsername: {}", username);

        Admin admin = adminMapper.findByAdminId(username);

        if (admin == null) {
            throw new UsernameNotFoundException("사용자 없음");
        }

        switch (admin.getStatement()) {
            case "Absence":
                throw new RuntimeException("휴직 계정");
            case "Leave":
                throw new RuntimeException("퇴사 계정");
            case "Locked":
                throw new RuntimeException("잠긴 계정");
        }

        return User.builder()
                .username(admin.getAdminId())
                .password(admin.getPassword())
                .roles(admin.getAdminGrade() + "_ADMIN") // SUPER / GENERAL
                .build();
    }
}