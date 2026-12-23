-- El Dorado: demo data. All people, emails and student IDs are invented.
-- Password of the admin: Admin123!   Password of all other accounts: Student123

INSERT INTO users (id, email, password, name, role, student_id, home_country, status, bio, created_at) VALUES
(1, 'admin@eldorado.test',  '$2b$10$DdA7PVrBefsNcuXiAitkROG5NT2LB8x6yTlg1KIH2idEVMurqNwXC', 'El Dorado Admin', 'admin', NULL, NULL, 'ACTIVE', NULL, NOW() - INTERVAL 200 DAY),
(2, 'amina@eldorado.test',  '$2b$10$vRcm.VOjm/zh38NL.p7TMuZNwR37S7bpnllnZMyYGE6e5NgQdnU5q', 'Amina',  'user', '209900000001', 'KE', 'ACTIVE', 'Master student in meteorology. I leave in January, so everything must go.', NOW() - INTERVAL 180 DAY),
(3, 'daniel@eldorado.test', '$2b$10$vRcm.VOjm/zh38NL.p7TMuZNwR37S7bpnllnZMyYGE6e5NgQdnU5q', 'Daniel', 'user', '209900000002', 'GH', 'ACTIVE', 'First year, computer science. Looking for things for my room.', NOW() - INTERVAL 95 DAY),
(4, 'sofia@eldorado.test',  '$2b$10$vRcm.VOjm/zh38NL.p7TMuZNwR37S7bpnllnZMyYGE6e5NgQdnU5q', 'Sofia',  'user', '209900000003', 'IT', 'ACTIVE', 'Exchange student. I play guitar and badminton.', NOW() - INTERVAL 120 DAY),
(5, 'bilal@eldorado.test',  '$2b$10$vRcm.VOjm/zh38NL.p7TMuZNwR37S7bpnllnZMyYGE6e5NgQdnU5q', 'Bilal',  'user', '209900000004', 'PK', 'ACTIVE', 'I repair bikes at the weekend and sell the good ones.', NOW() - INTERVAL 150 DAY),
(6, 'linh@eldorado.test',   '$2b$10$vRcm.VOjm/zh38NL.p7TMuZNwR37S7bpnllnZMyYGE6e5NgQdnU5q', 'Linh',   'user', '209900000005', 'VN', 'ACTIVE', 'Fourth year. My shelf is too full.', NOW() - INTERVAL 140 DAY),
(7, 'omar@eldorado.test',   '$2b$10$vRcm.VOjm/zh38NL.p7TMuZNwR37S7bpnllnZMyYGE6e5NgQdnU5q', 'Omar',   'user', '209900000006', 'EG', 'ACTIVE', 'Electronics and board games.', NOW() - INTERVAL 60 DAY),
(8, 'mei@eldorado.test',    '$2b$10$vRcm.VOjm/zh38NL.p7TMuZNwR37S7bpnllnZMyYGE6e5NgQdnU5q', 'Mei Tan', 'user', '209900000007', 'MY', 'PENDING', NULL, NOW() - INTERVAL 5 HOUR),
(9, 'lucas@eldorado.test',  '$2b$10$vRcm.VOjm/zh38NL.p7TMuZNwR37S7bpnllnZMyYGE6e5NgQdnU5q', 'Lucas',   'user', '209900000008', 'BR', 'PENDING', NULL, NOW() - INTERVAL 2 HOUR);

INSERT INTO categories (id, name, sort_order) VALUES
(1, 'Books and study', 1),
(2, 'Electronics', 2),
(3, 'Kitchen', 3),
(4, 'Dorm and furniture', 4),
(5, 'Bikes and transport', 5),
(6, 'Sports and hobbies', 6),
(7, 'Clothes and bags', 7),
(8, 'Other things', 8);

INSERT INTO meetup_points (id, name, description) VALUES
(1, 'Library main entrance', 'In front of the glass doors, under the roof'),
(2, 'International dormitory lobby', 'Next to the reception desk'),
(3, 'East canteen entrance', 'At the bike stands'),
(4, 'Sports field gate', 'The gate on the side of the running track'),
(5, 'Main teaching building', 'Ground floor, near the information board');

