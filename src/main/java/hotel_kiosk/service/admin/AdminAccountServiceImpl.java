package hotel_kiosk.service.admin;

import hotel_kiosk.mapper.admin.AuthMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AdminAccountServiceImpl implements AdminAccountService {
    private final AuthMapper authMapper;

    /* 관리자 이메일 존재 여부 */
    @Override
    public boolean existsByEmail(String email) {
        return authMapper.existsByEmail(email) > 0;
    }

    /* 최고 관리자 연락처 조회 */
    @Override
    public String findSuperAdminPhone() {
        return authMapper.findSuperAdminPhone();
    }
}
