package hotel_kiosk;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
//@MapperScan("hotel_kiosk.mapper")
public class HotelKioskApplication {

	public static void main(String[] args) {
		SpringApplication.run(HotelKioskApplication.class, args);
	}

}
