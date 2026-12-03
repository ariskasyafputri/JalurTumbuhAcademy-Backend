-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 03, 2026 at 10:17 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `jalurtumbuhacademy_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `programs`
--

CREATE TABLE `programs` (
  `id` int(11) NOT NULL,
  `type` enum('corporate','bootcamp') NOT NULL,
  `category` varchar(80) DEFAULT NULL,
  `name` varchar(160) NOT NULL,
  `description` text DEFAULT NULL,
  `duration_hours` int(11) NOT NULL,
  `price_per_hour` int(11) DEFAULT NULL,
  `final_project_hours` int(11) DEFAULT NULL,
  `price_offline` int(11) DEFAULT NULL,
  `price_online` int(11) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `programs`
--

INSERT INTO `programs` (`id`, `type`, `category`, `name`, `description`, `duration_hours`, `price_per_hour`, `final_project_hours`, `price_offline`, `price_online`, `is_active`, `sort_order`, `created_at`, `updated_at`) VALUES
(1, 'corporate', 'Networking', 'Linux Complete', NULL, 32, 1200000, NULL, NULL, NULL, 1, 1, '2026-12-02 05:14:34', '2026-12-02 05:14:34'),
(2, 'corporate', 'Networking', 'Linux Security', NULL, 20, 1300000, NULL, NULL, NULL, 1, 2, '2026-12-02 05:14:34', '2026-12-02 05:14:34'),
(3, 'corporate', 'Networking', 'Mikrotik', NULL, 28, 1200000, NULL, NULL, NULL, 1, 3, '2026-12-02 05:14:34', '2026-12-02 05:14:34'),
(4, 'corporate', 'Programming', 'Web Complete', NULL, 40, 1200000, NULL, NULL, NULL, 1, 4, '2026-12-02 05:14:34', '2026-12-02 05:14:34'),
(5, 'corporate', 'Programming', 'PHP Framework', NULL, 28, 1300000, NULL, NULL, NULL, 1, 5, '2026-12-02 05:14:34', '2026-12-02 05:14:34'),
(6, 'corporate', 'Programming', 'Java Fundamental', NULL, 28, 1400000, NULL, NULL, NULL, 1, 6, '2026-12-02 05:14:34', '2026-12-02 05:14:34'),
(7, 'corporate', 'Programming', 'Java Web', NULL, 28, 1500000, NULL, NULL, NULL, 1, 7, '2026-12-02 05:14:34', '2026-12-02 05:14:34'),
(8, 'corporate', 'Database', 'MySQL', NULL, 20, 1200000, NULL, NULL, NULL, 1, 8, '2026-12-02 05:14:34', '2026-12-02 05:14:34'),
(9, 'corporate', 'Database', 'PostgreSQL', NULL, 20, 1200000, NULL, NULL, NULL, 1, 9, '2026-12-02 05:14:34', '2026-12-02 05:14:34'),
(10, 'corporate', 'Database', 'No SQL', NULL, 20, 1300000, NULL, NULL, NULL, 1, 10, '2026-12-02 05:14:34', '2026-12-02 05:14:34'),
(11, 'corporate', 'Office Application', 'Ms Office Complete', NULL, 24, 1200000, NULL, NULL, NULL, 1, 11, '2026-12-02 05:14:34', '2026-12-02 05:14:34'),
(12, 'corporate', 'Office Application', 'Ms Office Advance', NULL, 20, 1300000, NULL, NULL, NULL, 1, 12, '2026-12-02 05:14:34', '2026-12-02 05:14:34'),
(13, 'corporate', 'Office Application', 'Ms Excel Dashboard', NULL, 16, 1300000, NULL, NULL, NULL, 1, 13, '2026-12-02 05:14:34', '2026-12-02 05:14:34'),
(14, 'corporate', 'Office Application', 'Analisis Data dengan Ms Excel', NULL, 20, 1400000, NULL, NULL, NULL, 1, 14, '2026-12-02 05:14:34', '2026-12-02 05:14:34'),
(15, 'corporate', 'Grafis dan Multimedia', 'Photoshop', NULL, 24, 1200000, NULL, NULL, NULL, 1, 15, '2026-12-02 05:14:34', '2026-12-02 05:14:34'),
(16, 'corporate', 'Grafis dan Multimedia', 'Canva', NULL, 20, 1200000, NULL, NULL, NULL, 1, 16, '2026-12-02 05:14:34', '2026-12-02 05:14:34'),
(17, 'corporate', 'Grafis dan Multimedia', 'Video Editing with CapCut', NULL, 24, 1200000, NULL, NULL, NULL, 1, 17, '2026-12-02 05:14:34', '2026-12-02 05:14:34'),
(18, 'bootcamp', NULL, 'Digital Marketing', NULL, 160, NULL, 80, 15000000, 7000000, 1, 1, '2026-12-02 05:14:35', '2026-12-02 05:14:35'),
(19, 'bootcamp', NULL, 'AI for Business', NULL, 160, NULL, 80, 17000000, 8000000, 1, 2, '2026-12-02 05:14:35', '2026-12-02 08:47:49'),
(20, 'bootcamp', NULL, 'Codeless Data Science', NULL, 160, NULL, 80, 15000000, 7000000, 1, 3, '2026-12-02 05:14:35', '2026-12-02 08:48:29'),
(21, 'bootcamp', NULL, 'Cyber Security', NULL, 160, NULL, 80, 18000000, 8000000, 1, 4, '2026-12-02 05:14:35', '2026-12-02 08:49:09'),
(22, 'bootcamp', NULL, 'FullStack Web Development', NULL, 160, NULL, 80, 15000000, 7000000, 1, 5, '2026-12-02 05:14:35', '2026-12-02 08:49:38');

-- --------------------------------------------------------

--
-- Table structure for table `registrations`
--

CREATE TABLE `registrations` (
  `id` int(11) NOT NULL,
  `program_id` int(11) DEFAULT NULL,
  `program_name` varchar(160) NOT NULL,
  `program_type` enum('corporate','bootcamp') NOT NULL,
  `full_name` varchar(120) NOT NULL,
  `email` varchar(160) NOT NULL,
  `phone` varchar(30) NOT NULL,
  `participant_count` int(11) NOT NULL DEFAULT 1,
  `mode` enum('offline','online') DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `estimated_total` int(11) DEFAULT NULL,
  `status` enum('new','contacted','confirmed','cancelled') NOT NULL DEFAULT 'new',
  `admin_notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(120) NOT NULL,
  `email` varchar(160) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('admin') NOT NULL DEFAULT 'admin',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password_hash`, `role`, `is_active`, `created_at`, `updated_at`) VALUES
(4, 'Admin Academy', 'adminacademy@jalurtumbuh.com', '$2b$10$v/nlUM8lDyXW/StnxnCIf..j49Ka09njnwAJJafafd8asPWyX1vd6', 'admin', 1, '2026-12-03 08:30:38', '2026-12-03 08:30:38');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `programs`
--
ALTER TABLE `programs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_programs_type_active` (`type`,`is_active`,`sort_order`);

--
-- Indexes for table `registrations`
--
ALTER TABLE `registrations`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_reg_status` (`status`),
  ADD KEY `idx_reg_program` (`program_id`),
  ADD KEY `idx_reg_email_program` (`email`,`program_id`),
  ADD KEY `idx_reg_created` (`created_at`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_users_email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `programs`
--
ALTER TABLE `programs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=23;

--
-- AUTO_INCREMENT for table `registrations`
--
ALTER TABLE `registrations`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `registrations`
--
ALTER TABLE `registrations`
  ADD CONSTRAINT `fk_reg_program` FOREIGN KEY (`program_id`) REFERENCES `programs` (`id`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
