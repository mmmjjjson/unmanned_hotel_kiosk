package hotel_kiosk.service.admin;

import hotel_kiosk.domain.customer.Members;
import hotel_kiosk.dto.customer.MemberDTO;
import hotel_kiosk.mapper.admin.MemberReadMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Log4j2
@Service
@RequiredArgsConstructor
public class MemberReadServiceImpl implements MemberReadService{
    private final MemberReadMapper memberReadMapper;
    private final ModelMapper modelMapper;

    @Override
    public List<MemberDTO> read() {
        List<Members> membersList = memberReadMapper.findAllCustomer();
        List<MemberDTO> dtoList = new ArrayList<>();
        for (Members members : membersList) {
            dtoList.add(modelMapper.map(members, MemberDTO.class));
        }
        return dtoList;
    }

    @Override
    public MemberDTO find(int id) {
        Members members = memberReadMapper.findCustomer(id);
        MemberDTO memberDTO = modelMapper.map(members, MemberDTO.class);
        return memberDTO;
    }

    @Override
    public List<MemberDTO> readByName(String name) {
        List<Members> membersList = memberReadMapper.findCustomerByName(name);
        List<MemberDTO> dtoList = new ArrayList<>();
        for (Members members : membersList) {
            dtoList.add(modelMapper.map(members, MemberDTO.class));
        }
        return dtoList;
    }

    @Override
    public List<MemberDTO> readByPhone(String phone) {
        List<Members> membersList = memberReadMapper.findCustomerByPhone(phone);
        List<MemberDTO> dtoList = new ArrayList<>();
        for (Members members : membersList) {
            dtoList.add(modelMapper.map(members, MemberDTO.class));
        }
        return dtoList;
    }

    @Override
    public List<MemberDTO> readByNum(Long id) {
        List<Members> membersList = memberReadMapper.findCustomerByNumber(id);
        List<MemberDTO> dtoList = new ArrayList<>();
        for (Members members : membersList) {
            dtoList.add(modelMapper.map(members, MemberDTO.class));
        }
        return dtoList;
    }

    /* 포인트 복구 */
    @Override
    public void addPoint(Long memberNo, int usedPoint) {
        memberReadMapper.addPoint(memberNo, usedPoint);
    }

    /* 포인트 회수 */
    @Override
    public void usePoint(Long memberNo, int earnedPoint) {
        memberReadMapper.usePoint(memberNo, earnedPoint);
    }
}
