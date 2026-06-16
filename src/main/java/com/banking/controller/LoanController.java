package com.banking.controller;

import com.banking.service.LoanService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/loan")
public class LoanController {

    @Autowired
    private LoanService loanService;

    @PostMapping("/apply")
    public ResponseEntity<?> applyLoan(@AuthenticationPrincipal UserDetails userDetails,
                                       @RequestBody Map<String, String> request) {
        try {
            BigDecimal amount = new BigDecimal(request.get("amount"));
            return ResponseEntity.ok(loanService.applyLoan(
                    userDetails.getUsername(),
                    amount,
                    request.get("purpose")));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/my-loans")
    public ResponseEntity<?> getMyLoans(@AuthenticationPrincipal UserDetails userDetails) {
        try {
            return ResponseEntity.ok(loanService.getMyLoans(userDetails.getUsername()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}