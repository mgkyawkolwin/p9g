INSERT INTO `version` (`id`, `version`, `createdAtUTC`, `createdBy`, `updatedAtUTC`, `updatedBy`)
VALUES (uuid(), '10.0.0', NOW(3), '00000000-0000-0000-0000-000000000000', NOW(3), '00000000-0000-0000-0000-000000000000');


CREATE TABLE `caddy_assignments_log` (
	`log_Id` bigint AUTO_INCREMENT NOT NULL,
	`id` char(36) NOT NULL,
	`caddy_id` char(36) NOT NULL,
	`assignment_date` date NOT NULL,
	`korea_caddy_morning` boolean NOT NULL,
	`korea_caddy_morning_price` int NOT NULL,
	`korea_caddy_evening` boolean NOT NULL,
	`korea_caddy_evening_price` int NOT NULL,
	`thai_caddy` boolean NOT NULL,
	`thai_caddy_price` int NOT NULL,
	`forecaddy` boolean NOT NULL,
	`forecaddy_price` int NOT NULL,
	`m130` enum('BODY','FOOT'),
	`m130_body_price` int NOT NULL,
	`m130_foot_price` int NOT NULL,
	`m300` enum('BODY','FOOT'),
	`m300_body_price` int NOT NULL,
	`m300_foot_price` int NOT NULL,
	`m600` enum('BODY','FOOT'),
	`m600_body_price` int NOT NULL,
	`m600_foot_price` int NOT NULL,
	`m730` enum('BODY','FOOT'),
	`m730_body_price` int NOT NULL,
	`m730_foot_price` int NOT NULL,
	`total_caddy` tinyint NOT NULL,
	`total_massage` tinyint NOT NULL,
	`total` tinyint NOT NULL,
	`remark` varchar(500) NOT NULL,
	`location` varchar(10) NOT NULL,
	`createdAtUTC` datetime(3) NOT NULL,
	`createdBy` char(36) NOT NULL,
	`updatedAtUTC` datetime(3) NOT NULL,
	`updatedBy` char(36) NOT NULL,
	`trigger` enum('INSERT','UPDATE','DELETE') NOT NULL,
	`triggerDateTimeUTC` datetime(3) NOT NULL,
	CONSTRAINT `caddy_assignments_log_log_Id` PRIMARY KEY(`log_Id`)
);

CREATE TABLE `caddy_assignments` (
	`id` char(36) NOT NULL,
	`caddy_id` char(36) NOT NULL,
	`assignment_date` date NOT NULL,
	`korea_caddy_morning` boolean NOT NULL DEFAULT false,
	`korea_caddy_morning_price` int NOT NULL,
	`korea_caddy_evening` boolean NOT NULL DEFAULT false,
	`korea_caddy_evening_price` int NOT NULL,
	`thai_caddy` boolean NOT NULL DEFAULT false,
	`thai_caddy_price` int NOT NULL,
	`forecaddy` boolean NOT NULL DEFAULT false,
	`forecaddy_price` int NOT NULL,
	`m130` enum('BODY','FOOT'),
	`m130_body_price` int NOT NULL,
	`m130_foot_price` int NOT NULL,
	`m300` enum('BODY','FOOT'),
	`m300_body_price` int NOT NULL,
	`m300_foot_price` int NOT NULL,
	`m600` enum('BODY','FOOT'),
	`m600_body_price` int NOT NULL,
	`m600_foot_price` int NOT NULL,
	`m730` enum('BODY','FOOT'),
	`m730_body_price` int NOT NULL,
	`m730_foot_price` int NOT NULL,
	`total_caddy` tinyint NOT NULL DEFAULT 0,
	`total_massage` tinyint NOT NULL DEFAULT 0,
	`total` tinyint NOT NULL DEFAULT 0,
	`remark` varchar(500) NOT NULL DEFAULT '',
	`location` varchar(10) NOT NULL,
	`createdAtUTC` datetime(3) NOT NULL,
	`createdBy` char(36) NOT NULL,
	`updatedAtUTC` datetime(3) NOT NULL,
	`updatedBy` char(36) NOT NULL,
	CONSTRAINT `caddy_assignments_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_caddy_assignments_caddy_date` UNIQUE(`caddy_id`,`assignment_date`)
);

CREATE TABLE `caddies_log` (
	`log_Id` bigint AUTO_INCREMENT NOT NULL,
	`id` char(36) NOT NULL,
	`caddy_no` varchar(50) NOT NULL,
	`caddy_name` varchar(255) NOT NULL,
	`location` varchar(10) NOT NULL,
	`is_active` boolean NOT NULL,
	`createdAtUTC` datetime(3) NOT NULL,
	`createdBy` char(36) NOT NULL,
	`updatedAtUTC` datetime(3) NOT NULL,
	`updatedBy` char(36) NOT NULL,
	`trigger` enum('INSERT','UPDATE','DELETE') NOT NULL,
	`triggerDateTimeUTC` datetime(3) NOT NULL,
	CONSTRAINT `caddies_log_log_Id` PRIMARY KEY(`log_Id`)
);

