package hotel_kiosk.service.admin;

import java.util.List;

public interface DashboardService {
    int countAllRoom();

    int countCheckinRoom();

    int countTodayCheckin();

    int countTodayReservation();

    List<Integer> countReservation();

    int countWaringStock();
}
