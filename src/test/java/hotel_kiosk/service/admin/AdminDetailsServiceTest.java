//package hotel_kiosk.service.admin;
//
//import hotel_kiosk.dto.admin.AdminDTO;
//import hotel_kiosk.security.AdminDetailsService;
//import lombok.extern.log4j.Log4j2;
//import org.junit.jupiter.api.Test;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.boot.test.context.SpringBootTest;
//import org.springframework.security.core.userdetails.UserDetails;
//import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
//
//import static org.junit.jupiter.api.Assertions.*;
//
//@Log4j2
//@SpringBootTest
//class AdminDetailsServiceTest {
//    @Autowired
//    private AdminDetailsService adminDetailsService;
//
//    @Autowired
//    private AdminService adminService;
//
//    /* 정상 로그인 */
//    @Test
//    void working() {
//        // given
//        AdminDTO dto = AdminDTO.builder()
//                .adminId("working")
//                .password(new BCryptPasswordEncoder().encode("1234"))
//                .adminName("working")
//                .adminEmail("working@test.com")
//                .adminPhone("010-0000-0000")
//                .adminGrade("SUPER")
//                .statement("Working")
//                .build();
//
//        adminService.add(dto);
//
//        // when
//        UserDetails userDetails = adminDetailsService.loadUserByUsername("working");
//
//        // then
//        assertEquals("working", userDetails.getUsername());
//        log.info(userDetails);
//    }
//
//    /* 없는 계정 */
//    @Test
//    void notExist() {
//        adminDetailsService.loadUserByUsername("notExist");
//    }
//
//    /* 잠긴 계정 */
//    @Test
//    void locked() {
//        // given
//        AdminDTO dto = AdminDTO.builder()
//                .adminId("locked")
//                .password(new BCryptPasswordEncoder().encode("1234"))
//                .adminName("잠김")
//                .adminEmail("locked@test.com")
//                .adminPhone("010-1111-1111")
//                .adminGrade("GENERAL")
//                .statement("Locked")
//                .build();
//
//        adminService.add(dto);
//
//        adminDetailsService.loadUserByUsername("locked");
//    }
//}