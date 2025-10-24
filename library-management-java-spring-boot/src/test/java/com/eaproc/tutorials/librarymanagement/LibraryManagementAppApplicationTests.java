package com.eaproc.tutorials.librarymanagement;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.ApplicationContext;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")  // Use application-test.properties
class LibraryManagementAppApplicationTests {

    @Autowired
    private ApplicationContext applicationContext;

    @Test
    void contextLoads() {
        // Verify that the application context loads successfully
        assertThat(applicationContext).isNotNull();
    }

    @Test
    void testBeansPresence() {
        // Example of checking if certain beans are present in the context
        assertThat(applicationContext.containsBean("roleRepository")).isTrue();
        assertThat(applicationContext.containsBean("userRepository")).isTrue();
        assertThat(applicationContext.containsBean("bookRepository")).isTrue();
        assertThat(applicationContext.containsBean("checkoutRepository")).isTrue();
    }
}
