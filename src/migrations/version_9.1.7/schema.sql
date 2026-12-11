INSERT INTO `version` (`id`, `version`, `createdAtUTC`, `createdBy`, `updatedAtUTC`, `updatedBy`)
VALUES (uuid(), '9.1.7', NOW(), '00000000-0000-0000-0000-000000000000', NOW(), '00000000-0000-0000-0000-000000000000');

ALTER TABLE `task` ADD `location` varchar(50) NULL;
ALTER TABLE `task_log` ADD `location` varchar(50) NULL;

DELIMITER $$

DROP TRIGGER IF EXISTS `task_after_insert`$$
CREATE TRIGGER `task_after_insert` AFTER INSERT ON `task`
FOR EACH ROW
BEGIN
  INSERT INTO `task_log` (`id`,`reservationId`,`customerId`,`location`,`description`,`department`,`status`,`remark`,`targetCompletionDateTime`,`createdAtUTC`,`createdBy`,`updatedAtUTC`,`updatedBy`,`trigger`)
  VALUES (NEW.`id`,NEW.`reservationId`,NEW.`customerId`,NEW.`location`,NEW.`description`,NEW.`department`,NEW.`status`,NEW.`remark`,NEW.`targetCompletionDateTime`,NEW.`createdAtUTC`,NEW.`createdBy`,NEW.`updatedAtUTC`,NEW.`updatedBy`,'INSERT');
END$$

DROP TRIGGER IF EXISTS `task_after_update`$$
CREATE TRIGGER `task_after_update` AFTER UPDATE ON `task`
FOR EACH ROW
BEGIN
  INSERT INTO `task_log` (`id`,`reservationId`,`customerId`,`location`,`description`,`department`,`status`,`remark`,`targetCompletionDateTime`,`createdAtUTC`,`createdBy`,`updatedAtUTC`,`updatedBy`,`trigger`)
  VALUES (NEW.`id`,NEW.`reservationId`,NEW.`customerId`,NEW.`location`,NEW.`description`,NEW.`department`,NEW.`status`,NEW.`remark`,NEW.`targetCompletionDateTime`,NEW.`createdAtUTC`,NEW.`createdBy`,NEW.`updatedAtUTC`,NEW.`updatedBy`,'UPDATE');
END$$

DROP TRIGGER IF EXISTS `task_after_delete`$$
CREATE TRIGGER `task_after_delete` AFTER DELETE ON `task`
FOR EACH ROW
BEGIN
  INSERT INTO `task_log` (`id`,`reservationId`,`customerId`,`location`,`description`,`department`,`status`,`remark`,`targetCompletionDateTime`,`createdAtUTC`,`createdBy`,`updatedAtUTC`,`updatedBy`,`trigger`)
  VALUES (OLD.`id`,OLD.`reservationId`,OLD.`customerId`,OLD.`location`,OLD.`description`,OLD.`department`,OLD.`status`,OLD.`remark`,OLD.`targetCompletionDateTime`,OLD.`createdAtUTC`,OLD.`createdBy`,OLD.`updatedAtUTC`,OLD.`updatedBy`,'DELETE');
END$$

DELIMITER ;
