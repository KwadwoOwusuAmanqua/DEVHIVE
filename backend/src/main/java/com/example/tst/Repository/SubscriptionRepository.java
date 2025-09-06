package com.example.tst.Repository;

import com.example.tst.Models.Subscription;
import com.example.tst.Models.Users;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SubscriptionRepository extends JpaRepository<Subscription, Long> {
    // Find an active subscription for a user
    Optional<Subscription> findByUserAndStatus(Users user, String status);

    // Find all subscriptions for a user
    List<Subscription> findByUser(Users user);

    // Find active subscriptions
    List<Subscription> findByStatus(String status);

    // Find subscriptions by user ID
    List<Subscription> findByUserId(Integer userId);
}