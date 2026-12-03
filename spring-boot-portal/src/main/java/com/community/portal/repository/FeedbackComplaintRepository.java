package com.community.portal.repository;

import com.community.portal.model.FeedbackComplaint;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FeedbackComplaintRepository extends JpaRepository<FeedbackComplaint, Long> {
    List<FeedbackComplaint> findByUserIdOrderByIdDesc(Long userId);
}
