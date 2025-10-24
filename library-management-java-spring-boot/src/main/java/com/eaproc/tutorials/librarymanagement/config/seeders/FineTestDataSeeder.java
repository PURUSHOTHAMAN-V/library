package com.eaproc.tutorials.librarymanagement.config.seeders;

import com.eaproc.tutorials.librarymanagement.domain.model.*;
import com.eaproc.tutorials.librarymanagement.domain.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Date;
import java.util.Optional;

// @Component - Disabled to use only real fine data
@Order(100) // Run after other seeders
@RequiredArgsConstructor
@Slf4j
public class FineTestDataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final BookRepository bookRepository;
    private final CheckoutRepository checkoutRepository;
    private final FineRepository fineRepository;

    @Override
    @Transactional
    public void run(String... args) {
        try {
            seedTestData();
        } catch (Exception e) {
            log.error("Error seeding fine test data: {}", e.getMessage());
        }
    }

    private void seedTestData() {
        log.info("Checking if fine test data seeding is needed...");

        // Check if we already have fines
        if (fineRepository.count() > 0) {
            log.info("Fine data already exists, skipping seeding");
            return;
        }

        // Get users
        Optional<UserEntity> adminUser = userRepository.findByEmail("guha91776@gmail.com");
        Optional<UserEntity> regularUser = userRepository.findByEmail("guharajceg2027@gmail.com");

        if (adminUser.isEmpty() && regularUser.isEmpty()) {
            log.warn("No users found for fine test data seeding");
            return;
        }

        // Create some test books if they don't exist
        createTestBooks();

        // Create test checkouts and fines
        if (adminUser.isPresent()) {
            createTestCheckoutsAndFines(adminUser.get());
        }
        
        if (regularUser.isPresent()) {
            createTestCheckoutsAndFines(regularUser.get());
        }

        log.info("Fine test data seeding completed");
    }

    private void createTestBooks() {
        if (bookRepository.count() == 0) {
            log.info("Creating test books...");
            
            BookEntity book1 = new BookEntity();
            book1.setTitle("Java Programming Guide");
            book1.setAuthor("John Doe");
            book1.setIsbn("978-0123456789");
            book1.setPublishedAt(Date.from(LocalDateTime.now().minusYears(1).atZone(ZoneId.systemDefault()).toInstant()));
            book1.setCopies(5);
            book1.setCreatedAt(LocalDateTime.now());
            book1.setUpdatedAt(LocalDateTime.now());
            bookRepository.save(book1);

            BookEntity book2 = new BookEntity();
            book2.setTitle("Spring Boot in Action");
            book2.setAuthor("Jane Smith");
            book2.setIsbn("978-0987654321");
            book2.setPublishedAt(Date.from(LocalDateTime.now().minusYears(2).atZone(ZoneId.systemDefault()).toInstant()));
            book2.setCopies(3);
            book2.setCreatedAt(LocalDateTime.now());
            book2.setUpdatedAt(LocalDateTime.now());
            bookRepository.save(book2);

            BookEntity book3 = new BookEntity();
            book3.setTitle("Database Design Fundamentals");
            book3.setAuthor("Mike Johnson");
            book3.setIsbn("978-0111222333");
            book3.setPublishedAt(Date.from(LocalDateTime.now().minusYears(3).atZone(ZoneId.systemDefault()).toInstant()));
            book3.setCopies(2);
            book3.setCreatedAt(LocalDateTime.now());
            book3.setUpdatedAt(LocalDateTime.now());
            bookRepository.save(book3);

            log.info("Created 3 test books");
        }
    }

    private void createTestCheckoutsAndFines(UserEntity user) {
        log.info("Creating test checkouts and fines for user: {}", user.getEmail());

        // Get some books
        var books = bookRepository.findAll();
        if (books.isEmpty()) {
            return;
        }

        // Create overdue checkout (30 days ago)
        BookEntity book1 = books.get(0);
        CheckoutEntity overdueCheckout = new CheckoutEntity();
        overdueCheckout.setUserEntity(user);
        overdueCheckout.setBookEntity(book1);
        overdueCheckout.setCheckoutDateTimeUtc(LocalDateTime.now().minusDays(30)); // 30 days ago
        overdueCheckout.setCreatedAt(LocalDateTime.now());
        overdueCheckout.setUpdatedAt(LocalDateTime.now());
        checkoutRepository.save(overdueCheckout);

        // Create fine for overdue checkout (16 days overdue = 30 - 14 grace period)
        FineEntity fine1 = new FineEntity();
        fine1.setCheckoutEntity(overdueCheckout);
        fine1.setUserEntity(user);
        fine1.setAmount(BigDecimal.valueOf(16.00)); // $1 per day for 16 days
        fine1.setDaysOverdue(16);
        fine1.setIsPaid(false);
        fine1.setCreatedAt(LocalDateTime.now());
        fine1.setUpdatedAt(LocalDateTime.now());
        fineRepository.save(fine1);

        if (books.size() > 1) {
            // Create another overdue checkout (20 days ago)
            BookEntity book2 = books.get(1);
            CheckoutEntity overdueCheckout2 = new CheckoutEntity();
            overdueCheckout2.setUserEntity(user);
            overdueCheckout2.setBookEntity(book2);
            overdueCheckout2.setCheckoutDateTimeUtc(LocalDateTime.now().minusDays(20)); // 20 days ago
            overdueCheckout2.setCreatedAt(LocalDateTime.now());
            overdueCheckout2.setUpdatedAt(LocalDateTime.now());
            checkoutRepository.save(overdueCheckout2);

            // Create fine for second overdue checkout (6 days overdue = 20 - 14 grace period)
            FineEntity fine2 = new FineEntity();
            fine2.setCheckoutEntity(overdueCheckout2);
            fine2.setUserEntity(user);
            fine2.setAmount(BigDecimal.valueOf(6.00)); // $1 per day for 6 days
            fine2.setDaysOverdue(6);
            fine2.setIsPaid(false);
            fine2.setCreatedAt(LocalDateTime.now());
            fine2.setUpdatedAt(LocalDateTime.now());
            fineRepository.save(fine2);
        }

        if (books.size() > 2) {
            // Create a paid fine (returned book with past fine)
            BookEntity book3 = books.get(2);
            CheckoutEntity paidCheckout = new CheckoutEntity();
            paidCheckout.setUserEntity(user);
            paidCheckout.setBookEntity(book3);
            paidCheckout.setCheckoutDateTimeUtc(LocalDateTime.now().minusDays(25));
            paidCheckout.setReturnDateTimeUtc(LocalDateTime.now().minusDays(5)); // Returned 5 days ago
            paidCheckout.setCreatedAt(LocalDateTime.now());
            paidCheckout.setUpdatedAt(LocalDateTime.now());
            checkoutRepository.save(paidCheckout);

            // Create paid fine
            FineEntity paidFine = new FineEntity();
            paidFine.setCheckoutEntity(paidCheckout);
            paidFine.setUserEntity(user);
            paidFine.setAmount(BigDecimal.valueOf(5.00)); // $5 fine that was paid
            paidFine.setDaysOverdue(5);
            paidFine.setIsPaid(true);
            paidFine.setPaidAt(LocalDateTime.now().minusDays(3)); // Paid 3 days ago
            paidFine.setCreatedAt(LocalDateTime.now().minusDays(10));
            paidFine.setUpdatedAt(LocalDateTime.now().minusDays(3));
            fineRepository.save(paidFine);
        }

        log.info("Created test checkouts and fines for user: {}", user.getEmail());
    }
}