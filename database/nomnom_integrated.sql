-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: nomnom
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `foods`
--

DROP TABLE IF EXISTS `foods`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `foods` (
  `food_id` int NOT NULL AUTO_INCREMENT,
  `restaurant_id` int NOT NULL,
  `name` varchar(150) NOT NULL,
  `cuisine` varchar(100) DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `diet` varchar(50) DEFAULT NULL,
  `rating` decimal(3,2) DEFAULT NULL,
  `image` text,
  `available` tinyint(1) NOT NULL DEFAULT '1',
  `category` varchar(50) DEFAULT NULL,
  `spice_level` varchar(20) DEFAULT NULL,
  `meal_type` varchar(30) DEFAULT NULL,
  `is_healthy` tinyint(1) DEFAULT '0',
  `tags` json DEFAULT NULL,
  PRIMARY KEY (`food_id`),
  KEY `fk_food_restaurant` (`restaurant_id`),
  CONSTRAINT `fk_food_restaurant` FOREIGN KEY (`restaurant_id`) REFERENCES `restaurants` (`restaurant_id`)
) ENGINE=InnoDB AUTO_INCREMENT=45 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `foods`
--

LOCK TABLES `foods` WRITE;
/*!40000 ALTER TABLE `foods` DISABLE KEYS */;
INSERT INTO `foods` VALUES (1,1,'Margherita Pizza','Italian',199.00,'Veg',4.50,'https://images.unsplash.com/photo-1579751626657-72bc17010498',1,NULL,NULL,NULL,0,NULL),(2,1,'Farmhouse Pizza','Italian',299.00,'Veg',4.70,'https://images.unsplash.com/photo-1513104890138-7c749659a591',1,NULL,NULL,NULL,0,NULL),(3,2,'White Sauce Pasta','Italian',249.00,'Veg',4.60,'https://images.unsplash.com/photo-1473093295043-cdd812d0e601',1,NULL,NULL,NULL,0,NULL),(4,2,'Red Sauce Pasta','Italian',229.00,'Veg',4.30,'https://images.unsplash.com/photo-1551183053-bf91a1d81141',1,NULL,NULL,NULL,0,NULL),(5,3,'Healthy Veg Salad','Continental',179.00,'Veg',4.40,'https://images.unsplash.com/photo-1512621776951-a57141f2eefd',1,NULL,NULL,NULL,0,NULL),(6,3,'Paneer Rice Bowl','Indian',219.00,'Veg',4.50,'https://images.unsplash.com/photo-1512058564366-18510be2db19',1,NULL,NULL,NULL,0,NULL),(7,4,'Classic Veg Burger','American',149.00,'Veg',4.20,'https://images.unsplash.com/photo-1568901346375-23c9450c58cd',1,NULL,NULL,NULL,0,NULL),(8,4,'Chicken Burger','American',199.00,'Non-Veg',4.60,'https://images.unsplash.com/photo-1568901346375-23c9450c58cd',1,NULL,NULL,NULL,0,NULL),(9,5,'Paneer Tikka','Indian',180.00,'Vegetarian',4.50,NULL,1,'comfort food',NULL,NULL,0,'[\"comfort-food\", \"vegetarian\", \"indian\"]'),(10,5,'Butter Chicken','Indian',250.00,'Non-Vegetarian',4.70,NULL,1,'comfort food',NULL,NULL,0,'[\"comfort-food\", \"non-vegetarian\", \"indian\"]'),(11,6,'Margherita Pizza','Italian',220.00,'Vegetarian',4.60,NULL,1,'comfort food',NULL,NULL,0,'[\"comfort-food\", \"vegetarian\", \"italian\"]'),(12,6,'White Sauce Pasta','Italian',190.00,'Vegetarian',4.40,NULL,1,'comfort food',NULL,NULL,0,'[\"comfort-food\", \"vegetarian\", \"italian\"]'),(13,7,'Veg Manchurian','Chinese',160.00,'Vegetarian',4.20,NULL,1,'snacks',NULL,NULL,0,'[\"snack\", \"vegetarian\", \"chinese\"]'),(14,7,'Chicken Noodles','Chinese',210.00,'Non-Vegetarian',4.60,NULL,1,'quick',NULL,NULL,0,'[\"quick-bite\", \"non-vegetarian\", \"chinese\"]'),(15,8,'Classic Burger','Fast Food',120.00,'Vegetarian',4.10,NULL,1,'quick',NULL,NULL,0,'[\"quick-bite\", \"vegetarian\", \"fast-food\"]'),(16,8,'Chicken Burger','Fast Food',180.00,'Non-Vegetarian',4.50,NULL,1,'quick',NULL,NULL,0,'[\"quick-bite\", \"non-vegetarian\", \"fast-food\"]'),(17,6,'Chocolate Brownie','Dessert',149.00,'Vegetarian',4.80,NULL,1,'dessert',NULL,NULL,0,'[\"dessert\", \"vegetarian\", \"dessert\"]'),(18,6,'Chocolate Lava Cake','Dessert',179.00,'Vegetarian',4.90,NULL,1,'dessert',NULL,NULL,0,'[\"dessert\", \"vegetarian\", \"dessert\"]'),(19,8,'Vanilla Ice Cream','Dessert',99.00,'Vegetarian',4.50,NULL,1,'dessert',NULL,NULL,0,'[\"dessert\", \"vegetarian\", \"dessert\"]'),(20,5,'Gulab Jamun','Indian',89.00,'Vegetarian',4.70,NULL,1,'dessert',NULL,NULL,0,'[\"dessert\", \"vegetarian\", \"indian\"]'),(21,5,'Rasmalai','Indian',129.00,'Vegetarian',4.80,NULL,1,'dessert',NULL,NULL,0,'[\"dessert\", \"vegetarian\", \"indian\"]'),(22,6,'Chocolate Cheesecake','Dessert',199.00,'Vegetarian',4.90,NULL,1,'dessert',NULL,NULL,0,'[\"dessert\", \"vegetarian\", \"dessert\"]'),(23,5,'Grilled Paneer Salad','Indian',189.00,'Vegetarian',4.60,NULL,1,'healthy',NULL,NULL,0,'[\"healthy\", \"vegetarian\", \"indian\"]'),(24,7,'Vegetable Clear Soup','Chinese',119.00,'Vegetarian',4.40,NULL,1,'healthy',NULL,NULL,0,'[\"healthy\", \"vegetarian\", \"chinese\"]'),(25,6,'Quinoa Vegetable Bowl','Healthy',229.00,'Vegetarian',4.70,NULL,1,'healthy',NULL,NULL,0,'[\"healthy\", \"vegetarian\", \"healthy\"]'),(26,5,'Fresh Fruit Bowl','Healthy',129.00,'Vegetarian',4.50,NULL,1,'healthy',NULL,NULL,0,'[\"healthy\", \"vegetarian\", \"healthy\"]'),(27,8,'Grilled Chicken Salad','Healthy',249.00,'Non-Vegetarian',4.80,NULL,1,'healthy',NULL,NULL,0,'[\"healthy\", \"non-vegetarian\", \"healthy\"]'),(28,7,'Steamed Vegetable Momos','Chinese',119.00,'Vegetarian',4.50,NULL,1,'healthy',NULL,NULL,0,'[\"healthy\", \"vegetarian\", \"chinese\"]'),(29,5,'Spicy Chicken Tikka','Indian',229.00,'Non-Vegetarian',4.70,NULL,1,'spicy',NULL,NULL,0,'[\"spicy\", \"non-vegetarian\", \"indian\"]'),(30,7,'Chilli Potato','Chinese',139.00,'Vegetarian',4.50,NULL,1,'spicy',NULL,NULL,0,'[\"spicy\", \"vegetarian\", \"chinese\"]'),(31,7,'Schezwan Noodles','Chinese',179.00,'Vegetarian',4.60,NULL,1,'spicy',NULL,NULL,0,'[\"spicy\", \"vegetarian\", \"chinese\"]'),(32,7,'Spicy Veg Manchurian','Chinese',159.00,'Vegetarian',4.70,NULL,1,'spicy',NULL,NULL,0,'[\"spicy\", \"vegetarian\", \"chinese\"]'),(33,8,'Peri Peri Fries','Fast Food',119.00,'Vegetarian',4.40,NULL,1,'spicy',NULL,NULL,0,'[\"spicy\", \"vegetarian\", \"fast-food\"]'),(34,5,'Pepper Chicken','Indian',249.00,'Non-Vegetarian',4.80,NULL,1,'spicy',NULL,NULL,0,'[\"spicy\", \"non-vegetarian\", \"indian\"]'),(35,5,'Veg Biryani','Indian',179.00,'Vegetarian',4.60,NULL,1,'comfort food',NULL,NULL,0,'[\"comfort-food\", \"vegetarian\", \"indian\"]'),(36,5,'Chicken Biryani','Indian',229.00,'Non-Vegetarian',4.80,NULL,1,'comfort food',NULL,NULL,0,'[\"comfort-food\", \"non-vegetarian\", \"indian\"]'),(37,6,'Cheese Pizza','Italian',249.00,'Vegetarian',4.70,NULL,1,'comfort food',NULL,NULL,0,'[\"comfort-food\", \"vegetarian\", \"italian\"]'),(38,6,'Alfredo Pasta','Italian',219.00,'Vegetarian',4.60,NULL,1,'comfort food',NULL,NULL,0,'[\"comfort-food\", \"vegetarian\", \"italian\"]'),(39,5,'Dal Makhani','Indian',169.00,'Vegetarian',4.70,NULL,1,'comfort food',NULL,NULL,0,'[\"comfort-food\", \"vegetarian\", \"indian\"]'),(40,5,'Chole Bhature','Indian',149.00,'Vegetarian',4.50,NULL,1,'comfort food',NULL,NULL,0,'[\"comfort-food\", \"vegetarian\", \"indian\"]'),(41,7,'Veg Spring Rolls','Chinese',139.00,'Vegetarian',4.50,NULL,1,'snacks',NULL,NULL,0,'[\"snack\", \"vegetarian\", \"chinese\"]'),(42,6,'Cheese Garlic Bread','Italian',129.00,'Vegetarian',4.60,NULL,1,'snacks',NULL,NULL,0,'[\"snack\", \"vegetarian\", \"italian\"]'),(43,5,'Punjabi Samosa','Indian',49.00,'Vegetarian',4.40,NULL,1,'snacks',NULL,NULL,0,'[\"snack\", \"vegetarian\", \"indian\"]'),(44,7,'Chicken Momos','Chinese',159.00,'Non-Vegetarian',4.70,NULL,1,'snacks',NULL,NULL,0,'[\"snack\", \"non-vegetarian\", \"chinese\"]');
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
  `user_id` int DEFAULT NULL,
  `customer_name` varchar(100) NOT NULL,
  `customer_phone` varchar(15) NOT NULL,
  `delivery_address` varchar(500) NOT NULL,
  `food_id` int NOT NULL,
  `food_name` varchar(100) NOT NULL,
  `restaurant` varchar(100) NOT NULL,
  `quantity` int NOT NULL,
  `food_price` decimal(10,2) NOT NULL,
  `delivery_charge` decimal(10,2) NOT NULL,
  `total` decimal(10,2) NOT NULL,
  `delivery_time` varchar(30) DEFAULT NULL,
  `order_status` varchar(30) DEFAULT 'Placed',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`order_id`),
  KEY `fk_order_food` (`food_id`),
  KEY `fk_orders_user` (`user_id`),
  CONSTRAINT `fk_order_food` FOREIGN KEY (`food_id`) REFERENCES `foods` (`food_id`),
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (1,1,'Test Customer','9876543210','Noida',1,'Margherita Pizza','The Pizza House',1,199.00,30.00,229.00,'25 min','Placed','2026-11-11 18:28:48'),(2,4,'Mansi Test','9876543211','ttt',6,'Paneer Rice Bowl','Green Bowl Cafe',1,219.00,20.00,239.00,'20 min','Cancelled','2026-11-11 19:57:07'),(3,4,'Mansi Test','9876543211','hfh',5,'Healthy Veg Salad','Green Bowl Cafe',1,179.00,20.00,199.00,'20 min','Placed','2026-11-12 19:05:24');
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
  `location` varchar(255) NOT NULL,
  `delivery_time` int NOT NULL,
  `delivery_charge` decimal(10,2) NOT NULL DEFAULT '0.00',
  PRIMARY KEY (`restaurant_id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `restaurants`
--

LOCK TABLES `restaurants` WRITE;
/*!40000 ALTER TABLE `restaurants` DISABLE KEYS */;
INSERT INTO `restaurants` VALUES (1,'The Pizza House','Sector 62, Noida',25,30.00),(2,'Pasta Paradise','Sector 18, Noida',30,25.00),(3,'Green Bowl Cafe','Sector 128, Noida',20,20.00),(4,'Burger Junction','Sector 62, Noida',35,40.00),(5,'Spice Garden','Location not provided',30,25.00),(6,'Italian Bistro','Location not provided',25,20.00),(7,'Dragon Bowl','Location not provided',35,30.00),(8,'Burger House','Location not provided',20,15.00);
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
  PRIMARY KEY (`review_id`),
  KEY `idx_reviews_food_id` (`food_id`),
  CONSTRAINT `fk_reviews_food` FOREIGN KEY (`food_id`) REFERENCES `foods` (`food_id`),
  CONSTRAINT `chk_reviews_rating` CHECK ((`rating` between 1 and 5))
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
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `phone` varchar(15) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('customer','restaurant','delivery_partner','admin') DEFAULT 'customer',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `phone` (`phone`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Test Customer','testcustomer@example.com','9876543210','$2b$12$L5LBvhsJ3HlPEfarDfj9rebuuwab16dVEilUfpz4eIot/O4Fu8wVu','customer','2026-11-10 17:18:47'),(2,'Mansi Goel','goelmansi237@gmail.com','9999999999','$2b$12$UrzfDIi4Sj0Lkxc3OzAhzOJm1MKFy.99gv82hLBZzUhoociO7oNEC','customer','2026-11-11 19:31:51'),(3,'Mansi Goel','goelmansi2377@gmail.com','9999999990','$2b$12$N9vB9Gwtrb3rkZtQzEZGP.XiRoMyJa0r4nZpQXdYnQP4pQmpHVxyS','customer','2026-11-11 19:32:29'),(4,'Mansi Test','mansi.test@example.com','9876543211','$2b$12$nm4sn2vUhM1o2.pnM5CXsu9o0LXcwJl0Z8/my7V1BKm7iPlhRTExe','customer','2026-11-11 19:34:32');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-13 19:05:35
