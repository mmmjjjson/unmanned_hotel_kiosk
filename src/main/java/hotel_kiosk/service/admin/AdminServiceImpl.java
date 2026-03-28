package hotel_kiosk.service.admin;

import hotel_kiosk.domain.admin.Admin;
import hotel_kiosk.dto.admin.AdminDTO;
import hotel_kiosk.mapper.admin.AdminMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Log4j2
@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {
    private final AdminMapper adminMapper;
    private final ModelMapper modelMapper;

    /* 관리자 계정 생성 */
    @Override
    public void add(AdminDTO adminDTO) {
        log.info("AdminDTO : {}", adminDTO);

        // DTO -> VO
        Admin admin = modelMapper.map(adminDTO, Admin.class);
        log.info("Admin : {}", admin);

        adminMapper.insert(admin);
    }

    /* 관리자 계정 목록 */
    @Override
    public List<AdminDTO> getAll() {
        List<Admin> admins = adminMapper.selectAll();
        List<AdminDTO> adminDTOList = new ArrayList<>();

        for (Admin admin : admins) {
            AdminDTO adminDTO = modelMapper.map(admin, AdminDTO.class);
            adminDTOList.add(adminDTO);
        }

        for (AdminDTO adminDTO : adminDTOList) {
            log.info("AdminDTO : {}", adminDTO);
        }

        return adminDTOList;
    }

    /* 관리자 계정 조회 */
    @Override
    public AdminDTO getOne(String adminId) {
        Admin admin = adminMapper.selectOne(adminId);

        AdminDTO adminDTO = modelMapper.map(admin, AdminDTO.class);

        log.info(adminDTO);

        return adminDTO;
    }

    /* 관리자 계정 수정 */
    @Override
    public void modify(AdminDTO adminDTO) {
        if (adminDTO.getAdminId() == null) {
            throw new IllegalArgumentException("adminId 없음");
        }

        // DTO -> VO
        Admin admin = modelMapper.map(adminDTO, Admin.class);
        log.info("Admin : {}", admin);

        adminMapper.update(admin);
    }
}
