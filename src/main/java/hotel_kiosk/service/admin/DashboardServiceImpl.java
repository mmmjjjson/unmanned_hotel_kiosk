package hotel_kiosk.service.admin;

import hotel_kiosk.mapper.admin.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;

import java.util.List;

@Log4j2
@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {
    private final DashboardMapper dashboardMapper;

    @Override
    public int countAllRoom() {
        return dashboardMapper.countRoom();
    }

    @Override
    public int countCheckinRoom() {
        return dashboardMapper.countCheckin();
    }

    @Override
    public int countTodayCheckin() {
        return dashboardMapper.countCheckinToday();
    }

    @Override
    public int countTodayReservation() {
        return dashboardMapper.countReservationToday();
    }

    @Override
    public List<Integer> countReservation() {
        return dashboardMapper.countReservation();
    }

    @Override
    public int countWaringStock() {
        return dashboardMapper.countStockWarning();
    }
}
