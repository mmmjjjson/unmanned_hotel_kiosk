package hotel_kiosk.service.customer;

import hotel_kiosk.domain.customer.Members;
import hotel_kiosk.domain.customer.Reservations;
import hotel_kiosk.dto.customer.MembersDTO;
import hotel_kiosk.dto.customer.ReservationsDTO;
import hotel_kiosk.mapper.customer.CustomerMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Log4j2
@Service
@RequiredArgsConstructor
public class ReservationIdServiceImpl implements ReservationIdService {
    private final CustomerMapper customerMapper;
    private final ModelMapper modelMapper;

    @Override
    public Optional<ReservationsDTO> getOneReservation(String reservationId) {
        Reservations reservations = customerMapper.selectOneReservation(reservationId);
        log.info("예약 조회 결과: {}", reservations);

        if (reservations == null) {
            return Optional.empty();
        }

        Members members = customerMapper.selectOneMember(reservations.getMemberNo());
        log.info("회원 조회 결과: {}", members);
        MembersDTO membersDTO = modelMapper.map(members, MembersDTO.class);

        return Optional.of(ReservationsDTO.builder()
                .reservationId(reservations.getReservationId())
                .roomNo(reservations.getRoomNo())
                .memberNo(reservations.getMemberNo())
                .status(reservations.getStatus())
                .checkinDate(reservations.getCheckinDate())
                .checkoutDate(reservations.getCheckoutDate())
                .checkInAt(reservations.getCheckInAt())
                .checkOutAt(reservations.getCheckOutAt())
                .regPeople(reservations.getRegPeople())
                .parkingNum(reservations.getParkingNum())
                .addOption(reservations.getAddOption())
                .payStatus(reservations.getPayStatus())
                .smsStatus(reservations.getSmsStatus())
                .member(membersDTO)
                .build());
    }
}
