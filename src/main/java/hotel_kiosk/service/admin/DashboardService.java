package hotel_kiosk.service.admin;

public interface DashboardService {
    int countAllRoom();

    int countCheckinRoom();

    int countTodayCheckin();

    int countTodayReservation();

    int countWaringStock();
}
