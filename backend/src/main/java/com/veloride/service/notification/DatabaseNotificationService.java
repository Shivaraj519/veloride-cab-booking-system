package com.veloride.service.notification;

import com.veloride.domain.entity.Notification;
import com.veloride.domain.entity.User;
import com.veloride.repository.NotificationRepository;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
public class DatabaseNotificationService implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public DatabaseNotificationService(NotificationRepository notificationRepository,
                                       SimpMessagingTemplate messagingTemplate) {
        this.notificationRepository = notificationRepository;
        this.messagingTemplate = messagingTemplate;
    }

    @Override
    public void notify(User user, String title, String message) {
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setTitle(title);
        notification.setMessage(message);
        Notification saved = notificationRepository.save(notification);
        messagingTemplate.convertAndSend("/topic/users/" + user.getId() + "/notifications",
                new NotificationPayload(saved.getId(), title, message, saved.getCreatedAt().toString()));
    }

    public record NotificationPayload(Long id, String title, String message, String createdAt) {}
}