CREATE TABLE `caddies` (
	`id` char(36) NOT NULL,
	`caddy_no` varchar(50) NOT NULL,
	`caddy_name` varchar(255) NOT NULL,
	`location` varchar(10) NOT NULL,
	`is_active` boolean NOT NULL DEFAULT true,
	`createdAtUTC` datetime(3) NOT NULL,
	`createdBy` char(36) NOT NULL,
	`updatedAtUTC` datetime(3) NOT NULL,
	`updatedBy` char(36) NOT NULL,
	CONSTRAINT `caddies_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_caddies_location_caddy_no` UNIQUE(`location`,`caddy_no`)
);

CREATE TABLE `employee_history_file_log` (
	`log_Id` bigint AUTO_INCREMENT NOT NULL,
	`id` char(36) NOT NULL,
	`historyId` char(36) NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`storageName` varchar(100) NOT NULL,
	`contentType` varchar(100) NOT NULL,
	`fileSize` int NOT NULL,
	`createdAtUTC` datetime(3) NOT NULL,
	`createdBy` char(36) NOT NULL,
	`trigger` enum('INSERT','UPDATE','DELETE') NOT NULL,
	`triggerDateTimeUTC` datetime(3) NOT NULL,
	CONSTRAINT `employee_history_file_log_log_Id` PRIMARY KEY(`log_Id`)
);

CREATE TABLE `employee_history_file` (
	`id` char(36) NOT NULL,
	`historyId` char(36) NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`storageName` varchar(100) NOT NULL,
	`contentType` varchar(100) NOT NULL,
	`fileSize` int NOT NULL,
	`createdAtUTC` datetime(3) NOT NULL,
	`createdBy` char(36) NOT NULL,
	CONSTRAINT `employee_history_file_id` PRIMARY KEY(`id`),
	CONSTRAINT `employee_history_file_storageName_unique` UNIQUE(`storageName`)
);

CREATE TABLE `employee_history_log` (
	`log_Id` bigint AUTO_INCREMENT NOT NULL,
	`id` char(36) NOT NULL,
	`employeeId` char(36) NOT NULL,
	`historyType` varchar(20) NOT NULL,
	`institution` varchar(255) NOT NULL,
	`schoolType` varchar(30),
	`title` varchar(255) NOT NULL,
	`award` varchar(30),
	`fieldOfStudy` varchar(255),
	`department` varchar(100),
	`lastDrawnSalary` decimal(12,2),
	`employmentType` varchar(20),
	`contractType` varchar(20),
	`startDate` date,
	`endDate` date,
	`description` text,
	`createdAtUTC` datetime(3) NOT NULL,
	`createdBy` char(36) NOT NULL,
	`updatedAtUTC` datetime(3) NOT NULL,
	`updatedBy` char(36) NOT NULL,
	`trigger` enum('INSERT','UPDATE','DELETE') NOT NULL,
	`triggerDateTimeUTC` datetime(3) NOT NULL,
	CONSTRAINT `employee_history_log_log_Id` PRIMARY KEY(`log_Id`)
);

CREATE TABLE `employee_history` (
	`id` char(36) NOT NULL,
	`employeeId` char(36) NOT NULL,
	`historyType` varchar(20) NOT NULL,
	`institution` varchar(255) NOT NULL,
	`schoolType` varchar(30),
	`title` varchar(255) NOT NULL,
	`award` varchar(30),
	`fieldOfStudy` varchar(255),
	`department` varchar(100),
	`lastDrawnSalary` decimal(12,2),
	`employmentType` varchar(20),
	`contractType` varchar(20),
	`startDate` date,
	`endDate` date,
	`description` text,
	`createdAtUTC` datetime(3) NOT NULL,
	`createdBy` char(36) NOT NULL,
	`updatedAtUTC` datetime(3) NOT NULL,
	`updatedBy` char(36) NOT NULL,
	CONSTRAINT `employee_history_id` PRIMARY KEY(`id`)
);

CREATE TABLE `employee_id_card_log` (
	`log_Id` bigint AUTO_INCREMENT NOT NULL,
	`id` char(36) NOT NULL,
	`employeeId` char(36) NOT NULL,
	`idType` varchar(30) NOT NULL,
	`idNumber` varchar(100) NOT NULL,
	`issueDate` date,
	`expiryDate` date,
	`issuingCountry` varchar(100),
	`frontImageFileName` varchar(255),
	`frontImageStorageName` varchar(100),
	`frontImageContentType` varchar(100),
	`frontImageSize` int,
	`backImageFileName` varchar(255),
	`backImageStorageName` varchar(100),
	`backImageContentType` varchar(100),
	`backImageSize` int,
	`createdAtUTC` datetime(3) NOT NULL,
	`createdBy` char(36) NOT NULL,
	`updatedAtUTC` datetime(3) NOT NULL,
	`updatedBy` char(36) NOT NULL,
	`trigger` enum('INSERT','UPDATE','DELETE') NOT NULL,
	`triggerDateTimeUTC` datetime(3) NOT NULL,
	CONSTRAINT `employee_id_card_log_log_Id` PRIMARY KEY(`log_Id`)
);

