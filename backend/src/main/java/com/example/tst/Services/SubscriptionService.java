package com.example.tst.Services;

import com.example.tst.Models.Subscription;
import com.example.tst.Models.Users;
import com.example.tst.Repository.SubscriptionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class SubscriptionService {
    @Autowired
    private SubscriptionRepository subscriptionRepository;

    public List<Subscription> getAllSubscriptions() {
        return subscriptionRepository.findAll();
    }

    public Optional<Subscription> getSubscriptionById(Long id) {
        return subscriptionRepository.findById(id);
    }

    public List<Subscription> getSubscriptionsByUser(Users user) {
        return subscriptionRepository.findByUser(user);
    }

    public Optional<Subscription> getActiveSubscription(Users user) {
        return subscriptionRepository.findByUserAndStatus(user, "ACTIVE");
    }

    public Subscription createSubscription(Subscription subscription) {
        subscription.setCreatedAt(LocalDateTime.now());
        subscription.setUpdatedAt(LocalDateTime.now());
        return subscriptionRepository.save(subscription);
    }

    public Subscription updateSubscription(Long id, Subscription updatedSubscription) {
        return subscriptionRepository.findById(id).map(subscription -> {
            subscription.setStatus(updatedSubscription.getStatus());
            subscription.setEndDate(updatedSubscription.getEndDate());
            subscription.setPaymentMethod(updatedSubscription.getPaymentMethod());
            subscription.setNotes(updatedSubscription.getNotes());
            subscription.setUpdatedAt(LocalDateTime.now());
            return subscriptionRepository.save(subscription);
        }).orElseGet(() -> {
            updatedSubscription.setId(id);
            updatedSubscription.setCreatedAt(LocalDateTime.now());
            updatedSubscription.setUpdatedAt(LocalDateTime.now());
            return subscriptionRepository.save(updatedSubscription);
        });
    }

    public void deleteSubscription(Long id) {
        subscriptionRepository.deleteById(id);
    }
}