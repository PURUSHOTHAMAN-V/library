package com.eaproc.tutorials.librarymanagement.controller.admin;

import com.eaproc.tutorials.librarymanagement.domain.model.CheckoutEntity;
import com.eaproc.tutorials.librarymanagement.domain.model.BookEntity;
import com.eaproc.tutorials.librarymanagement.domain.model.UserEntity;
import com.eaproc.tutorials.librarymanagement.service.FineService;
import com.eaproc.tutorials.librarymanagement.service.CheckoutService;
import com.eaproc.tutorials.librarymanagement.service.BookService;
import com.eaproc.tutorials.librarymanagement.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/admin/utility")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminUtilityController {

    private final FineService fineService;
    private final CheckoutService checkoutService;
    private final BookService bookService;
    private final UserService userService;

    @PostMapping("/calculate-fines")
    public ResponseEntity<Map<String, Object>> calculateFines() {
        Map<String, Object> response = new HashMap<>();
        
        try {
            fineService.calculateOverdueFinesNow();
            response.put("success", true);
            response.put("message", "Fine calculation completed successfully");
            response.put("timestamp", LocalDateTime.now());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error calculating fines: " + e.getMessage());
            response.put("timestamp", LocalDateTime.now());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PostMapping("/create-test-overdue-checkout")
    public ResponseEntity<Map<String, Object>> createTestOverdueCheckout(
            @RequestParam String userEmail,
            @RequestParam Long bookId,
            @RequestParam Integer daysAgo) {
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            // Find user
            Optional<UserEntity> userOpt = userService.findUserByEmail(userEmail);
            if (userOpt.isEmpty()) {
                response.put("success", false);
                response.put("message", "User not found: " + userEmail);
                return ResponseEntity.badRequest().body(response);
            }

            // Find book
            Optional<BookEntity> bookOpt = bookService.findById(bookId);
            if (bookOpt.isEmpty()) {
                response.put("success", false);
                response.put("message", "Book not found: " + bookId);
                return ResponseEntity.badRequest().body(response);
            }

            // Create overdue checkout for testing
            CheckoutEntity checkout = new CheckoutEntity();
            checkout.setUserEntity(userOpt.get());
            checkout.setBookEntity(bookOpt.get());
            checkout.setCheckoutDateTimeUtc(LocalDateTime.now().minusDays(daysAgo));
            checkout.setCreatedAt(LocalDateTime.now());
            checkout.setUpdatedAt(LocalDateTime.now());
            
            CheckoutEntity savedCheckout = checkoutService.save(checkout);
            
            response.put("success", true);
            response.put("message", "Test overdue checkout created successfully");
            response.put("checkoutId", savedCheckout.getId());
            response.put("checkoutDate", savedCheckout.getCheckoutDateTimeUtc());
            response.put("daysOverdue", daysAgo > 10 ? (daysAgo - 10) : 0);
            response.put("willHaveFine", daysAgo > 10);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error creating test checkout: " + e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @GetMapping("/fine-calculation-status")
    public ResponseEntity<Map<String, Object>> getFineCalculationStatus() {
        Map<String, Object> response = new HashMap<>();
        
        try {
            response.put("success", true);
            response.put("gracePeriodDays", 10);
            response.put("dailyFineRate", 1.00);
            response.put("scheduledCalculation", "Every hour at minute 0");
            response.put("message", "Fine calculation service is active");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error getting status: " + e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
}