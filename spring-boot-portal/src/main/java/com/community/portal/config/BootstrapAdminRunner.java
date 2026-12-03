package com.community.portal.config;

import com.community.portal.model.Role;
import com.community.portal.model.User;
import com.community.portal.repository.RoleRepository;
import com.community.portal.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class BootstrapAdminRunner implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${PORTAL_ADMIN_EMAIL:}")
    private String adminEmail;

    @Value("${PORTAL_ADMIN_PASSWORD:}")
    private String adminPassword;

    public BootstrapAdminRunner(UserRepository userRepository,
                                RoleRepository roleRepository,
                                PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (adminEmail.isBlank() || adminPassword.isBlank()) {
            return;
        }
        if (!userRepository.existsByEmailIgnoreCase(adminEmail)) {
            Role adminRole = roleRepository.findByName("ADMIN").orElseGet(() -> {
                Role r = new Role();
                r.setName("ADMIN");
                return roleRepository.save(r);
            });
            User admin = new User();
            admin.setName("Portal Administrator");
            admin.setEmail(adminEmail.trim().toLowerCase());
            admin.setPasswordHash(passwordEncoder.encode(adminPassword));
            admin.setRole(adminRole);
            admin.setActive(true);
            userRepository.save(admin);
        }
    }
}
