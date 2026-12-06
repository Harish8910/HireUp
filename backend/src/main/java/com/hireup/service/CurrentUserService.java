package com.hireup.service;

import com.hireup.model.Enums.UserRole;
import com.hireup.model.Profile;
import com.hireup.repository.ProfileRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.UUID;

@Service
public class CurrentUserService {

    private final ProfileRepository profileRepository;

    public CurrentUserService(ProfileRepository profileRepository) {
        this.profileRepository = profileRepository;
    }

    @Transactional
    public Profile requireCurrentProfile(Authentication authentication) {
        if (!(authentication instanceof JwtAuthenticationToken jwtAuth)) {
            throw new IllegalStateException("Authenticated JWT session is required.");
        }

        Jwt jwt = jwtAuth.getToken();
        UUID userId = UUID.fromString(jwt.getSubject());
        return profileRepository.findById(userId).orElseGet(() -> createProfileFromJwt(userId, jwt));
    }

    private Profile createProfileFromJwt(UUID userId, Jwt jwt) {
        Profile profile = new Profile();
        profile.setId(userId);
        String email = jwt.getClaimAsString("email");
        profile.setEmail(email != null ? email : userId + "@users.hireup");

        Map<String, Object> meta = jwt.getClaimAsMap("user_metadata");
        String fullName = meta != null && meta.get("full_name") instanceof String fn && !fn.isBlank()
            ? fn
            : profile.getEmail();
        String roleStr = meta != null && meta.get("role") instanceof String r ? r : "CANDIDATE";
        String companyName = meta != null && meta.get("company_name") instanceof String cn ? cn : null;

        profile.setFullName(fullName);
        profile.setRole("RECRUITER".equalsIgnoreCase(roleStr) ? UserRole.RECRUITER : UserRole.CANDIDATE);
        profile.setCompanyName(companyName);
        return profileRepository.save(profile);
    }
}
