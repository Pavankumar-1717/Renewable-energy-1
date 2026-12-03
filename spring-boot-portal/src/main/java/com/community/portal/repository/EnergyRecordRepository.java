package com.community.portal.repository;

import com.community.portal.model.EnergyRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EnergyRecordRepository extends JpaRepository<EnergyRecord, Long> {
    List<EnergyRecord> findByUserIdOrderByIdDesc(Long userId);
}
