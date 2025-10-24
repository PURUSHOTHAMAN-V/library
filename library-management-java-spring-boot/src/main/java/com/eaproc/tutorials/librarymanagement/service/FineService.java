package com.eaproc.tutorials.librarymanagement.service;

import com.eaproc.tutorials.librarymanagement.domain.model.CheckoutEntity;
import com.eaproc.tutorials.librarymanagement.domain.model.FineEntity;
import com.eaproc.tutorials.librarymanagement.domain.model.UserEntity;
import com.eaproc.tutorials.librarymanagement.domain.repository.CheckoutRepository;
import com.eaproc.tutorials.librarymanagement.domain.repository.FineRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class FineService {

    private final FineRepository fineRepository;
    private final CheckoutRepository checkoutRepository;

    private static final BigDecimal DAILY_FINE_RATE = BigDecimal.valueOf(1.00); // $1 per day
    private static final int GRACE_PERIOD_DAYS = 10; // Changed to 10 days

    @Transactional
    public FineEntity createFine(CheckoutEntity checkout, UserEntity user, int daysOverdue) {
        // Check if fine already exists for this checkout
        Optional<FineEntity> existingFine = fineRepository.findByCheckoutEntityIdAndIsPaidFalse(checkout.getId());
        
        if (existingFine.isPresent()) {
            // Update existing fine
            FineEntity fine = existingFine.get();
            fine.setDaysOverdue(daysOverdue);
            fine.setAmount(DAILY_FINE_RATE.multiply(BigDecimal.valueOf(daysOverdue)));
            return fineRepository.save(fine);
        }
        
        // Create new fine
        BigDecimal amount = DAILY_FINE_RATE.multiply(BigDecimal.valueOf(daysOverdue));
        
        FineEntity fine = FineEntity.builder()
                .checkoutEntity(checkout)
                .userEntity(user)
                .amount(amount)
                .daysOverdue(daysOverdue)
                .isPaid(false)
                .build();
        
        return fineRepository.save(fine);
    }

    @Transactional
    public void payFine(Long fineId) {
        Optional<FineEntity> fineOpt = fineRepository.findById(fineId);
        if (fineOpt.isPresent()) {
            FineEntity fine = fineOpt.get();
            fine.setIsPaid(true);
            fine.setPaidAt(LocalDateTime.now());
            fineRepository.save(fine);
            log.info("Fine {} has been paid", fineId);
        }
    }

    @Transactional(readOnly = true)
    public List<FineEntity> getUnpaidFinesByUser(Long userId) {
        return fineRepository.findByUserEntityIdAndIsPaidFalse(userId);
    }

    @Transactional(readOnly = true)
    public BigDecimal getTotalUnpaidFinesByUser(Long userId) {
        return fineRepository.findTotalUnpaidFinesByUserId(userId).orElse(BigDecimal.ZERO);
    }

    @Transactional(readOnly = true)
    public List<FineEntity> getAllUnpaidFines() {
        return fineRepository.findByIsPaidFalse();
    }

    @Transactional(readOnly = true)
    public BigDecimal getTotalUnpaidFines() {
        return fineRepository.findTotalUnpaidFines().orElse(BigDecimal.ZERO);
    }

    @Transactional(readOnly = true)
    public List<FineEntity> getFinesByUser(Long userId) {
        return fineRepository.findByUserEntityId(userId);
    }

    /**
     * Scheduled task to calculate and create/update fines for overdue books
     * Runs every hour to ensure timely fine calculation
     */
    @Scheduled(cron = "0 0 * * * ?")
    @Transactional
    public void calculateOverdueFines() {
        log.info("Starting overdue fines calculation...");
        
        List<CheckoutEntity> overdueCheckouts = checkoutRepository.findOverdueCheckouts(LocalDateTime.now().minusDays(GRACE_PERIOD_DAYS));
        
        for (CheckoutEntity checkout : overdueCheckouts) {
            if (checkout.getReturnDateTimeUtc() == null) { // Only for books not yet returned
                int daysOverdue = calculateDaysOverdue(checkout.getCheckoutDateTimeUtc());
                if (daysOverdue > 0) {
                    createFine(checkout, checkout.getUserEntity(), daysOverdue);
                }
            }
        }
        
        log.info("Finished calculating overdue fines for {} checkouts", overdueCheckouts.size());
    }

    private int calculateDaysOverdue(LocalDateTime checkoutDate) {
        LocalDateTime dueDate = checkoutDate.plusDays(GRACE_PERIOD_DAYS);
        LocalDateTime now = LocalDateTime.now();
        
        if (now.isAfter(dueDate)) {
            return (int) ChronoUnit.DAYS.between(dueDate, now);
        }
        
        return 0;
    }

    @Transactional(readOnly = true)
    public boolean hasUserOverdueFines(Long userId) {
        return !getUnpaidFinesByUser(userId).isEmpty();
    }

    /**
     * Manual trigger to calculate overdue fines - useful for testing and immediate calculation
     */
    @Transactional
    public void calculateOverdueFinesNow() {
        log.info("Manual calculation of overdue fines triggered...");
        calculateOverdueFines();
    }

    /**
     * Get all fines for admin view
     */
    @Transactional(readOnly = true)
    public List<FineEntity> getAllFines() {
        return fineRepository.findAll();
    }
}