package com.veloride.service.notification;

import com.veloride.domain.entity.User;

public interface NotificationService {
    void notify(User user, String title, String message);
}
