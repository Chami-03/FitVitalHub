package com.fitvitalhub.repositories;

import com.fitvitalhub.entities.DefaultTimeSlot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DefaultTimeSlotRepository extends JpaRepository<DefaultTimeSlot, Long> {
    List<DefaultTimeSlot> findByIsActiveTrueOrderByWeekdayAscStartTimeAsc();
    List<DefaultTimeSlot> findByWeekdayAndIsActiveTrue(int weekday);
}
