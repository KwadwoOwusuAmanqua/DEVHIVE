package com.example.tst.Repository;

import com.example.tst.Models.Plan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PlanRepository extends JpaRepository<Plan, Long> {
    Optional<Plan> findByName(String name);

    List<Plan> findByIsActiveTrue();

    List<Plan> findByPlanType(String planType);
}