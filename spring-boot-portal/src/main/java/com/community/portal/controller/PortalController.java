package com.community.portal.controller;

import com.community.portal.dto.RegisterDto;
import com.community.portal.model.FeedbackComplaint;
import com.community.portal.model.User;
import com.community.portal.repository.FeedbackComplaintRepository;
import com.community.portal.repository.UserRepository;
import com.community.portal.service.PortalService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@Controller
public class PortalController {

    private final PortalService portalService;
    private final UserRepository userRepository;
    private final FeedbackComplaintRepository complaintRepository;

    public PortalController(PortalService portalService,
                            UserRepository userRepository,
                            FeedbackComplaintRepository complaintRepository) {
        this.portalService = portalService;
        this.userRepository = userRepository;
        this.complaintRepository = complaintRepository;
    }

    @GetMapping("/")
    public String home(Model model) {
        model.addAttribute("projects", portalService.getAllProjects());
        model.addAttribute("events", portalService.getAllEvents());
        model.addAttribute("news", portalService.getAllNews());
        return "index";
    }

    @GetMapping("/awareness")
    public String awareness(Model model) {
        model.addAttribute("articles", portalService.getAllArticles());
        return "awareness";
    }

    @GetMapping("/calculators")
    public String calculators() {
        return "calculators";
    }

    @GetMapping("/schemes")
    public String schemes() {
        return "schemes";
    }

    @GetMapping("/login")
    public String loginPage() {
        return "login";
    }

    @GetMapping("/register")
    public String registerPage(Model model) {
        model.addAttribute("registerDto", new RegisterDto());
        return "register";
    }

    @PostMapping("/register")
    public String handleRegister(@Valid @ModelAttribute("registerDto") RegisterDto dto,
                                 BindingResult bindingResult,
                                 Model model) {
        if (bindingResult.hasErrors()) {
            return "register";
        }
        try {
            portalService.registerResident(dto);
            return "redirect:/login?registered";
        } catch (IllegalArgumentException ex) {
            model.addAttribute("error", ex.getMessage());
            return "register";
        }
    }

    @GetMapping("/dashboard")
    public String dashboard(@AuthenticationPrincipal UserDetails principal, Model model) {
        User user = userRepository.findByEmailIgnoreCase(principal.getUsername()).orElseThrow();
        model.addAttribute("user", user);
        model.addAttribute("records", portalService.getUserEnergyRecords(user.getId()));
        model.addAttribute("complaints", portalService.getUserComplaints(user.getId()));
        model.addAttribute("events", portalService.getAllEvents());
        return "dashboard";
    }

    @PostMapping("/dashboard/energy")
    public String addEnergyRecord(@AuthenticationPrincipal UserDetails principal,
                                  @RequestParam String billingMonth,
                                  @RequestParam BigDecimal unitsKwh,
                                  @RequestParam BigDecimal ratePerUnit) {
        User user = userRepository.findByEmailIgnoreCase(principal.getUsername()).orElseThrow();
        portalService.saveEnergyRecord(user, billingMonth, unitsKwh, ratePerUnit);
        return "redirect:/dashboard?logged";
    }

    @PostMapping("/dashboard/complaints")
    public String submitComplaint(@AuthenticationPrincipal UserDetails principal,
                                  @RequestParam String type,
                                  @RequestParam String subject,
                                  @RequestParam String location,
                                  @RequestParam String description) {
        User user = userRepository.findByEmailIgnoreCase(principal.getUsername()).orElseThrow();
        FeedbackComplaint fc = new FeedbackComplaint();
        fc.setUser(user);
        fc.setType(type);
        fc.setSubject(subject);
        fc.setLocation(location);
        fc.setDescription(description);
        complaintRepository.save(fc);
        return "redirect:/dashboard?complaintSubmitted";
    }
}
