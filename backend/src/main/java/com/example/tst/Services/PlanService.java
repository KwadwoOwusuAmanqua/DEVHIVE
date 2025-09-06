package com.example.tst.Services;

import com.example.tst.Models.Plan;
import com.example.tst.Repository.PlanRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class PlanService {
    @Autowired
    private PlanRepository planRepository;

    public List<Plan> getAllPlans() {
        return planRepository.findAll();
    }

    public List<Plan> getActivePlans() {
        return planRepository.findByIsActiveTrue();
    }

    public Optional<Plan> getPlanById(Long id) {
        return planRepository.findById(id);
    }

    public Plan createPlan(Plan plan) {
        return planRepository.save(plan);
    }

    public Plan updatePlan(Long id, Plan updatedPlan) {
        return planRepository.findById(id).map(plan -> {
            plan.setName(updatedPlan.getName());
            plan.setDescription(updatedPlan.getDescription());
            plan.setPrice(updatedPlan.getPrice());
            plan.setDurationDays(updatedPlan.getDurationDays());
            plan.setCurrency(updatedPlan.getCurrency());
            plan.setIsActive(updatedPlan.getIsActive());
            plan.setFeatures(updatedPlan.getFeatures());
            plan.setPlanType(updatedPlan.getPlanType());
            return planRepository.save(plan);
        }).orElseGet(() -> {
            updatedPlan.setId(id);
            return planRepository.save(updatedPlan);
        });
    }

    public void deletePlan(Long id) {
        planRepository.deleteById(id);
    }
}