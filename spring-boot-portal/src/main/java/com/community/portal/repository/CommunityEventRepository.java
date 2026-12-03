package com.community.portal.repository;

import com.community.portal.model.CommunityEvent;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CommunityEventRepository extends JpaRepository<CommunityEvent, Long> {}