CREATE TABLE `employee_id_card` (
	`id` char(36) NOT NULL,
	`employeeId` char(36) NOT NULL,
	`idType` varchar(30) NOT NULL,
	`idNumber` varchar(100) NOT NULL,
	`issueDate` date,
	`expiryDate` date,
	`issuingCountry` varchar(100),
	`frontImageFileName` varchar(255),
	`frontImageStorageName` varchar(100),
	`frontImageContentType` varchar(100),
	`frontImageSize` int,
	`backImageFileName` varchar(255),
	`backImageStorageName` varchar(100),
	`backImageContentType` varchar(100),
	`backImageSize` int,
	`createdAtUTC` datetime(3) NOT NULL,
	`createdBy` char(36) NOT NULL,
	`updatedAtUTC` datetime(3) NOT NULL,
	`updatedBy` char(36) NOT NULL,
	CONSTRAINT `employee_id_card_id` PRIMARY KEY(`id`),
	CONSTRAINT `employee_id_card_frontImageStorageName_unique` UNIQUE(`frontImageStorageName`),
	CONSTRAINT `employee_id_card_backImageStorageName_unique` UNIQUE(`backImageStorageName`)
);

CREATE TABLE `employee_log` (
	`log_Id` bigint AUTO_INCREMENT NOT NULL,
	`id` char(36) NOT NULL,
	`employeeCode` varchar(50) NOT NULL,
	`userId` char(36),
	`name` varchar(255) NOT NULL,
	`dateOfBirth` date,
	`gender` varchar(30),
	`phone` varchar(50),
	`email` varchar(255),
	`address` text,
	`currentAddress` text,
	`permanentAddress` text,
	`highestEducationLevel` varchar(40),
	`nationality` varchar(100),
	`religion` varchar(50),
	`emergencyContactName` varchar(255),
	`emergencyContactPhone` varchar(50),
	`department` varchar(100),
	`position` varchar(100),
	`salary` decimal(12,2),
	`overtimeRate` decimal(12,2),
	`employmentType` varchar(20),
	`contractType` varchar(20),
	`joinedDate` date,
	`isActive` boolean NOT NULL,
	`createdAtUTC` datetime(3) NOT NULL,
	`createdBy` char(36) NOT NULL,
	`updatedAtUTC` datetime(3) NOT NULL,
	`updatedBy` char(36) NOT NULL,
	`trigger` enum('INSERT','UPDATE','DELETE') NOT NULL,
	`triggerDateTimeUTC` datetime(3) NOT NULL,
	CONSTRAINT `employee_log_log_Id` PRIMARY KEY(`log_Id`)
);

