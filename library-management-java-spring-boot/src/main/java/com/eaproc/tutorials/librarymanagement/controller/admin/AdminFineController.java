package com.eaproc.tutorials.librarymanagement.controller.admin;

import com.eaproc.tutorials.librarymanagement.domain.model.FineEntity;
import com.eaproc.tutorials.librarymanagement.domain.model.UserEntity;
import com.eaproc.tutorials.librarymanagement.domain.model.BookEntity;
import com.eaproc.tutorials.librarymanagement.service.FineService;
import com.eaproc.tutorials.librarymanagement.service.UserService;
import com.eaproc.tutorials.librarymanagement.service.BookService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminFineController {

    private final FineService fineService;
    private final UserService userService;
    private final BookService bookService;

    // Fine Management Endpoints
    @GetMapping("/fines")
    public ResponseEntity<List<FineEntity>> getAllFines() {
        List<FineEntity> fines = fineService.getAllFines();
        return ResponseEntity.ok(fines);
    }

    @PostMapping("/fines")
    public ResponseEntity<FineEntity> createFine(@RequestBody CreateFineRequest request) {
        // This would need proper implementation with checkout creation
        // For now, return not implemented
        return ResponseEntity.notFound().build();
    }

    @PutMapping("/fines/{fineId}")
    public ResponseEntity<FineEntity> updateFine(@PathVariable Long fineId, @RequestBody UpdateFineRequest request) {
        // This would need proper implementation
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/fines/{fineId}")
    public ResponseEntity<Void> deleteFine(@PathVariable Long fineId) {
        // This would need proper implementation
        return ResponseEntity.notFound().build();
    }

    @PatchMapping("/fines/{fineId}/pay")
    public ResponseEntity<FineEntity> payFine(@PathVariable Long fineId) {
        fineService.payFine(fineId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/fines/user/{userId}")
    public ResponseEntity<List<FineEntity>> getFinesByUser(@PathVariable Long userId) {
        List<FineEntity> fines = fineService.getFinesByUser(userId);
        return ResponseEntity.ok(fines);
    }

    @GetMapping("/fines/total")
    public ResponseEntity<BigDecimal> getTotalUnpaidFines() {
        BigDecimal total = fineService.getTotalUnpaidFines();
        return ResponseEntity.ok(total);
    }

    @PostMapping("/fines/calculate")
    public ResponseEntity<String> calculateOverdueFines() {
        fineService.calculateOverdueFinesNow();
        return ResponseEntity.ok("Fine calculation triggered successfully");
    }

    // User Management Endpoints
    @GetMapping("/users")
    public ResponseEntity<List<UserEntity>> getAllUsers() {
        List<UserEntity> users = userService.findAllUsers();
        return ResponseEntity.ok(users);
    }

    // DTO classes for requests
    public static class CreateFineRequest {
        public Long userId;
        public Long bookId;
        public BigDecimal amount;
        public Integer daysOverdue;
        public String notes;
    }

    public static class UpdateFineRequest {
        public BigDecimal amount;
        public Integer daysOverdue;
        public String notes;
    }
}