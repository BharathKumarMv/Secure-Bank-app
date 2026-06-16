package com.banking.controller;

import com.banking.service.AccountService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/account")
public class AccountController {

    @Autowired
    private AccountService accountService;

    @GetMapping("/balance")
    public ResponseEntity<?> getBalance(@AuthenticationPrincipal UserDetails userDetails) {
        try {
            return ResponseEntity.ok(accountService.getBalance(userDetails.getUsername()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/deposit")
    public ResponseEntity<?> deposit(@AuthenticationPrincipal UserDetails userDetails,
                                     @RequestBody Map<String, String> request) {
        try {
            BigDecimal amount = new BigDecimal(request.get("amount"));
            return ResponseEntity.ok(accountService.deposit(userDetails.getUsername(), amount));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/withdraw")
    public ResponseEntity<?> withdraw(@AuthenticationPrincipal UserDetails userDetails,
                                      @RequestBody Map<String, String> request) {
        try {
            BigDecimal amount = new BigDecimal(request.get("amount"));
            return ResponseEntity.ok(accountService.withdraw(userDetails.getUsername(), amount));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/transfer")
    public ResponseEntity<?> transfer(@AuthenticationPrincipal UserDetails userDetails,
                                      @RequestBody Map<String, String> request) {
        try {
            BigDecimal amount = new BigDecimal(request.get("amount"));
            return ResponseEntity.ok(accountService.transfer(
                    userDetails.getUsername(),
                    request.get("toAccountNumber"),
                    amount));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}