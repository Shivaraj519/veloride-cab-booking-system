package com.veloride.service;

import com.veloride.domain.entity.AuditLog;
import com.veloride.domain.entity.User;
import com.veloride.repository.AuditLogRepository;
import org.springframework.stereotype.Service;

@Service
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    public AuditService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    public void record(User actor, String action, String entityType, String entityId, String details) {
        Long actorId = actor != null ? actor.getId() : null;
        String email = actor != null ? actor.getEmail() : "SYSTEM";
        auditLogRepository.save(new AuditLog(actorId, email, action, entityType, entityId, details));
    }
}
