package hotel_kiosk.service.admin;

import hotel_kiosk.domain.admin.Admin;
import hotel_kiosk.mapper.admin.AuthMapper;
import lombok.extern.log4j.Log4j2;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.LockedException;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Log4j2
@Service
public class AdminDetailsService implements UserDetailsService {
    @Autowired
    private AuthMapper authMapper;

    @Override
    /* 관리자 인증 */
    public UserDetails loadUserByUsername(String username) {
        log.info("loadUserByUsername: {}", username);

        Admin admin = authMapper.findByAdminId(username);

        if (admin == null) {
            throw new UsernameNotFoundException("사용자 없음");
        }

        if ("Absence".equals(admin.getStatement())) {
            throw new RuntimeException("휴직 계정");
        }

        if ("Leave".equals(admin.getStatement())) {
            throw new RuntimeException("퇴사 계정");
        }

        if ("Locked".equals(admin.getStatement())) {
            throw new LockedException("잠긴 계정");
        }

        return User.builder()
                .username(admin.getAdminId())
                .password(admin.getPassword())
                .roles(admin.getAdminGrade() + "_ADMIN") // SUPER / GENERAL
                .build();
    }
}