CREATE TABLE `employee` (
	`id` char(36) NOT NULL,
	`employeeCode` varchar(50) NOT NULL,
	`userId` char(36),
	`name` varchar(255) NOT NULL,
	`dateOfBirth` date,
	`gender` varchar(30),
	`phone` varchar(50),
	`email` varchar(255),
	`address` text,
	`currentAddress` text,
	`permanentAddress` text,
	`highestEducationLevel` varchar(40),
	`nationality` varchar(100),
	`religion` varchar(50),
	`emergencyContactName` varchar(255),
	`emergencyContactPhone` varchar(50),
	`department` varchar(100),
	`position` varchar(100),
	`salary` decimal(12,2),
	`overtimeRate` decimal(12,2),
	`employmentType` varchar(20),
	`contractType` varchar(20),
	`joinedDate` date,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAtUTC` datetime(3) NOT NULL,
	`createdBy` char(36) NOT NULL,
	`updatedAtUTC` datetime(3) NOT NULL,
	`updatedBy` char(36) NOT NULL,
	CONSTRAINT `employee_id` PRIMARY KEY(`id`),
	CONSTRAINT `employee_employeeCode_unique` UNIQUE(`employeeCode`),
	CONSTRAINT `employee_userId_unique` UNIQUE(`userId`)
);

ALTER TABLE `caddy_assignments` ADD CONSTRAINT `caddy_assignments_caddy_id_caddies_id_fk` FOREIGN KEY (`caddy_id`) REFERENCES `caddies`(`id`) ON DELETE cascade ON UPDATE no action;
ALTER TABLE `employee_history_file` ADD CONSTRAINT `employee_history_file_historyId_employee_history_id_fk` FOREIGN KEY (`historyId`) REFERENCES `employee_history`(`id`) ON DELETE cascade ON UPDATE no action;
ALTER TABLE `employee_history` ADD CONSTRAINT `employee_history_employeeId_employee_id_fk` FOREIGN KEY (`employeeId`) REFERENCES `employee`(`id`) ON DELETE cascade ON UPDATE no action;
ALTER TABLE `employee_id_card` ADD CONSTRAINT `employee_id_card_employeeId_employee_id_fk` FOREIGN KEY (`employeeId`) REFERENCES `employee`(`id`) ON DELETE cascade ON UPDATE no action;
ALTER TABLE `employee` ADD CONSTRAINT `employee_userId_user_id_fk` FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON DELETE set null ON UPDATE no action;

DELIMITER $$

DROP TRIGGER IF EXISTS `caddies_after_insert`$$
CREATE TRIGGER `caddies_after_insert` AFTER INSERT ON `caddies`
FOR EACH ROW
BEGIN
	INSERT INTO `caddies_log` (`id`, `caddy_no`, `caddy_name`, `location`, `is_active`, `createdAtUTC`, `createdBy`, `updatedAtUTC`, `updatedBy`, `trigger`, `triggerDateTimeUTC`)
	VALUES (NEW.`id`, NEW.`caddy_no`, NEW.`caddy_name`, NEW.`location`, NEW.`is_active`, NEW.`createdAtUTC`, NEW.`createdBy`, NEW.`updatedAtUTC`, NEW.`updatedBy`, 'INSERT', NOW(3));
END$$

DROP TRIGGER IF EXISTS `caddies_after_update`$$
CREATE TRIGGER `caddies_after_update` AFTER UPDATE ON `caddies`
FOR EACH ROW
BEGIN
	INSERT INTO `caddies_log` (`id`, `caddy_no`, `caddy_name`, `location`, `is_active`, `createdAtUTC`, `createdBy`, `updatedAtUTC`, `updatedBy`, `trigger`, `triggerDateTimeUTC`)
	VALUES (NEW.`id`, NEW.`caddy_no`, NEW.`caddy_name`, NEW.`location`, NEW.`is_active`, NEW.`createdAtUTC`, NEW.`createdBy`, NEW.`updatedAtUTC`, NEW.`updatedBy`, 'UPDATE', NOW(3));
END$$

DROP TRIGGER IF EXISTS `caddies_after_delete`$$
CREATE TRIGGER `caddies_after_delete` AFTER DELETE ON `caddies`
FOR EACH ROW
BEGIN
	INSERT INTO `caddies_log` (`id`, `caddy_no`, `caddy_name`, `location`, `is_active`, `createdAtUTC`, `createdBy`, `updatedAtUTC`, `updatedBy`, `trigger`, `triggerDateTimeUTC`)
	VALUES (OLD.`id`, OLD.`caddy_no`, OLD.`caddy_name`, OLD.`location`, OLD.`is_active`, OLD.`createdAtUTC`, OLD.`createdBy`, OLD.`updatedAtUTC`, OLD.`updatedBy`, 'DELETE', NOW(3));
END$$

DROP TRIGGER IF EXISTS `caddy_assignments_after_insert`$$
CREATE TRIGGER `caddy_assignments_after_insert` AFTER INSERT ON `caddy_assignments`
FOR EACH ROW
BEGIN
	INSERT INTO `caddy_assignments_log` (`id`, `caddy_id`, `assignment_date`, `korea_caddy_morning`, `korea_caddy_morning_price`, `korea_caddy_evening`, `korea_caddy_evening_price`, `thai_caddy`, `thai_caddy_price`, `forecaddy`, `forecaddy_price`, `m130`, `m130_body_price`, `m130_foot_price`, `m300`, `m300_body_price`, `m300_foot_price`, `m600`, `m600_body_price`, `m600_foot_price`, `m730`, `m730_body_price`, `m730_foot_price`, `total_caddy`, `total_massage`, `total`, `remark`, `location`, `createdAtUTC`, `createdBy`, `updatedAtUTC`, `updatedBy`, `trigger`, `triggerDateTimeUTC`)
	VALUES (NEW.`id`, NEW.`caddy_id`, NEW.`assignment_date`, NEW.`korea_caddy_morning`, NEW.`korea_caddy_morning_price`, NEW.`korea_caddy_evening`, NEW.`korea_caddy_evening_price`, NEW.`thai_caddy`, NEW.`thai_caddy_price`, NEW.`forecaddy`, NEW.`forecaddy_price`, NEW.`m130`, NEW.`m130_body_price`, NEW.`m130_foot_price`, NEW.`m300`, NEW.`m300_body_price`, NEW.`m300_foot_price`, NEW.`m600`, NEW.`m600_body_price`, NEW.`m600_foot_price`, NEW.`m730`, NEW.`m730_body_price`, NEW.`m730_foot_price`, NEW.`total_caddy`, NEW.`total_massage`, NEW.`total`, NEW.`remark`, NEW.`location`, NEW.`createdAtUTC`, NEW.`createdBy`, NEW.`updatedAtUTC`, NEW.`updatedBy`, 'INSERT', NOW(3));
END$$

DROP TRIGGER IF EXISTS `caddy_assignments_after_update`$$
CREATE TRIGGER `caddy_assignments_after_update` AFTER UPDATE ON `caddy_assignments`
FOR EACH ROW
BEGIN
	INSERT INTO `caddy_assignments_log` (`id`, `caddy_id`, `assignment_date`, `korea_caddy_morning`, `korea_caddy_morning_price`, `korea_caddy_evening`, `korea_caddy_evening_price`, `thai_caddy`, `thai_caddy_price`, `forecaddy`, `forecaddy_price`, `m130`, `m130_body_price`, `m130_foot_price`, `m300`, `m300_body_price`, `m300_foot_price`, `m600`, `m600_body_price`, `m600_foot_price`, `m730`, `m730_body_price`, `m730_foot_price`, `total_caddy`, `total_massage`, `total`, `remark`, `location`, `createdAtUTC`, `createdBy`, `updatedAtUTC`, `updatedBy`, `trigger`, `triggerDateTimeUTC`)
	VALUES (NEW.`id`, NEW.`caddy_id`, NEW.`assignment_date`, NEW.`korea_caddy_morning`, NEW.`korea_caddy_morning_price`, NEW.`korea_caddy_evening`, NEW.`korea_caddy_evening_price`, NEW.`thai_caddy`, NEW.`thai_caddy_price`, NEW.`forecaddy`, NEW.`forecaddy_price`, NEW.`m130`, NEW.`m130_body_price`, NEW.`m130_foot_price`, NEW.`m300`, NEW.`m300_body_price`, NEW.`m300_foot_price`, NEW.`m600`, NEW.`m600_body_price`, NEW.`m600_foot_price`, NEW.`m730`, NEW.`m730_body_price`, NEW.`m730_foot_price`, NEW.`total_caddy`, NEW.`total_massage`, NEW.`total`, NEW.`remark`, NEW.`location`, NEW.`createdAtUTC`, NEW.`createdBy`, NEW.`updatedAtUTC`, NEW.`updatedBy`, 'UPDATE', NOW(3));
END$$

DROP TRIGGER IF EXISTS `caddy_assignments_after_delete`$$
CREATE TRIGGER `caddy_assignments_after_delete` AFTER DELETE ON `caddy_assignments`
FOR EACH ROW
BEGIN
	INSERT INTO `caddy_assignments_log` (`id`, `caddy_id`, `assignment_date`, `korea_caddy_morning`, `korea_caddy_morning_price`, `korea_caddy_evening`, `korea_caddy_evening_price`, `thai_caddy`, `thai_caddy_price`, `forecaddy`, `forecaddy_price`, `m130`, `m130_body_price`, `m130_foot_price`, `m300`, `m300_body_price`, `m300_foot_price`, `m600`, `m600_body_price`, `m600_foot_price`, `m730`, `m730_body_price`, `m730_foot_price`, `total_caddy`, `total_massage`, `total`, `remark`, `location`, `createdAtUTC`, `createdBy`, `updatedAtUTC`, `updatedBy`, `trigger`, `triggerDateTimeUTC`)
	VALUES (OLD.`id`, OLD.`caddy_id`, OLD.`assignment_date`, OLD.`korea_caddy_morning`, OLD.`korea_caddy_morning_price`, OLD.`korea_caddy_evening`, OLD.`korea_caddy_evening_price`, OLD.`thai_caddy`, OLD.`thai_caddy_price`, OLD.`forecaddy`, OLD.`forecaddy_price`, OLD.`m130`, OLD.`m130_body_price`, OLD.`m130_foot_price`, OLD.`m300`, OLD.`m300_body_price`, OLD.`m300_foot_price`, OLD.`m600`, OLD.`m600_body_price`, OLD.`m600_foot_price`, OLD.`m730`, OLD.`m730_body_price`, OLD.`m730_foot_price`, OLD.`total_caddy`, OLD.`total_massage`, OLD.`total`, OLD.`remark`, OLD.`location`, OLD.`createdAtUTC`, OLD.`createdBy`, OLD.`updatedAtUTC`, OLD.`updatedBy`, 'DELETE', NOW(3));
END$$

DROP TRIGGER IF EXISTS `employee_after_insert`$$
CREATE TRIGGER `employee_after_insert` AFTER INSERT ON `employee`
FOR EACH ROW
BEGIN
	INSERT INTO `employee_log` (`id`, `employeeCode`, `userId`, `name`, `dateOfBirth`, `gender`, `phone`, `email`, `address`, `currentAddress`, `permanentAddress`, `highestEducationLevel`, `nationality`, `religion`, `emergencyContactName`, `emergencyContactPhone`, `department`, `position`, `salary`, `overtimeRate`, `employmentType`, `contractType`, `joinedDate`, `isActive`, `createdAtUTC`, `createdBy`, `updatedAtUTC`, `updatedBy`, `trigger`, `triggerDateTimeUTC`)
	VALUES (NEW.`id`, NEW.`employeeCode`, NEW.`userId`, NEW.`name`, NEW.`dateOfBirth`, NEW.`gender`, NEW.`phone`, NEW.`email`, NEW.`address`, NEW.`currentAddress`, NEW.`permanentAddress`, NEW.`highestEducationLevel`, NEW.`nationality`, NEW.`religion`, NEW.`emergencyContactName`, NEW.`emergencyContactPhone`, NEW.`department`, NEW.`position`, NEW.`salary`, NEW.`overtimeRate`, NEW.`employmentType`, NEW.`contractType`, NEW.`joinedDate`, NEW.`isActive`, NEW.`createdAtUTC`, NEW.`createdBy`, NEW.`updatedAtUTC`, NEW.`updatedBy`, 'INSERT', NOW(3));
END$$

DROP TRIGGER IF EXISTS `employee_after_update`$$
CREATE TRIGGER `employee_after_update` AFTER UPDATE ON `employee`
FOR EACH ROW
BEGIN
	INSERT INTO `employee_log` (`id`, `employeeCode`, `userId`, `name`, `dateOfBirth`, `gender`, `phone`, `email`, `address`, `currentAddress`, `permanentAddress`, `highestEducationLevel`, `nationality`, `religion`, `emergencyContactName`, `emergencyContactPhone`, `department`, `position`, `salary`, `overtimeRate`, `employmentType`, `contractType`, `joinedDate`, `isActive`, `createdAtUTC`, `createdBy`, `updatedAtUTC`, `updatedBy`, `trigger`, `triggerDateTimeUTC`)
	VALUES (NEW.`id`, NEW.`employeeCode`, NEW.`userId`, NEW.`name`, NEW.`dateOfBirth`, NEW.`gender`, NEW.`phone`, NEW.`email`, NEW.`address`, NEW.`currentAddress`, NEW.`permanentAddress`, NEW.`highestEducationLevel`, NEW.`nationality`, NEW.`religion`, NEW.`emergencyContactName`, NEW.`emergencyContactPhone`, NEW.`department`, NEW.`position`, NEW.`salary`, NEW.`overtimeRate`, NEW.`employmentType`, NEW.`contractType`, NEW.`joinedDate`, NEW.`isActive`, NEW.`createdAtUTC`, NEW.`createdBy`, NEW.`updatedAtUTC`, NEW.`updatedBy`, 'UPDATE', NOW(3));
END$$

DROP TRIGGER IF EXISTS `employee_after_delete`$$
CREATE TRIGGER `employee_after_delete` AFTER DELETE ON `employee`
FOR EACH ROW
BEGIN
	INSERT INTO `employee_log` (`id`, `employeeCode`, `userId`, `name`, `dateOfBirth`, `gender`, `phone`, `email`, `address`, `currentAddress`, `permanentAddress`, `highestEducationLevel`, `nationality`, `religion`, `emergencyContactName`, `emergencyContactPhone`, `department`, `position`, `salary`, `overtimeRate`, `employmentType`, `contractType`, `joinedDate`, `isActive`, `createdAtUTC`, `createdBy`, `updatedAtUTC`, `updatedBy`, `trigger`, `triggerDateTimeUTC`)
	VALUES (OLD.`id`, OLD.`employeeCode`, OLD.`userId`, OLD.`name`, OLD.`dateOfBirth`, OLD.`gender`, OLD.`phone`, OLD.`email`, OLD.`address`, OLD.`currentAddress`, OLD.`permanentAddress`, OLD.`highestEducationLevel`, OLD.`nationality`, OLD.`religion`, OLD.`emergencyContactName`, OLD.`emergencyContactPhone`, OLD.`department`, OLD.`position`, OLD.`salary`, OLD.`overtimeRate`, OLD.`employmentType`, OLD.`contractType`, OLD.`joinedDate`, OLD.`isActive`, OLD.`createdAtUTC`, OLD.`createdBy`, OLD.`updatedAtUTC`, OLD.`updatedBy`, 'DELETE', NOW(3));
END$$

DROP TRIGGER IF EXISTS `employee_history_after_insert`$$
CREATE TRIGGER `employee_history_after_insert` AFTER INSERT ON `employee_history`
FOR EACH ROW
BEGIN
	INSERT INTO `employee_history_log` (`id`, `employeeId`, `historyType`, `institution`, `schoolType`, `title`, `award`, `fieldOfStudy`, `department`, `lastDrawnSalary`, `employmentType`, `contractType`, `startDate`, `endDate`, `description`, `createdAtUTC`, `createdBy`, `updatedAtUTC`, `updatedBy`, `trigger`, `triggerDateTimeUTC`)
	VALUES (NEW.`id`, NEW.`employeeId`, NEW.`historyType`, NEW.`institution`, NEW.`schoolType`, NEW.`title`, NEW.`award`, NEW.`fieldOfStudy`, NEW.`department`, NEW.`lastDrawnSalary`, NEW.`employmentType`, NEW.`contractType`, NEW.`startDate`, NEW.`endDate`, NEW.`description`, NEW.`createdAtUTC`, NEW.`createdBy`, NEW.`updatedAtUTC`, NEW.`updatedBy`, 'INSERT', NOW(3));
END$$

DROP TRIGGER IF EXISTS `employee_history_after_update`$$
CREATE TRIGGER `employee_history_after_update` AFTER UPDATE ON `employee_history`
FOR EACH ROW
BEGIN
	INSERT INTO `employee_history_log` (`id`, `employeeId`, `historyType`, `institution`, `schoolType`, `title`, `award`, `fieldOfStudy`, `department`, `lastDrawnSalary`, `employmentType`, `contractType`, `startDate`, `endDate`, `description`, `createdAtUTC`, `createdBy`, `updatedAtUTC`, `updatedBy`, `trigger`, `triggerDateTimeUTC`)
	VALUES (NEW.`id`, NEW.`employeeId`, NEW.`historyType`, NEW.`institution`, NEW.`schoolType`, NEW.`title`, NEW.`award`, NEW.`fieldOfStudy`, NEW.`department`, NEW.`lastDrawnSalary`, NEW.`employmentType`, NEW.`contractType`, NEW.`startDate`, NEW.`endDate`, NEW.`description`, NEW.`createdAtUTC`, NEW.`createdBy`, NEW.`updatedAtUTC`, NEW.`updatedBy`, 'UPDATE', NOW(3));
END$$

DROP TRIGGER IF EXISTS `employee_history_after_delete`$$
CREATE TRIGGER `employee_history_after_delete` AFTER DELETE ON `employee_history`
FOR EACH ROW
BEGIN
	INSERT INTO `employee_history_log` (`id`, `employeeId`, `historyType`, `institution`, `schoolType`, `title`, `award`, `fieldOfStudy`, `department`, `lastDrawnSalary`, `employmentType`, `contractType`, `startDate`, `endDate`, `description`, `createdAtUTC`, `createdBy`, `updatedAtUTC`, `updatedBy`, `trigger`, `triggerDateTimeUTC`)
	VALUES (OLD.`id`, OLD.`employeeId`, OLD.`historyType`, OLD.`institution`, OLD.`schoolType`, OLD.`title`, OLD.`award`, OLD.`fieldOfStudy`, OLD.`department`, OLD.`lastDrawnSalary`, OLD.`employmentType`, OLD.`contractType`, OLD.`startDate`, OLD.`endDate`, OLD.`description`, OLD.`createdAtUTC`, OLD.`createdBy`, OLD.`updatedAtUTC`, OLD.`updatedBy`, 'DELETE', NOW(3));
END$$

DROP TRIGGER IF EXISTS `employee_history_file_after_insert`$$
CREATE TRIGGER `employee_history_file_after_insert` AFTER INSERT ON `employee_history_file`
FOR EACH ROW
BEGIN
	INSERT INTO `employee_history_file_log` (`id`, `historyId`, `fileName`, `storageName`, `contentType`, `fileSize`, `createdAtUTC`, `createdBy`, `trigger`, `triggerDateTimeUTC`)
	VALUES (NEW.`id`, NEW.`historyId`, NEW.`fileName`, NEW.`storageName`, NEW.`contentType`, NEW.`fileSize`, NEW.`createdAtUTC`, NEW.`createdBy`, 'INSERT', NOW(3));
END$$

DROP TRIGGER IF EXISTS `employee_history_file_after_update`$$
CREATE TRIGGER `employee_history_file_after_update` AFTER UPDATE ON `employee_history_file`
FOR EACH ROW
BEGIN
	INSERT INTO `employee_history_file_log` (`id`, `historyId`, `fileName`, `storageName`, `contentType`, `fileSize`, `createdAtUTC`, `createdBy`, `trigger`, `triggerDateTimeUTC`)
	VALUES (NEW.`id`, NEW.`historyId`, NEW.`fileName`, NEW.`storageName`, NEW.`contentType`, NEW.`fileSize`, NEW.`createdAtUTC`, NEW.`createdBy`, 'UPDATE', NOW(3));
END$$

DROP TRIGGER IF EXISTS `employee_history_file_after_delete`$$
CREATE TRIGGER `employee_history_file_after_delete` AFTER DELETE ON `employee_history_file`
FOR EACH ROW
BEGIN
	INSERT INTO `employee_history_file_log` (`id`, `historyId`, `fileName`, `storageName`, `contentType`, `fileSize`, `createdAtUTC`, `createdBy`, `trigger`, `triggerDateTimeUTC`)
	VALUES (OLD.`id`, OLD.`historyId`, OLD.`fileName`, OLD.`storageName`, OLD.`contentType`, OLD.`fileSize`, OLD.`createdAtUTC`, OLD.`createdBy`, 'DELETE', NOW(3));
END$$

DROP TRIGGER IF EXISTS `employee_id_card_after_insert`$$
CREATE TRIGGER `employee_id_card_after_insert` AFTER INSERT ON `employee_id_card`
FOR EACH ROW
BEGIN
	INSERT INTO `employee_id_card_log` (`id`, `employeeId`, `idType`, `idNumber`, `issueDate`, `expiryDate`, `issuingCountry`, `frontImageFileName`, `frontImageStorageName`, `frontImageContentType`, `frontImageSize`, `backImageFileName`, `backImageStorageName`, `backImageContentType`, `backImageSize`, `createdAtUTC`, `createdBy`, `updatedAtUTC`, `updatedBy`, `trigger`, `triggerDateTimeUTC`)
	VALUES (NEW.`id`, NEW.`employeeId`, NEW.`idType`, NEW.`idNumber`, NEW.`issueDate`, NEW.`expiryDate`, NEW.`issuingCountry`, NEW.`frontImageFileName`, NEW.`frontImageStorageName`, NEW.`frontImageContentType`, NEW.`frontImageSize`, NEW.`backImageFileName`, NEW.`backImageStorageName`, NEW.`backImageContentType`, NEW.`backImageSize`, NEW.`createdAtUTC`, NEW.`createdBy`, NEW.`updatedAtUTC`, NEW.`updatedBy`, 'INSERT', NOW(3));
END$$

DROP TRIGGER IF EXISTS `employee_id_card_after_update`$$
CREATE TRIGGER `employee_id_card_after_update` AFTER UPDATE ON `employee_id_card`
FOR EACH ROW
BEGIN
	INSERT INTO `employee_id_card_log` (`id`, `employeeId`, `idType`, `idNumber`, `issueDate`, `expiryDate`, `issuingCountry`, `frontImageFileName`, `frontImageStorageName`, `frontImageContentType`, `frontImageSize`, `backImageFileName`, `backImageStorageName`, `backImageContentType`, `backImageSize`, `createdAtUTC`, `createdBy`, `updatedAtUTC`, `updatedBy`, `trigger`, `triggerDateTimeUTC`)
	VALUES (NEW.`id`, NEW.`employeeId`, NEW.`idType`, NEW.`idNumber`, NEW.`issueDate`, NEW.`expiryDate`, NEW.`issuingCountry`, NEW.`frontImageFileName`, NEW.`frontImageStorageName`, NEW.`frontImageContentType`, NEW.`frontImageSize`, NEW.`backImageFileName`, NEW.`backImageStorageName`, NEW.`backImageContentType`, NEW.`backImageSize`, NEW.`createdAtUTC`, NEW.`createdBy`, NEW.`updatedAtUTC`, NEW.`updatedBy`, 'UPDATE', NOW(3));
END$$

DROP TRIGGER IF EXISTS `employee_id_card_after_delete`$$
CREATE TRIGGER `employee_id_card_after_delete` AFTER DELETE ON `employee_id_card`
FOR EACH ROW
BEGIN
	INSERT INTO `employee_id_card_log` (`id`, `employeeId`, `idType`, `idNumber`, `issueDate`, `expiryDate`, `issuingCountry`, `frontImageFileName`, `frontImageStorageName`, `frontImageContentType`, `frontImageSize`, `backImageFileName`, `backImageStorageName`, `backImageContentType`, `backImageSize`, `createdAtUTC`, `createdBy`, `updatedAtUTC`, `updatedBy`, `trigger`, `triggerDateTimeUTC`)
	VALUES (OLD.`id`, OLD.`employeeId`, OLD.`idType`, OLD.`idNumber`, OLD.`issueDate`, OLD.`expiryDate`, OLD.`issuingCountry`, OLD.`frontImageFileName`, OLD.`frontImageStorageName`, OLD.`frontImageContentType`, OLD.`frontImageSize`, OLD.`backImageFileName`, OLD.`backImageStorageName`, OLD.`backImageContentType`, OLD.`backImageSize`, OLD.`createdAtUTC`, OLD.`createdBy`, OLD.`updatedAtUTC`, OLD.`updatedBy`, 'DELETE', NOW(3));
END$$

DELIMITER ;