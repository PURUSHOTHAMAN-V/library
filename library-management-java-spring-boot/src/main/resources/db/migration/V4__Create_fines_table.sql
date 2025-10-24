CREATE TABLE fines (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    checkout_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    days_overdue INT NOT NULL,
    is_paid BOOLEAN NOT NULL DEFAULT FALSE,
    paid_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (checkout_id) REFERENCES checkouts(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    
    INDEX idx_fines_user_id (user_id),
    INDEX idx_fines_checkout_id (checkout_id),
    INDEX idx_fines_is_paid (is_paid)
);