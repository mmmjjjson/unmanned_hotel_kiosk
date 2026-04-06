//package hotel_kiosk.mapper.tossPay;
//
//import hotel_kiosk.domain.tossPay.TossPayment;
//import org.apache.ibatis.annotations.Mapper;
//
//@Mapper
//public interface TossPaymentMapper {
//
//    // 결제 시도 전 결제 데이터 저장
//    void insert(TossPayment tossPayment);
//
//    // 결제번호로 결제 데이터 조회
//    TossPayment selectByPaymentId(String paymentId);
//
//    // 결제 승인 후 토스 결제 키 저장
//    void updatePaymentKey(String paymentId, String paymentKey);
//}
