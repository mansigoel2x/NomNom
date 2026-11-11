-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: nomnom
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `nomnom`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `nomnom` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `nomnom`;

--
-- Table structure for table `foods`
--

DROP TABLE IF EXISTS `foods`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `foods` (
  `food_id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `cuisine` varchar(100) DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `diet` varchar(50) DEFAULT NULL,
  `rating` decimal(2,1) DEFAULT NULL,
  `image` text,
  `restaurant_id` int NOT NULL,
  `available` tinyint(1) NOT NULL DEFAULT '1',
  `category` varchar(50) DEFAULT NULL,
  `spice_level` varchar(20) DEFAULT NULL,
  `meal_type` varchar(30) DEFAULT NULL,
  `is_healthy` tinyint(1) DEFAULT '0',
  `tags` json DEFAULT NULL,
  PRIMARY KEY (`food_id`),
  KEY `restaurant_id` (`restaurant_id`),
  CONSTRAINT `foods_ibfk_1` FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants` (`restaurant_id`)
) ENGINE=InnoDB AUTO_INCREMENT=37 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `foods`
--

LOCK TABLES `foods` WRITE;
/*!40000 ALTER TABLE `foods` DISABLE KEYS */;
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (1,'Paneer Tikka','Indian',180.00,'Vegetarian',4.5,NULL,1,1,'comfort food',NULL,NULL,0,'[\"comfort-food\", \"vegetarian\", \"indian\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (2,'Butter Chicken','Indian',250.00,'Non-Vegetarian',4.7,NULL,1,1,'comfort food',NULL,NULL,0,'[\"comfort-food\", \"non-vegetarian\", \"indian\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (3,'Margherita Pizza','Italian',220.00,'Vegetarian',4.6,NULL,2,1,'comfort food',NULL,NULL,0,'[\"comfort-food\", \"vegetarian\", \"italian\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (4,'White Sauce Pasta','Italian',190.00,'Vegetarian',4.4,NULL,2,1,'comfort food',NULL,NULL,0,'[\"comfort-food\", \"vegetarian\", \"italian\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (5,'Veg Manchurian','Chinese',160.00,'Vegetarian',4.2,NULL,3,1,'snacks',NULL,NULL,0,'[\"snack\", \"vegetarian\", \"chinese\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (6,'Chicken Noodles','Chinese',210.00,'Non-Vegetarian',4.6,NULL,3,1,'quick',NULL,NULL,0,'[\"quick-bite\", \"non-vegetarian\", \"chinese\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (7,'Classic Burger','Fast Food',120.00,'Vegetarian',4.1,NULL,4,1,'quick',NULL,NULL,0,'[\"quick-bite\", \"vegetarian\", \"fast-food\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (8,'Chicken Burger','Fast Food',180.00,'Non-Vegetarian',4.5,NULL,4,1,'quick',NULL,NULL,0,'[\"quick-bite\", \"non-vegetarian\", \"fast-food\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (9,'Chocolate Brownie','Dessert',149.00,'Vegetarian',4.8,NULL,2,1,'dessert',NULL,NULL,0,'[\"dessert\", \"vegetarian\", \"dessert\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (10,'Chocolate Lava Cake','Dessert',179.00,'Vegetarian',4.9,NULL,2,1,'dessert',NULL,NULL,0,'[\"dessert\", \"vegetarian\", \"dessert\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (11,'Vanilla Ice Cream','Dessert',99.00,'Vegetarian',4.5,NULL,4,1,'dessert',NULL,NULL,0,'[\"dessert\", \"vegetarian\", \"dessert\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (12,'Gulab Jamun','Indian',89.00,'Vegetarian',4.7,NULL,1,1,'dessert',NULL,NULL,0,'[\"dessert\", \"vegetarian\", \"indian\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (13,'Rasmalai','Indian',129.00,'Vegetarian',4.8,NULL,1,1,'dessert',NULL,NULL,0,'[\"dessert\", \"vegetarian\", \"indian\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (14,'Chocolate Cheesecake','Dessert',199.00,'Vegetarian',4.9,NULL,2,1,'dessert',NULL,NULL,0,'[\"dessert\", \"vegetarian\", \"dessert\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (15,'Grilled Paneer Salad','Indian',189.00,'Vegetarian',4.6,NULL,1,1,'healthy',NULL,NULL,0,'[\"healthy\", \"vegetarian\", \"indian\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (16,'Vegetable Clear Soup','Chinese',119.00,'Vegetarian',4.4,NULL,3,1,'healthy',NULL,NULL,0,'[\"healthy\", \"vegetarian\", \"chinese\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (17,'Quinoa Vegetable Bowl','Healthy',229.00,'Vegetarian',4.7,NULL,2,1,'healthy',NULL,NULL,0,'[\"healthy\", \"vegetarian\", \"healthy\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (18,'Fresh Fruit Bowl','Healthy',129.00,'Vegetarian',4.5,NULL,1,1,'healthy',NULL,NULL,0,'[\"healthy\", \"vegetarian\", \"healthy\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (19,'Grilled Chicken Salad','Healthy',249.00,'Non-Vegetarian',4.8,NULL,4,1,'healthy',NULL,NULL,0,'[\"healthy\", \"non-vegetarian\", \"healthy\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (20,'Steamed Vegetable Momos','Chinese',119.00,'Vegetarian',4.5,NULL,3,1,'healthy',NULL,NULL,0,'[\"healthy\", \"vegetarian\", \"chinese\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (21,'Spicy Chicken Tikka','Indian',229.00,'Non-Vegetarian',4.7,NULL,1,1,'spicy',NULL,NULL,0,'[\"spicy\", \"non-vegetarian\", \"indian\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (22,'Chilli Potato','Chinese',139.00,'Vegetarian',4.5,NULL,3,1,'spicy',NULL,NULL,0,'[\"spicy\", \"vegetarian\", \"chinese\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (23,'Schezwan Noodles','Chinese',179.00,'Vegetarian',4.6,NULL,3,1,'spicy',NULL,NULL,0,'[\"spicy\", \"vegetarian\", \"chinese\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (24,'Spicy Veg Manchurian','Chinese',159.00,'Vegetarian',4.7,NULL,3,1,'spicy',NULL,NULL,0,'[\"spicy\", \"vegetarian\", \"chinese\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (25,'Peri Peri Fries','Fast Food',119.00,'Vegetarian',4.4,NULL,4,1,'spicy',NULL,NULL,0,'[\"spicy\", \"vegetarian\", \"fast-food\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (26,'Pepper Chicken','Indian',249.00,'Non-Vegetarian',4.8,NULL,1,1,'spicy',NULL,NULL,0,'[\"spicy\", \"non-vegetarian\", \"indian\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (27,'Veg Biryani','Indian',179.00,'Vegetarian',4.6,NULL,1,1,'comfort food',NULL,NULL,0,'[\"comfort-food\", \"vegetarian\", \"indian\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (28,'Chicken Biryani','Indian',229.00,'Non-Vegetarian',4.8,NULL,1,1,'comfort food',NULL,NULL,0,'[\"comfort-food\", \"non-vegetarian\", \"indian\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (29,'Cheese Pizza','Italian',249.00,'Vegetarian',4.7,NULL,2,1,'comfort food',NULL,NULL,0,'[\"comfort-food\", \"vegetarian\", \"italian\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (30,'Alfredo Pasta','Italian',219.00,'Vegetarian',4.6,NULL,2,1,'comfort food',NULL,NULL,0,'[\"comfort-food\", \"vegetarian\", \"italian\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (31,'Dal Makhani','Indian',169.00,'Vegetarian',4.7,NULL,1,1,'comfort food',NULL,NULL,0,'[\"comfort-food\", \"vegetarian\", \"indian\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (32,'Chole Bhature','Indian',149.00,'Vegetarian',4.5,NULL,1,1,'comfort food',NULL,NULL,0,'[\"comfort-food\", \"vegetarian\", \"indian\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (33,'Veg Spring Rolls','Chinese',139.00,'Vegetarian',4.5,NULL,3,1,'snacks',NULL,NULL,0,'[\"snack\", \"vegetarian\", \"chinese\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (34,'Cheese Garlic Bread','Italian',129.00,'Vegetarian',4.6,NULL,2,1,'snacks',NULL,NULL,0,'[\"snack\", \"vegetarian\", \"italian\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (35,'Punjabi Samosa','Indian',49.00,'Vegetarian',4.4,NULL,1,1,'snacks',NULL,NULL,0,'[\"snack\", \"vegetarian\", \"indian\"]');
INSERT INTO `foods` (`food_id`, `name`, `cuisine`, `price`, `diet`, `rating`, `image`, `restaurant_id`, `available`, `category`, `spice_level`, `meal_type`, `is_healthy`, `tags`) VALUES (36,'Chicken Momos','Chinese',159.00,'Non-Vegetarian',4.7,NULL,3,1,'snacks',NULL,NULL,0,'[\"snack\", \"non-vegetarian\", \"chinese\"]');
/*!40000 ALTER TABLE `foods` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `order_id` int NOT NULL AUTO_INCREMENT,
  `customer_name` varchar(100) NOT NULL,
  `customer_phone` varchar(15) NOT NULL,
  `delivery_address` text NOT NULL,
  `food_id` int NOT NULL,
  `food_name` varchar(150) NOT NULL,
  `restaurant` varchar(100) NOT NULL,
  `quantity` int NOT NULL,
  `food_price` decimal(10,2) NOT NULL,
  `delivery_charge` decimal(10,2) NOT NULL,
  `total` decimal(10,2) NOT NULL,
  `delivery_time` varchar(30) DEFAULT NULL,
  `order_date` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`order_id`),
  KEY `food_id` (`food_id`),
  CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`food_id`) REFERENCES `foods` (`food_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `restaurants`
--

DROP TABLE IF EXISTS `restaurants`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `restaurants` (
  `restaurant_id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `location` varchar(255) DEFAULT NULL,
  `delivery_time` int NOT NULL,
  `delivery_charge` decimal(10,2) NOT NULL,
  PRIMARY KEY (`restaurant_id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `restaurants`
--

LOCK TABLES `restaurants` WRITE;
/*!40000 ALTER TABLE `restaurants` DISABLE KEYS */;
INSERT INTO `restaurants` (`restaurant_id`, `name`, `location`, `delivery_time`, `delivery_charge`) VALUES (1,'Spice Garden',NULL,30,25.00);
INSERT INTO `restaurants` (`restaurant_id`, `name`, `location`, `delivery_time`, `delivery_charge`) VALUES (2,'Italian Bistro',NULL,25,20.00);
INSERT INTO `restaurants` (`restaurant_id`, `name`, `location`, `delivery_time`, `delivery_charge`) VALUES (3,'Dragon Bowl',NULL,35,30.00);
INSERT INTO `restaurants` (`restaurant_id`, `name`, `location`, `delivery_time`, `delivery_charge`) VALUES (4,'Burger House',NULL,20,15.00);
/*!40000 ALTER TABLE `restaurants` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reviews`
--

DROP TABLE IF EXISTS `reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reviews` (
  `review_id` int NOT NULL AUTO_INCREMENT,
  `food_id` int NOT NULL,
  `customer_name` varchar(100) NOT NULL,
  `rating` int NOT NULL,
  `review_text` text NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`review_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reviews`
--

LOCK TABLES `reviews` WRITE;
/*!40000 ALTER TABLE `reviews` DISABLE KEYS */;
/*!40000 ALTER TABLE `reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'nomnom'
--

--
-- Dumping routines for database 'nomnom'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-12  1:59:11