INSERT INTO items (id, seller_id, category_id, meetup_point_id, title, description, usage_info, item_condition, price, is_negotiable, available_until, view_count, created_at) VALUES
(1,  2, 4, 1, 'Desk lamp with adjustable arm', 'A solid metal lamp with a long arm. The light is warm and bright enough for late study sessions. The bulb is included.', 'Used for one year on my desk, about two hours each evening.', 'GOOD', 40.00, TRUE, CURRENT_DATE + INTERVAL 10 DAY, 57, NOW() - INTERVAL 3 HOUR),
(2,  5, 5, 3, 'City bike with basket', 'Comfortable city bike with a front basket, a bell and a strong lock. I changed the brake pads and the chain last month.', 'Two years on campus. Fully repaired in November.', 'GOOD', 260.00, TRUE, NULL, 143, NOW() - INTERVAL 7 HOUR),
(3,  6, 1, 1, 'Calculus textbook, 9th edition', 'The standard book for the first two semesters. Some pages have pencil notes that you can erase. No page is missing.', 'One year of classes. Pencil notes in chapters 1 to 4.', 'GOOD', 35.00, TRUE, NULL, 88, NOW() - INTERVAL 1 DAY),
(4,  2, 3, 2, 'Rice cooker, 1.6 litres', 'Cooks rice for two or three people and keeps it warm. The inner pot has no scratches. Measuring cup included.', 'Used about three times a week for one year.', 'GOOD', 55.00, TRUE, CURRENT_DATE + INTERVAL 10 DAY, 96, NOW() - INTERVAL 1 DAY),
(5,  7, 2, 5, 'Mechanical keyboard, brown switches', 'Compact keyboard with quiet brown switches and a removable USB-C cable. English layout.', 'Six months of programming homework. Cleaned last week.', 'LIKE_NEW', 150.00, TRUE, NULL, 121, NOW() - INTERVAL 2 DAY),
(6,  4, 6, 4, 'Acoustic guitar with bag', 'Full-size guitar with a warm sound, good for beginners. New strings since October. The bag and three picks are included.', 'Played for one year. One small mark on the back.', 'GOOD', 320.00, TRUE, CURRENT_DATE + INTERVAL 24 DAY, 74, NOW() - INTERVAL 2 DAY),
(7,  7, 2, 5, '24-inch monitor, Full HD', 'Sharp picture, HDMI and DisplayPort. The stand can move up and down. HDMI cable included.', 'One year next to my laptop. No dead pixels.', 'LIKE_NEW', 380.00, TRUE, NULL, 167, NOW() - INTERVAL 3 DAY),
(8,  6, 4, 2, 'Office chair with soft seat', 'The height and the back can be adjusted. The wheels are quiet and safe for wooden floors.', 'Two years. The seat is still soft; one armrest has a scratch.', 'FAIR', 90.00, TRUE, NULL, 64, NOW() - INTERVAL 3 DAY),
(9,  2, 3, 2, 'Electric kettle, 1.7 litres', 'Boils a full kettle in about five minutes and switches off by itself. Cleaned with vinegar.', 'Used every day for one year.', 'GOOD', 25.00, FALSE, CURRENT_DATE + INTERVAL 10 DAY, 41, NOW() - INTERVAL 4 DAY),
(10, 4, 6, 4, 'Badminton rackets, set of two', 'Two light rackets with a cover and a tube with four shuttlecocks. Ready for the next game.', 'One semester, once a week.', 'LIKE_NEW', 70.00, TRUE, CURRENT_DATE + INTERVAL 24 DAY, 52, NOW() - INTERVAL 4 DAY),
(11, 5, 7, 3, 'Backpack for a 15-inch laptop', 'Dark green backpack with a padded laptop pocket and two side pockets. Water runs off the fabric.', 'One year of daily classes. All zips work.', 'GOOD', 60.00, TRUE, NULL, 39, NOW() - INTERVAL 5 DAY),
(12, 3, 2, 1, 'Over-ear headphones', 'Closed headphones with a soft headband and a long cable. Good for online classes and music.', 'Eight months. The ear pads are new.', 'GOOD', 85.00, TRUE, NULL, 77, NOW() - INTERVAL 5 DAY),
(13, 6, 1, 1, 'Chinese course books, level 1 to 3', 'Three books with the workbooks. The audio files can be downloaded with the code inside.', 'Finished in one year. Exercises are filled in with pencil.', 'FAIR', 30.00, TRUE, NULL, 102, NOW() - INTERVAL 6 DAY),
(14, 2, 7, 2, 'Warm winter coat, size M', 'Long and very warm coat with a hood. It was my best purchase for the winter in Nanjing.', 'Two winters. Washed and ready to wear.', 'GOOD', 110.00, TRUE, CURRENT_DATE + INTERVAL 10 DAY, 83, NOW() - INTERVAL 6 DAY),
(15, 5, 5, 3, 'Folding bike, 20 inch', 'Small bike that folds in a few seconds and fits under a desk. Six gears.', 'One year. New tyres since September.', 'GOOD', 340.00, TRUE, NULL, 118, NOW() - INTERVAL 7 DAY),
(16, 7, 1, 5, 'Scientific calculator', 'Allowed in most exams. Works with a small battery and with light. Cover included.', 'Two semesters of physics.', 'LIKE_NEW', 45.00, FALSE, NULL, 58, NOW() - INTERVAL 8 DAY),
(17, 4, 3, 2, 'Four coffee mugs', 'Four stoneware mugs in different colours. Safe for the microwave.', 'One year. No cracks.', 'GOOD', 20.00, TRUE, CURRENT_DATE + INTERVAL 24 DAY, 33, NOW() - INTERVAL 9 DAY),
(18, 6, 4, 2, 'Small fan for the desk', 'Quiet fan with three speeds and a USB plug. You will need it in June.', 'One summer.', 'LIKE_NEW', 30.00, TRUE, NULL, 27, NOW() - INTERVAL 10 DAY),
(19, 2, 7, 2, 'Large suitcase with four wheels', 'Hard shell, 28 inch, with a number lock. I give the code with it.', 'Three flights. Some scratches on the back.', 'FAIR', 95.00, TRUE, CURRENT_DATE + INTERVAL 10 DAY, 69, NOW() - INTERVAL 11 DAY),
(20, 6, 8, 2, 'Green plant in a clay pot', 'Easy plant for people who forget to water. It needs a new home before my holidays.', 'With me for one year. It has five new leaves.', 'GOOD', 0.00, FALSE, CURRENT_DATE + INTERVAL 6 DAY, 91, NOW() - INTERVAL 12 DAY),
(21, 3, 6, 4, 'Football, size 5', 'Normal match ball. Holds the air well. Pump not included.', 'One semester on the campus field.', 'GOOD', 25.00, TRUE, NULL, 36, NOW() - INTERVAL 13 DAY),
(22, 7, 1, 1, 'Physics for engineers, volume 1', 'Clear English explanations with many solved examples. Hard cover.', 'One semester. Two pages have yellow marks.', 'GOOD', 40.00, TRUE, NULL, 45, NOW() - INTERVAL 15 DAY),
(23, 5, 4, 3, 'Small fridge for a dorm room', 'Quiet fridge with one shelf and a small freezer. Please bring a friend to carry it.', 'Two years. Cleaned and dry.', 'FAIR', 210.00, TRUE, NULL, 134, NOW() - INTERVAL 17 DAY),
(24, 4, 8, 4, 'Chess board with wooden pieces', 'Folding wooden board with all 32 pieces. A nice game for rainy evenings.', 'Played about ten times.', 'LIKE_NEW', 35.00, TRUE, CURRENT_DATE + INTERVAL 24 DAY, 29, NOW() - INTERVAL 20 DAY);

