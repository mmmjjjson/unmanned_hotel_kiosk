package hotel_kiosk.service.customer;

import hotel_kiosk.domain.customer.Members;
import hotel_kiosk.domain.customer.Reservations;
import hotel_kiosk.dto.customer.ReservationsDTO;
import hotel_kiosk.mapper.customer.CustomerMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Log4j2
@Service
@RequiredArgsConstructor
public class ReservationIdServiceImpl implements ReservationIdService {
    private final CustomerMapper customerMapper;

    // todo(JHL) Optional을 안쓰고 set으로 변환 하기
    @Override
    public Optional<ReservationsDTO> getOneReservation(String reservationId) {
        ReservationsDTO reservationsDTO = customerMapper.selectOneReservation(reservationId);
        log.info("예약 조회 결과: {}", reservationsDTO);

        if (reservationsDTO == null) {
            return Optional.empty();
        }

        Members members = customerMapper.selectOneMember(reservationsDTO.getMemberNo());
        log.info("회원 조회 결과: {}", members);

        return Optional.of(ReservationsDTO.builder()
                .reservationId(reservationsDTO.getReservationId())
                .roomNo(reservationsDTO.getRoomNo())
                .memberNo(reservationsDTO.getMemberNo())
                .status(reservationsDTO.getStatus())
                .checkinDate(reservationsDTO.getCheckinDate())
                .checkoutDate(reservationsDTO.getCheckoutDate())
                .checkInAt(reservationsDTO.getCheckInAt())
                .checkOutAt(reservationsDTO.getCheckOutAt())
                .regPeople(reservationsDTO.getRegPeople())
                .parkingNum(reservationsDTO.getParkingNum())
                .addOption(reservationsDTO.getAddOption())
                .payStatus(reservationsDTO.getPayStatus())
                .smsStatus(reservationsDTO.getSmsStatus())
                .memberName(members.getMemberName())
                .memberPhone(members.getMemberPhone())
                .roomName(reservationsDTO.getRoomName()).build());
    }

    @Override
    public void checkIn(String reservationId, String parkingNum) {
        customerMapper.checkIn(reservationId, parkingNum);
    }
}