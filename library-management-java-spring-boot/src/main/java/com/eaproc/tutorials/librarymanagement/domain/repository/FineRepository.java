package com.eaproc.tutorials.librarymanagement.domain.repository;

import com.eaproc.tutorials.librarymanagement.domain.model.FineEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface FineRepository extends JpaRepository<FineEntity, Long> {

    List<FineEntity> findByUserEntityIdAndIsPaidFalse(Long userId);

    List<FineEntity> findByUserEntityId(Long userId);

    @Query("SELECT SUM(f.amount) FROM FineEntity f WHERE f.userEntity.id = :userId AND f.isPaid = false")
    Optional<BigDecimal> findTotalUnpaidFinesByUserId(@Param("userId") Long userId);

    Optional<FineEntity> findByCheckoutEntityIdAndIsPaidFalse(Long checkoutId);

    List<FineEntity> findByIsPaidFalse();

    @Query("SELECT SUM(f.amount) FROM FineEntity f WHERE f.isPaid = false")
    Optional<BigDecimal> findTotalUnpaidFines();
}