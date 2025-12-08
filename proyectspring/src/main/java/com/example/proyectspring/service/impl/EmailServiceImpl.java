package com.example.proyectspring.service.impl;

import java.io.File;
import java.nio.charset.StandardCharsets;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import com.example.proyectspring.service.IEmailService;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

@Service
public class EmailServiceImpl implements IEmailService {

    @Value("${spring.mail.username}")
    private String emailUser;

    @Autowired
    private  JavaMailSender mailSender;

    @Override
    public void sendEmail(String toUser, String subject, String message) {
        
        SimpleMailMessage mailMessage = new SimpleMailMessage();

        mailMessage.setFrom(emailUser);
        mailMessage.setTo(toUser);
        mailMessage.setSubject(subject);
        mailMessage.setText(message);

        mailSender.send(mailMessage);
    }

    @Override
    @SuppressWarnings("null") // Spring Mail methods don't have @NonNull annotations
    public void sendHtmlEmail(String toUser, String subject, String htmlContent) {
        java.util.Objects.requireNonNull(toUser, "toUser no puede ser null");
        java.util.Objects.requireNonNull(subject, "subject no puede ser null");
        java.util.Objects.requireNonNull(htmlContent, "htmlContent no puede ser null");
        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, StandardCharsets.UTF_8.name());
            
            if (emailUser == null || emailUser.isEmpty()) {
                throw new IllegalStateException("Email user no configurado");
            }
            helper.setFrom(emailUser);
            helper.setTo(toUser);
            helper.setSubject(subject);
            helper.setText(htmlContent, true); // true = HTML
            
            mailSender.send(mimeMessage);
        } catch (MessagingException e) {
            throw new RuntimeException("Error al enviar email HTML", e);
        }
    }

    @Override
    @SuppressWarnings("null") // Spring Mail methods don't have @NonNull annotations
    public void sendEmailWithFile(String toUser, String subject, String message, File file) {
        java.util.Objects.requireNonNull(toUser, "toUser no puede ser null");
        java.util.Objects.requireNonNull(subject, "subject no puede ser null");
        java.util.Objects.requireNonNull(message, "message no puede ser null");
        java.util.Objects.requireNonNull(file, "file no puede ser null");

        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper mimeMessageHelper = new MimeMessageHelper(mimeMessage, true, StandardCharsets.UTF_8.name());

            if (emailUser == null || emailUser.isEmpty()) {
                throw new IllegalStateException("Email user no configurado");
            }
            mimeMessageHelper.setFrom(emailUser);
            mimeMessageHelper.setTo(toUser);
            mimeMessageHelper.setSubject(subject);
            mimeMessageHelper.setText(message, true); // true = HTML
            
            String fileName = file.getName();
            if (fileName == null || fileName.isEmpty()) {
                fileName = "attachment.pdf";
            }
            mimeMessageHelper.addAttachment(fileName, file);
            
            mailSender.send(mimeMessage);

        } catch (MessagingException e) {
            throw new RuntimeException("Error al enviar email con archivo", e);
        }
        
    }
    
}
