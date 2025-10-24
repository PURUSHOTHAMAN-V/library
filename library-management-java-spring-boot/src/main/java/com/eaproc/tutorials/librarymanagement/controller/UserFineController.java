package com.eaproc.tutorials.librarymanagement.controller;

import com.eaproc.tutorials.librarymanagement.domain.model.FineEntity;
import com.eaproc.tutorials.librarymanagement.domain.model.UserEntity;
import com.eaproc.tutorials.librarymanagement.service.FineService;
import com.eaproc.tutorials.librarymanagement.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/user/fines")
@RequiredArgsConstructor
public class UserFineController {

    private final FineService fineService;
    private final UserService userService;

    @GetMapping("/my-fines")
    public ResponseEntity<List<FineEntity>> getMyFines(Authentication authentication) {
        String email = authentication.getName();
        Optional<UserEntity> userOptional = userService.findUserByEmail(email);
        if (userOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        List<FineEntity> fines = fineService.getUnpaidFinesByUser(userOptional.get().getId());
        return ResponseEntity.ok(fines);
    }

    @GetMapping("/total-due")
    public ResponseEntity<BigDecimal> getMyTotalDue(Authentication authentication) {
        String email = authentication.getName();
        Optional<UserEntity> userOptional = userService.findUserByEmail(email);
        if (userOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        BigDecimal total = fineService.getTotalUnpaidFinesByUser(userOptional.get().getId());
        return ResponseEntity.ok(total);
    }

    @GetMapping("/has-fines")
    public ResponseEntity<Boolean> hasUnpaidFines(Authentication authentication) {
        String email = authentication.getName();
        Optional<UserEntity> userOptional = userService.findUserByEmail(email);
        if (userOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        boolean hasFines = fineService.hasUserOverdueFines(userOptional.get().getId());
        return ResponseEntity.ok(hasFines);
    }

    @GetMapping("/all-fines")
    public ResponseEntity<List<FineEntity>> getAllMyFines(Authentication authentication) {
        String email = authentication.getName();
        Optional<UserEntity> userOptional = userService.findUserByEmail(email);
        if (userOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        List<FineEntity> fines = fineService.getFinesByUser(userOptional.get().getId());
        return ResponseEntity.ok(fines);
    }

    @PostMapping("/pay/{fineId}")
    public ResponseEntity<String> payMyFine(@PathVariable Long fineId, Authentication authentication) {
        String email = authentication.getName();
        Optional<UserEntity> userOptional = userService.findUserByEmail(email);
        if (userOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        
        // Verify that the fine belongs to the authenticated user
        List<FineEntity> userFines = fineService.getFinesByUser(userOptional.get().getId());
        boolean fineOwnership = userFines.stream().anyMatch(fine -> fine.getId().equals(fineId));
        
        if (!fineOwnership) {
            return ResponseEntity.badRequest().body("You can only pay your own fines");
        }
        
        try {
            fineService.payFine(fineId);
            return ResponseEntity.ok("Fine payment processed successfully");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to process payment: " + e.getMessage());
        }
    }
}