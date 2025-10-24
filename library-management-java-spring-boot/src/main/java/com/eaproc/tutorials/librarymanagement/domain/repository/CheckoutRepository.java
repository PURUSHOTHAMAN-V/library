package com.eaproc.tutorials.librarymanagement.domain.repository;

import com.eaproc.tutorials.librarymanagement.domain.model.CheckoutEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface CheckoutRepository extends JpaRepository<CheckoutEntity, Long> {

    @Query("SELECT COUNT(c) FROM CheckoutEntity c WHERE c.bookEntity.id = :bookId AND c.returnDateTimeUtc IS NULL")
    long countCheckedOutBooks(Long bookId);

    @Query("SELECT COUNT(c) FROM CheckoutEntity c WHERE c.bookEntity.id = :bookId AND c.returnDateTimeUtc IS NOT NULL")
    int countByBookIdAndReturnDateTimeUtcIsNotNull(@Param("bookId") Long bookId);

    @Query("SELECT c FROM CheckoutEntity c WHERE c.userEntity.email = :email ORDER BY c.checkoutDateTimeUtc DESC")
    java.util.List<CheckoutEntity> findByUserEmailOrderByCheckoutDateTimeUtcDesc(@Param("email") String email);

    @Query("SELECT c FROM CheckoutEntity c WHERE c.checkoutDateTimeUtc <= :dueDateThreshold AND c.returnDateTimeUtc IS NULL")
    List<CheckoutEntity> findOverdueCheckouts(@Param("dueDateThreshold") LocalDateTime dueDateThreshold);
}
