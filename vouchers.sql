/*
 Navicat Premium Dump SQL

 Source Server         : 127.0.0.1_3307
 Source Server Type    : MySQL
 Source Server Version : 80046 (8.0.46)
 Source Host           : 127.0.0.1:3307
 Source Schema         : laptop_market

 Target Server Type    : MySQL
 Target Server Version : 80046 (8.0.46)
 File Encoding         : 65001

 Date: 29/06/2026 01:22:43
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for vouchers
-- ----------------------------
DROP TABLE IF EXISTS `vouchers`;
CREATE TABLE `vouchers`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `code` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `description` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `voucher_type` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `discount_type` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `discount_value` decimal(38, 2) NOT NULL,
  `max_discount_amount` decimal(38, 2) NULL DEFAULT NULL,
  `min_order_amount` decimal(38, 2) NULL DEFAULT NULL,
  `start_date` datetime(6) NULL DEFAULT NULL,
  `end_date` datetime(6) NULL DEFAULT NULL,
  `usage_limit` int NULL DEFAULT NULL,
  `used_count` int NULL DEFAULT NULL,
  `active` tinyint(1) NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `code`(`code` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 10 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of vouchers
-- ----------------------------
INSERT INTO `vouchers` VALUES (1, 'FREESHIP', 'Miễn phí vận chuyển 100%', 'SHIPPING', 'PERCENTAGE', 100.00, 100000.00, 0.00, '2026-06-27 10:40:11.000000', '2026-12-25 10:40:11.000000', 1000, 1, 1);
INSERT INTO `vouchers` VALUES (2, 'SHIP20K', 'Giảm 20.000đ phí vận chuyển', 'SHIPPING', 'FIXED', 20000.00, 20000.00, 0.00, '2026-06-27 10:40:11.000000', '2026-12-25 10:40:11.000000', 1000, 0, 1);
INSERT INTO `vouchers` VALUES (3, 'FREESHIP50', 'Giảm 50% phí vận chuyển, tối đa 15.000đ', 'SHIPPING', 'PERCENTAGE', 50.00, 15000.00, 0.00, '2026-06-27 10:40:11.000000', '2026-12-25 10:40:11.000000', 1000, 0, 1);

SET FOREIGN_KEY_CHECKS = 1;
