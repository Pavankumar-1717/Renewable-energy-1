package com.community.portal;

import com.community.portal.dto.RegisterDto;
import com.community.portal.service.PortalService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
class PortalApplicationTests {

    @Autowired
    private PortalService portalService;

    @Test
    void contextLoadsAndServicesReady() {
        assertThat(portalService).isNotNull();
        RegisterDto dto = new RegisterDto();
        dto.setEmail("test@example.com");
        assertThat(dto.getEmail()).isEqualTo("test@example.com");
    }
}
