-- AlterTable
ALTER TABLE `testimonial` ADD COLUMN `fromGoogle` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `rating` INTEGER NULL;

-- AlterTable
ALTER TABLE `websitesetting` ADD COLUMN `googleReviewsUrl` VARCHAR(500) NULL;
