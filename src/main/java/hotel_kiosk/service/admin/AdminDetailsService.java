package hotel_kiosk.service.admin;

import hotel_kiosk.domain.admin.Auth;
import hotel_kiosk.mapper.admin.AuthMapper;
import lombok.extern.log4j.Log4j2;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Log4j2
@Service
public class AdminDetailsService implements UserDetailsService {
    @Autowired
    private AuthMapper adminMapper;

    @Override
    /* 관리자 인증 */
    public UserDetails loadUserByUsername(String username) {
        log.info("loadUserByUsername: {}", username);

        Auth auth = adminMapper.findByAdminId(username);

        if (auth == null) {
            throw new UsernameNotFoundException("사용자 없음");
        }

        return User.builder()
                .username(auth.getAdminId())
                .password(auth.getPassword())
                .roles("SUPER_ADMIN") // SUPER / GENERAL
//                .roles(auth.getAdminGrade().toUpperCase()) // SUPER / GENERAL
                .build();
    }
}