package com.fitvitalhub.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.io.File;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Register resource handler for profile pictures
        String uploadDir = System.getProperty("user.dir") + File.separator + "profile-pictures";
        registry.addResourceHandler("/profile-pictures/**")
                .addResourceLocations("file:" + uploadDir + File.separator);
    }
}
