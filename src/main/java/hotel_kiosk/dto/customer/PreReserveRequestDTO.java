package hotel_kiosk.dto.customer;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class PreReserveRequestDTO {
    private String memberName;
    private String memberPhone;
    private String memberBirth;
    private int roomNo;
    private String checkinDate;
    private String checkoutDate;
    private int regPeople;
    private int addOption;
}
