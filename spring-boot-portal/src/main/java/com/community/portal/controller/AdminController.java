package com.community.portal.controller;

import com.community.portal.model.Article;
import com.community.portal.model.CommunityProject;
import com.community.portal.model.FeedbackComplaint;
import com.community.portal.repository.*;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

@Controller
@RequestMapping("/admin")
public class AdminController {

    private final UserRepository userRepository;
    private final ArticleRepository articleRepository;
    private final CommunityProjectRepository projectRepository;
    private final CommunityEventRepository eventRepository;
    private final FeedbackComplaintRepository complaintRepository;

    public AdminController(UserRepository userRepository,
                           ArticleRepository articleRepository,
                           CommunityProjectRepository projectRepository,
                           CommunityEventRepository eventRepository,
                           FeedbackComplaintRepository complaintRepository) {
        this.userRepository = userRepository;
        this.articleRepository = articleRepository;
        this.projectRepository = projectRepository;
        this.eventRepository = eventRepository;
        this.complaintRepository = complaintRepository;
    }

    @GetMapping
    public String adminDashboard(Model model) {
        model.addAttribute("users", userRepository.findAll());
        model.addAttribute("articles", articleRepository.findAll());
        model.addAttribute("projects", projectRepository.findAll());
        model.addAttribute("events", eventRepository.findAll());
        model.addAttribute("complaints", complaintRepository.findAll());
        return "admin";
    }

    @PostMapping("/articles")
    public String createArticle(@RequestParam String title,
                                @RequestParam String energyType,
                                @RequestParam String summary,
                                @RequestParam String content) {
        Article a = new Article();
        a.setTitle(title);
        a.setEnergyType(energyType);
        a.setSummary(summary);
        a.setContent(content);
        a.setAuthorName("Portal Administrator");
        articleRepository.save(a);
        return "redirect:/admin";
    }

    @PostMapping("/projects/{id}/complete")
    public String completeProject(@PathVariable Long id) {
        CommunityProject p = projectRepository.findById(id).orElseThrow();
        p.setStatus("COMPLETED");
        p.setProgressPercent(100);
        projectRepository.save(p);
        return "redirect:/admin";
    }

    @PostMapping("/complaints/{id}/resolve")
    public String resolveComplaint(@PathVariable Long id, @RequestParam String adminResponse) {
        FeedbackComplaint fc = complaintRepository.findById(id).orElseThrow();
        fc.setStatus("RESOLVED");
        fc.setAdminResponse(adminResponse);
        complaintRepository.save(fc);
        return "redirect:/admin";
    }
}
