INSERT INTO `version` (`id`, `version`, `createdAtUTC`, `createdBy`, `updatedAtUTC`, `updatedBy`)
VALUES (uuid(), '10.0.2', NOW(3), '00000000-0000-0000-0000-000000000000', NOW(3), '00000000-0000-0000-0000-000000000000');

ALTER TABLE `media` ADD `taskId` char(36);
ALTER TABLE `media` ADD CONSTRAINT `media_taskId_task_id_fk` FOREIGN KEY (`taskId`) REFERENCES `task`(`id`) ON DELETE cascade ON UPDATE no action;
ALTER TABLE `media_log` ADD `taskId` char(36) NULL;

DELIMITER $$

DROP TRIGGER IF EXISTS `media_after_insert`$$
CREATE TRIGGER `media_after_insert` AFTER INSERT ON `media`
FOR EACH ROW
BEGIN
	INSERT INTO `media_log` (`id`,`reservationId`,`mediaGroupId`,`customerId`,`taskId`,`url`,`createdAtUTC`,`createdBy`,`updatedAtUTC`,`updatedBy`,`trigger`)
	VALUES (NEW.`id`,NEW.`reservationId`,NEW.`mediaGroupId`,NEW.`customerId`,NEW.`taskId`,NEW.`url`,NEW.`createdAtUTC`,NEW.`createdBy`,NEW.`updatedAtUTC`,NEW.`updatedBy`,'INSERT');
END$$

DROP TRIGGER IF EXISTS `media_after_update`$$
CREATE TRIGGER `media_after_update` AFTER UPDATE ON `media`
FOR EACH ROW
BEGIN
	INSERT INTO `media_log` (`id`,`reservationId`,`mediaGroupId`,`customerId`,`taskId`,`url`,`createdAtUTC`,`createdBy`,`updatedAtUTC`,`updatedBy`,`trigger`)
	VALUES (NEW.`id`,NEW.`reservationId`,NEW.`mediaGroupId`,NEW.`customerId`,NEW.`taskId`,NEW.`url`,NEW.`createdAtUTC`,NEW.`createdBy`,NEW.`updatedAtUTC`,NEW.`updatedBy`,'UPDATE');
END$$

DROP TRIGGER IF EXISTS `media_after_delete`$$
CREATE TRIGGER `media_after_delete` AFTER DELETE ON `media`
FOR EACH ROW
BEGIN
	INSERT INTO `media_log` (`id`,`reservationId`,`mediaGroupId`,`customerId`,`taskId`,`url`,`createdAtUTC`,`createdBy`,`updatedAtUTC`,`updatedBy`,`trigger`)
	VALUES (OLD.`id`,OLD.`reservationId`,OLD.`mediaGroupId`,OLD.`customerId`,OLD.`taskId`,OLD.`url`,OLD.`createdAtUTC`,OLD.`createdBy`,OLD.`updatedAtUTC`,OLD.`updatedBy`,'DELETE');
END$$

DELIMITER ;