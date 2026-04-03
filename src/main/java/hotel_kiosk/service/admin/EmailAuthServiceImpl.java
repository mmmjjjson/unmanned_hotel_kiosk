package hotel_kiosk.service.admin;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

@Log4j2
@Service
@RequiredArgsConstructor
public class EmailAuthServiceImpl implements EmailAuthService {
    private final RedisTemplate<String, String> redisTemplate;
    private long EXPIRE_TIME = 5; // 인증 번호 만료 시간 5분

    /* 인증 번호 저장 */
    @Override
    public void saveAuthCode(String email, String code) {
        String key = "AUTH:" + email;

        redisTemplate.opsForValue().set(key, code, EXPIRE_TIME, TimeUnit.MINUTES);
    }

    /* 인증 번호 조회 */
    @Override
    public String getAuthCode(String email) {
        return redisTemplate.opsForValue().get("AUTH:" + email);
    }

    /* 인증 번호 삭제 */
    @Override
    public void deleteAuthCode(String email) {
        redisTemplate.delete("AUTH:" + email);
    }

    @Override
    public void verifyCode(String email, String inputCode) {
        String savedCode = getAuthCode(email);

        if (savedCode == null) {
            throw new RuntimeException("인증번호 만료 또는 없음");
        }

        if (!savedCode.equals(inputCode)) {
            throw new RuntimeException("인증번호 불일치");
        }

        deleteAuthCode(email);
    }
}
