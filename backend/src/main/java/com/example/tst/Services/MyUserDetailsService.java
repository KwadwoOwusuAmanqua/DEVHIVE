package com.example.tst.Services;

import com.example.tst.Models.UserPrincipal;
import com.example.tst.Models.Users;
import com.example.tst.Repository.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class MyUserDetailsService implements UserDetailsService {

    @Autowired
    private UserRepo repo;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        // Try to find user by email first (since login uses email)
        Users user = repo.findByEmail(username)
                .orElseGet(() -> {
                    // If not found by email, try by username
                    return repo.findByUsername(username)
                            .orElse(null);
                });

        if (user == null) {
            throw new UsernameNotFoundException("User not found with username/email: " + username);
        }

        return new UserPrincipal(user);
    }
}
