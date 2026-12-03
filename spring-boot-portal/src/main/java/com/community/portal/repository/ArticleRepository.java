package com.community.portal.repository;

import com.community.portal.model.Article;
import com.community.portal.model.CommunityEvent;
import com.community.portal.model.CommunityProject;
import com.community.portal.model.FeedbackComplaint;
import com.community.portal.model.NewsUpdate;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ArticleRepository extends JpaRepository<Article, Long> {
    List<Article> findByEnergyTypeIgnoreCase(String energyType);
}
