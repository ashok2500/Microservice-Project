package com.shopvibe.userorder.init;

import com.shopvibe.userorder.entity.Address;
import com.shopvibe.userorder.entity.Order;
import com.shopvibe.userorder.entity.OrderItem;
import com.shopvibe.userorder.entity.User;
import com.shopvibe.userorder.repository.AddressRepository;
import com.shopvibe.userorder.repository.OrderItemRepository;
import com.shopvibe.userorder.repository.OrderRepository;
import com.shopvibe.userorder.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final AddressRepository addressRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           AddressRepository addressRepository,
                           OrderRepository orderRepository,
                           OrderItemRepository orderItemRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.addressRepository = addressRepository;
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            System.out.println("[DataInitializer] Seeding default users...");

            String adminPass = passwordEncoder.encode("admin123");
            String userPass = passwordEncoder.encode("password123");

            User admin = new User("usr_admin_01", "Alex Rivera (Admin)", "admin@shopvibe.com", adminPass, "+1 (555) 019-2834", "ADMIN");
            User cust1 = new User("usr_cust_01", "Sarah Johnson", "sarah@example.com", userPass, "+1 (555) 123-4567", "CUSTOMER");
            User cust2 = new User("usr_cust_02", "Michael Chang", "michael@example.com", userPass, "+1 (555) 234-5678", "CUSTOMER");
            User cust3 = new User("usr_cust_03", "Emma Watson", "emma@example.com", userPass, "+1 (555) 345-6789", "CUSTOMER");
            User cust4 = new User("usr_cust_04", "David Miller", "david@example.com", userPass, "+1 (555) 456-7890", "CUSTOMER");
            User cust5 = new User("usr_cust_05", "Olivia Martinez", "olivia@example.com", userPass, "+1 (555) 567-8901", "CUSTOMER");

            userRepository.saveAll(Arrays.asList(admin, cust1, cust2, cust3, cust4, cust5));

            // Seed sample addresses
            Address addr1 = new Address();
            addr1.setId("addr_01");
            addr1.setUserId("usr_cust_01");
            addr1.setFullName("Sarah Johnson");
            addr1.setPhone("+1 (555) 123-4567");
            addr1.setStreet("742 Evergreen Terrace");
            addr1.setCity("Springfield");
            addr1.setState("Oregon");
            addr1.setPincode("97477");
            addr1.setIsDefault(true);

            Address addr2 = new Address();
            addr2.setId("addr_02");
            addr2.setUserId("usr_cust_02");
            addr2.setFullName("Michael Chang");
            addr2.setPhone("+1 (555) 234-5678");
            addr2.setStreet("120 Broadway Ave, Suite 400");
            addr2.setCity("New York");
            addr2.setState("New York");
            addr2.setPincode("10005");
            addr2.setIsDefault(true);

            Address addr3 = new Address();
            addr3.setId("addr_03");
            addr3.setUserId("usr_cust_03");
            addr3.setFullName("Emma Watson");
            addr3.setPhone("+1 (555) 345-6789");
            addr3.setStreet("55 Ocean Boulevard");
            addr3.setCity("Santa Monica");
            addr3.setState("California");
            addr3.setPincode("90401");
            addr3.setIsDefault(true);

            addressRepository.saveAll(Arrays.asList(addr1, addr2, addr3));

            // Seed initial sample orders
            Order ord1 = new Order();
            ord1.setId("ord_1001");
            ord1.setUserId("usr_cust_01");
            ord1.setCustomerName("Sarah Johnson");
            ord1.setCustomerEmail("sarah@example.com");
            ord1.setCustomerPhone("+1 (555) 123-4567");
            ord1.setShippingStreet("742 Evergreen Terrace");
            ord1.setShippingCity("Springfield");
            ord1.setShippingState("Oregon");
            ord1.setShippingPincode("97477");
            ord1.setPaymentMethod("Mock Online Payment (UPI / Card)");
            ord1.setPaymentStatus("Paid");
            ord1.setOrderStatus("Delivered");
            ord1.setSubtotal(BigDecimal.valueOf(34990));
            ord1.setDiscount(BigDecimal.valueOf(3499));
            ord1.setDeliveryCharge(BigDecimal.ZERO);
            ord1.setTotalAmount(BigDecimal.valueOf(31491));
            orderRepository.save(ord1);

            OrderItem item1 = new OrderItem();
            item1.setId("item_1001_1");
            item1.setOrder(ord1);
            item1.setProductId("prod_01");
            item1.setProductName("Sony WH-1000XM5 Noise Canceling Headphones");
            item1.setBrand("Sony");
            item1.setImage("https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80");
            item1.setPrice(BigDecimal.valueOf(29990));
            item1.setQuantity(1);
            item1.setTotalPrice(BigDecimal.valueOf(29990));
            orderItemRepository.save(item1);

            System.out.println("[DataInitializer] Default users, addresses, and sample orders seeded successfully.");
        }
    }
}
