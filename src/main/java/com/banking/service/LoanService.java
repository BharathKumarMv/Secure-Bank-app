package com.banking.service;

import com.banking.model.Account;
import com.banking.model.Loan;
import com.banking.model.Transaction;
import com.banking.model.User;
import com.banking.repository.AccountRepository;
import com.banking.repository.LoanRepository;
import com.banking.repository.TransactionRepository;
import com.banking.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

@Service
public class LoanService {

    @Autowired private LoanRepository loanRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private AccountRepository accountRepository;
    @Autowired private TransactionRepository transactionRepository;

    public Map<String, Object> applyLoan(String email, BigDecimal amount, String purpose) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Loan loan = new Loan();
        loan.setUser(user);
        loan.setAmount(amount);
        loan.setPurpose(purpose);
        loanRepository.save(loan);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Loan application submitted successfully");
        response.put("loanId", loan.getId());
        response.put("status", loan.getStatus());
        return response;
    }

    public List<Loan> getMyLoans(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return loanRepository.findByUser(user);
    }

    public List<Loan> getAllLoans() {
        return loanRepository.findAll();
    }

    public List<Loan> getPendingLoans() {
        return loanRepository.findByStatus(Loan.LoanStatus.PENDING);
    }

    @Transactional
    public Map<String, Object> approveLoan(Long loanId) {
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new RuntimeException("Loan not found"));

        if (loan.getStatus() != Loan.LoanStatus.PENDING) {
            throw new RuntimeException("Loan is already processed");
        }

        loan.setStatus(Loan.LoanStatus.APPROVED);
        loan.setReviewedAt(LocalDateTime.now());
        loanRepository.save(loan);

        // Credit the approved loan amount to user's account
        Account account = accountRepository.findByUser(loan.getUser())
                .orElseThrow(() -> new RuntimeException("Account not found"));
        account.setBalance(account.getBalance().add(loan.getAmount()));
        accountRepository.save(account);

        Transaction txn = new Transaction();
        txn.setToAccount(account);
        txn.setAmount(loan.getAmount());
        txn.setType(Transaction.TransactionType.DEPOSIT);
        txn.setDescription("Loan approved - ₹" + loan.getAmount() + " credited");
        transactionRepository.save(txn);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Loan approved and amount credited to account");
        response.put("amount", loan.getAmount());
        return response;
    }

    @Transactional
    public Map<String, Object> rejectLoan(Long loanId) {
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new RuntimeException("Loan not found"));

        if (loan.getStatus() != Loan.LoanStatus.PENDING) {
            throw new RuntimeException("Loan is already processed");
        }

        loan.setStatus(Loan.LoanStatus.REJECTED);
        loan.setReviewedAt(LocalDateTime.now());
        loanRepository.save(loan);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Loan rejected");
        return response;
    }
}
