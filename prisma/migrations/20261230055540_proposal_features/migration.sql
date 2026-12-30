-- AlterTable
ALTER TABLE `activity` MODIFY `category` ENUM('SIGHTSEEING', 'CULTURAL', 'PHOTOGRAPHY', 'ADVENTURE', 'HIKING', 'TREKKING', 'CAMPING', 'CITY_TOUR', 'WATER_SPORTS', 'CUSTOMIZED') NOT NULL;

-- AlterTable
ALTER TABLE `enquiry` ADD COLUMN `kind` ENUM('ENQUIRY', 'BOOKING') NOT NULL DEFAULT 'ENQUIRY';

-- AlterTable
ALTER TABLE `galleryimage` ADD COLUMN `video` VARCHAR(500) NULL;

-- AlterTable
ALTER TABLE `package` ADD COLUMN `oldPrice` VARCHAR(120) NULL;

-- AlterTable
ALTER TABLE `transfer` MODIFY `type` ENUM('AIRPORT', 'PRIVATE_CAB', 'HOTEL', 'LUXURY', 'ONE_WAY', 'ROUND_TRIP', 'LOCAL') NOT NULL;

-- AlterTable
ALTER TABLE `websitesetting` ADD COLUMN `googleAnalyticsId` VARCHAR(40) NULL,
    ADD COLUMN `googleVerification` VARCHAR(120) NULL;

-- CreateTable
CREATE TABLE `Offer` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(160) NOT NULL,
    `badge` VARCHAR(40) NULL,
    `description` VARCHAR(600) NOT NULL,
    `packageId` INTEGER NULL,
    `image` VARCHAR(500) NULL,
    `imageAlt` VARCHAR(255) NULL,
    `validUntil` DATETIME(3) NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `status` ENUM('DRAFT', 'PUBLISHED') NOT NULL DEFAULT 'DRAFT',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Offer_status_sortOrder_idx`(`status`, `sortOrder`),
    INDEX `Offer_packageId_idx`(`packageId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `NewsletterSubscriber` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(190) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `NewsletterSubscriber_email_key`(`email`),
    INDEX `NewsletterSubscriber_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Offer` ADD CONSTRAINT `Offer_packageId_fkey` FOREIGN KEY (`packageId`) REFERENCES `Package`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
