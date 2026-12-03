package com.community.portal.service;

import com.community.portal.dto.RegisterDto;
import com.community.portal.model.*;
import com.community.portal.repository.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
public class PortalService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final EnergyRecordRepository energyRecordRepository;
    private final ArticleRepository articleRepository;
    private final CommunityProjectRepository projectRepository;
    private final CommunityEventRepository eventRepository;
    private final FeedbackComplaintRepository complaintRepository;
    private final NewsUpdateRepository newsRepository;
    private final PasswordEncoder passwordEncoder;

    public PortalService(UserRepository userRepository,
                         RoleRepository roleRepository,
                         EnergyRecordRepository energyRecordRepository,
                         ArticleRepository articleRepository,
                         CommunityProjectRepository projectRepository,
                         CommunityEventRepository eventRepository,
                         FeedbackComplaintRepository complaintRepository,
                         NewsUpdateRepository newsRepository,
                         PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.energyRecordRepository = energyRecordRepository;
        this.articleRepository = articleRepository;
        this.projectRepository = projectRepository;
        this.eventRepository = eventRepository;
        this.complaintRepository = complaintRepository;
        this.newsRepository = newsRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public User registerResident(RegisterDto dto) {
        if (userRepository.existsByEmailIgnoreCase(dto.getEmail())) {
            throw new IllegalArgumentException("An account with this email already exists.");
        }
        Role userRole = roleRepository.findByName("USER")
                .orElseThrow(() -> new IllegalStateException("USER role missing"));
        User user = new User();
        user.setName(dto.getName().trim());
        user.setEmail(dto.getEmail().trim().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(dto.getPassword()));
        user.setRole(userRole);
        user.setActive(true);
        return userRepository.save(user);
    }

    @Transactional
    public EnergyRecord saveEnergyRecord(User user, String billingMonth, BigDecimal unitsKwh, BigDecimal ratePerUnit) {
        BigDecimal expense = unitsKwh.multiply(ratePerUnit).setScale(2, RoundingMode.HALF_UP);
        BigDecimal savings = expense.multiply(new BigDecimal("0.72")).setScale(2, RoundingMode.HALF_UP);

        EnergyRecord rec = new EnergyRecord();
        rec.setUser(user);
        rec.setBillingMonth(billingMonth);
        rec.setUnitsKwh(unitsKwh);
        rec.setRatePerUnit(ratePerUnit);
        rec.setMonthlyExpense(expense);
        rec.setEstimatedSolarSavings(savings);
        return energyRecordRepository.save(rec);
    }

    public List<Article> getAllArticles() { return articleRepository.findAll(); }
    public List<CommunityProject> getAllProjects() { return projectRepository.findAll(); }
    public List<CommunityEvent> getAllEvents() { return eventRepository.findAll(); }
    public List<NewsUpdate> getAllNews() { return newsRepository.findAll(); }
    public List<EnergyRecord> getUserEnergyRecords(Long userId) { return energyRecordRepository.findByUserIdOrderByIdDesc(userId); }
    public List<FeedbackComplaint> getUserComplaints(Long userId) { return complaintRepository.findByUserIdOrderByIdDesc(userId); }
}
