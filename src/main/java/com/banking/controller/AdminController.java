package com.banking.controller;

import com.banking.model.User;
import com.banking.repository.UserRepository;
import com.banking.service.LoanService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")   // entire controller only accessible by ADMIN
public class AdminController {

    @Autowired private LoanService loanService;
    @Autowired private UserRepository userRepository;

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        List<User> users = userRepository.findAll();
        return ResponseEntity.ok(users);
    }

    @GetMapping("/loans")
    public ResponseEntity<?> getAllLoans() {
        return ResponseEntity.ok(loanService.getAllLoans());
    }

    @GetMapping("/loans/pending")
    public ResponseEntity<?> getPendingLoans() {
        return ResponseEntity.ok(loanService.getPendingLoans());
    }

    @PutMapping("/loans/{id}/approve")
    public ResponseEntity<?> approveLoan(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(loanService.approveLoan(id));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/loans/{id}/reject")
    public ResponseEntity<?> rejectLoan(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(loanService.rejectLoan(id));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}