INSERT INTO item_images (item_id, file_path, sort_order) VALUES
(1, 'demo/desk-lamp.svg', 0),        (2, 'demo/city-bike.svg', 0),     (3, 'demo/calculus-book.svg', 0),
(4, 'demo/rice-cooker.svg', 0),      (5, 'demo/keyboard.svg', 0),      (6, 'demo/guitar.svg', 0),
(7, 'demo/monitor.svg', 0),          (8, 'demo/office-chair.svg', 0),  (9, 'demo/kettle.svg', 0),
(10, 'demo/badminton.svg', 0),       (11, 'demo/backpack.svg', 0),     (12, 'demo/headphones.svg', 0),
(13, 'demo/course-books.svg', 0),    (14, 'demo/winter-coat.svg', 0),  (15, 'demo/folding-bike.svg', 0),
(16, 'demo/calculator.svg', 0),      (17, 'demo/mugs.svg', 0),         (18, 'demo/fan.svg', 0),
(19, 'demo/suitcase.svg', 0),        (20, 'demo/plant.svg', 0),        (21, 'demo/football.svg', 0),
(22, 'demo/physics-book.svg', 0),    (23, 'demo/fridge.svg', 0),       (24, 'demo/chess.svg', 0);

-- Three finished trades from earlier, so the seller pages show real ratings.
INSERT INTO items (id, seller_id, category_id, meetup_point_id, title, description, usage_info, item_condition, price, status, view_count, created_at) VALUES
(25, 2, 1, 1, 'English dictionary', 'A thick dictionary with example sentences.', 'Two years.', 'GOOD', 20.00, 'SOLD', 48, NOW() - INTERVAL 80 DAY),
(26, 5, 5, 3, 'Bike lock', 'Strong lock with two keys.', 'One year.', 'GOOD', 15.00, 'SOLD', 31, NOW() - INTERVAL 70 DAY),
(27, 6, 3, 2, 'Frying pan', 'Pan with a glass lid.', 'One year.', 'GOOD', 28.00, 'SOLD', 40, NOW() - INTERVAL 60 DAY);

