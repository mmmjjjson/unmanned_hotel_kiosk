package hotel_kiosk.service.customer;

import hotel_kiosk.domain.customer.Members;
import hotel_kiosk.dto.customer.ReservationsDTO;
import hotel_kiosk.mapper.customer.CustomerMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.stereotype.Service;

import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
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

    @Override
    public Map<String, Object> getRepayInfo(String reservationId) {
        ReservationsDTO reservation = customerMapper.selectOneReservation(reservationId);
        Members member = customerMapper.selectOneMember(reservation.getMemberNo());

        int roomPrice    = customerMapper.selectRoomPriceByReservationId(reservationId);
        int optionCharge = customerMapper.selectOptionChargeByReservationId(reservationId);

        long nights = ChronoUnit.DAYS.between(reservation.getCheckinDate(), reservation.getCheckoutDate());
        int basePrice = nights > 0 ? roomPrice / (int) nights : roomPrice;

        Map<String, Object> roomObj = new HashMap<>();
        roomObj.put("roomName",  reservation.getRoomName());
        roomObj.put("basePrice", basePrice);

        // optionCharge가 있으면 qty=1, optionPrice=optionCharge 로 가상 옵션 구성
        // pay.html renderPayRoomInfo()에서 optionsQty[id].qty * optionPrice 로 계산하기 때문
        Map<String, Object> optionsQty = new HashMap<>();
        if (optionCharge > 0) {
            Map<String, Object> optionEntry = new HashMap<>();
            optionEntry.put("qty",         1);
            optionEntry.put("optionPrice", optionCharge);
            optionEntry.put("optionName",  "옵션 합계");
            optionsQty.put("0", optionEntry);
        }

        Map<String, Object> selectedRoom = new HashMap<>();
        selectedRoom.put("room",       roomObj);
        selectedRoom.put("optionsQty", optionsQty);

        Map<String, Object> guestInfo = new HashMap<>();
        guestInfo.put("guestName",  member.getMemberName());
        guestInfo.put("guestPhone", member.getMemberPhone());
        guestInfo.put("guestBirth", member.getMemberBirth().toString());

        Map<String, Object> result = new HashMap<>();
        result.put("selectedRooms", List.of(selectedRoom));
        result.put("roomPrice",     roomPrice);
        result.put("optionCharge",  optionCharge);
        result.put("checkinDate",   reservation.getCheckinDate().toString());
        result.put("checkoutDate",  reservation.getCheckoutDate().toString());
        result.put("guestInfo",     guestInfo);

        log.info("재결제 정보 조회 완료 - reservationId={}, roomPrice={}, optionCharge={}",
                reservationId, roomPrice, optionCharge);

        return result;
    }
}