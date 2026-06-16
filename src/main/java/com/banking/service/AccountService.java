package com.banking.service;

import com.banking.model.Account;
import com.banking.model.Transaction;
import com.banking.model.User;
import com.banking.repository.AccountRepository;
import com.banking.repository.TransactionRepository;
import com.banking.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

@Service
public class AccountService {

    @Autowired private AccountRepository accountRepository;
    @Autowired private TransactionRepository transactionRepository;
    @Autowired private UserRepository userRepository;

    public Map<String, Object> getBalance(String email) {
        Account account = getAccountByEmail(email);
        Map<String, Object> response = new HashMap<>();
        response.put("accountNumber", account.getAccountNumber());
        response.put("balance", account.getBalance());
        response.put("name", account.getUser().getName());
        return response;
    }

    @Transactional   // if any DB write fails, everything rolls back
    public Map<String, Object> deposit(String email, BigDecimal amount) {
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Amount must be greater than zero");
        }

        Account account = getAccountByEmail(email);
        account.setBalance(account.getBalance().add(amount));
        accountRepository.save(account);

        // Record the transaction
        Transaction txn = new Transaction();
        txn.setToAccount(account);
        txn.setFromAccount(account);
        txn.setAmount(amount);
        txn.setType(Transaction.TransactionType.DEPOSIT);
        txn.setDescription("Deposit of ₹" + amount);
        transactionRepository.save(txn);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Deposit successful");
        response.put("newBalance", account.getBalance());
        return response;
    }

    @Transactional
    public Map<String, Object> withdraw(String email, BigDecimal amount) {
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Amount must be greater than zero");
        }

        Account account = getAccountByEmail(email);

        if (account.getBalance().compareTo(amount) < 0) {
            throw new RuntimeException("Insufficient balance");
        }

        account.setBalance(account.getBalance().subtract(amount));
        accountRepository.save(account);

        Transaction txn = new Transaction();
        txn.setToAccount(account);
        txn.setFromAccount(account);
        txn.setAmount(amount);
        txn.setType(Transaction.TransactionType.WITHDRAWAL);
        txn.setDescription("Withdrawal of ₹" + amount);
        transactionRepository.save(txn);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Withdrawal successful");
        response.put("newBalance", account.getBalance());
        return response;
    }

    @Transactional
    public Map<String, Object> transfer(String email, String toAccountNumber, BigDecimal amount) {
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Amount must be greater than zero");
        }

        Account fromAccount = getAccountByEmail(email);

        if (fromAccount.getAccountNumber().equals(toAccountNumber)) {
            throw new RuntimeException("Cannot transfer to the same account");
        }

        Account toAccount = accountRepository.findByAccountNumber(toAccountNumber)
                .orElseThrow(() -> new RuntimeException("Destination account not found"));

        if (fromAccount.getBalance().compareTo(amount) < 0) {
            throw new RuntimeException("Insufficient balance");
        }

        fromAccount.setBalance(fromAccount.getBalance().subtract(amount));
        toAccount.setBalance(toAccount.getBalance().add(amount));
        accountRepository.save(fromAccount);
        accountRepository.save(toAccount);

        Transaction txn = new Transaction();
        txn.setFromAccount(fromAccount);
        txn.setToAccount(toAccount);
        txn.setAmount(amount);  
        txn.setType(Transaction.TransactionType.TRANSFER);
        txn.setDescription("Transfer of ₹" + amount + " to " + toAccountNumber);
        transactionRepository.save(txn);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Transfer successful");
        response.put("newBalance", fromAccount.getBalance());
        return response;
    }

    // Helper: find account by logged-in user's email
    private Account getAccountByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return accountRepository.findByUser(user)
                .orElseThrow(() -> new RuntimeException("Account not found"));
    }
}