INSERT INTO orders (id, item_id, buyer_id, meetup_point_id, offer_price, meet_at, status, created_at) VALUES
(1, 25, 3, 1, 18.00, NOW() - INTERVAL 76 DAY, 'COMPLETED', NOW() - INTERVAL 78 DAY),
(2, 26, 3, 3, 15.00, NOW() - INTERVAL 66 DAY, 'COMPLETED', NOW() - INTERVAL 68 DAY),
(3, 27, 4, 2, 25.00, NOW() - INTERVAL 55 DAY, 'COMPLETED', NOW() - INTERVAL 57 DAY);

INSERT INTO order_status_logs (order_id, status, changed_by, created_at) VALUES
(1, 'PENDING', 3, NOW() - INTERVAL 78 DAY), (1, 'ACCEPTED', 2, NOW() - INTERVAL 77 DAY),
(1, 'HANDED_OVER', 2, NOW() - INTERVAL 76 DAY), (1, 'COMPLETED', 3, NOW() - INTERVAL 76 DAY),
(2, 'PENDING', 3, NOW() - INTERVAL 68 DAY), (2, 'ACCEPTED', 5, NOW() - INTERVAL 67 DAY),
(2, 'HANDED_OVER', 5, NOW() - INTERVAL 66 DAY), (2, 'COMPLETED', 3, NOW() - INTERVAL 66 DAY),
(3, 'PENDING', 4, NOW() - INTERVAL 57 DAY), (3, 'ACCEPTED', 6, NOW() - INTERVAL 56 DAY),
(3, 'HANDED_OVER', 6, NOW() - INTERVAL 55 DAY), (3, 'COMPLETED', 4, NOW() - INTERVAL 55 DAY);

INSERT INTO reviews (order_id, reviewer_id, rating, comment, created_at) VALUES
(1, 3, 5, 'Friendly and on time. The book looks better than in the picture.', NOW() - INTERVAL 75 DAY),
(1, 2, 5, 'Quick answer and easy meeting.', NOW() - INTERVAL 75 DAY),
(2, 3, 4, 'Good lock. One key is a bit rusty.', NOW() - INTERVAL 65 DAY),
(3, 4, 5, 'The pan is very clean. Thank you!', NOW() - INTERVAL 54 DAY);

INSERT INTO admin_actions (admin_id, action, target_user_id, reason, created_at) VALUES
(1, 'APPROVE_USER', 2, 'Student ID and home country checked', NOW() - INTERVAL 179 DAY),
(1, 'APPROVE_USER', 3, 'Student ID and home country checked', NOW() - INTERVAL 94 DAY),
(1, 'APPROVE_USER', 4, 'Student ID and home country checked', NOW() - INTERVAL 119 DAY),
(1, 'APPROVE_USER', 5, 'Student ID and home country checked', NOW() - INTERVAL 149 DAY),
(1, 'APPROVE_USER', 6, 'Student ID and home country checked', NOW() - INTERVAL 139 DAY),
(1, 'APPROVE_USER', 7, 'Student ID and home country checked', NOW() - INTERVAL 59 DAY);

-- Two open requests for the suitcase of Amina, so the demo starts with something to decide.
INSERT INTO orders (id, item_id, buyer_id, meetup_point_id, offer_price, meet_at, note, status, created_at) VALUES
(4, 19, 7, 2, 85.00, NOW() + INTERVAL 1 DAY, 'I fly home next week. Does the lock work?', 'PENDING', NOW() - INTERVAL 5 HOUR),
(5, 19, 6, 1, 95.00, NOW() + INTERVAL 2 DAY, NULL, 'PENDING', NOW() - INTERVAL 1 HOUR);

INSERT INTO order_status_logs (order_id, status, changed_by, created_at) VALUES
(4, 'PENDING', 7, NOW() - INTERVAL 5 HOUR), (5, 'PENDING', 6, NOW() - INTERVAL 1 HOUR);

INSERT INTO notifications (user_id, type, content, link_path, created_at) VALUES
(2, 'ORDER', 'Omar wants to buy "Large suitcase with four wheels" for ¥85.', '/orders/4', NOW() - INTERVAL 5 HOUR),
(2, 'ORDER', 'Linh wants to buy "Large suitcase with four wheels" for ¥95.', '/orders/5', NOW() - INTERVAL 1 HOUR);
