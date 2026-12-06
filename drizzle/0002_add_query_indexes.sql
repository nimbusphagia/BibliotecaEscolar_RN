DROP INDEX `idx_copy_book`;--> statement-breakpoint
CREATE INDEX `idx_copy_book_status` ON `copy` (`book_id`,`status`);--> statement-breakpoint
CREATE INDEX `idx_loan_movement_created` ON `loan_movement` (`created_at`);--> statement-breakpoint
CREATE INDEX `idx_loan_movement_expires` ON `loan_movement` (`expires_by`);--> statement-breakpoint
CREATE INDEX `idx_loan_line_created` ON `loan_movement_line` (`created_at`);--> statement-breakpoint
CREATE INDEX `idx_stock_movement_created` ON `stock_movement` (`created_at`);