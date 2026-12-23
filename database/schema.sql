-- El Dorado: database structure for MySQL 8.4
-- 14 tables in third normal form (3NF). Foreign keys are enforced by InnoDB.
-- The setup script creates the database first and then runs this file.

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS admin_actions, reports, notifications, reviews, messages, conversations,
  order_status_logs, orders, favorites, item_images, items, meetup_points, categories, users;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. People ------------------------------------------------------------------

CREATE TABLE users (
  id             INT PRIMARY KEY AUTO_INCREMENT,
  email          VARCHAR(100) NOT NULL,
  password       VARCHAR(255) NOT NULL COMMENT 'bcrypt hash, never the real password',
  name           VARCHAR(50)  NOT NULL,
  role           VARCHAR(20)  NOT NULL DEFAULT 'user',
  student_id     VARCHAR(20)  NULL COMMENT 'empty only for admins',
  home_country   CHAR(2)      NULL COMMENT 'ISO code, empty only for admins',
  status         VARCHAR(20)  NOT NULL DEFAULT 'PENDING',
  bio            VARCHAR(300) NULL,
  avatar_path    VARCHAR(255) NULL,
  email_verified BOOLEAN      NOT NULL DEFAULT FALSE,
  token_version  INT          NOT NULL DEFAULT 0 COMMENT 'raised at logout, so old tokens stop working',
  created_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_users_email UNIQUE (email),
  CONSTRAINT uq_users_student_id UNIQUE (student_id),
  CONSTRAINT ck_users_role CHECK (role IN ('user', 'admin')),
  CONSTRAINT ck_users_status CHECK (status IN ('PENDING', 'ACTIVE', 'REJECTED', 'BLOCKED', 'CLOSED')),
  CONSTRAINT ck_users_student CHECK (role = 'admin' OR (student_id IS NOT NULL AND home_country IS NOT NULL)),
  INDEX idx_users_status (status)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- 2. Items for sale ----------------------------------------------------------

CREATE TABLE categories (
  id         INT PRIMARY KEY AUTO_INCREMENT,
  name       VARCHAR(50) NOT NULL,
  sort_order INT         NOT NULL DEFAULT 0,
  is_active  BOOLEAN     NOT NULL DEFAULT TRUE,
  CONSTRAINT uq_categories_name UNIQUE (name)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE meetup_points (
  id          INT PRIMARY KEY AUTO_INCREMENT,
  name        VARCHAR(80)  NOT NULL,
  description VARCHAR(200) NULL,
  is_active   BOOLEAN      NOT NULL DEFAULT TRUE,
  CONSTRAINT uq_meetup_points_name UNIQUE (name)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE items (
  id              INT PRIMARY KEY AUTO_INCREMENT,
  seller_id       INT            NOT NULL,
  category_id     INT            NOT NULL,
  meetup_point_id INT            NOT NULL,
  title           VARCHAR(80)    NOT NULL,
  description     VARCHAR(2000)  NOT NULL,
  usage_info      VARCHAR(300)   NOT NULL COMMENT 'how long and how the item was used',
  item_condition  VARCHAR(20)    NOT NULL,
  price           DECIMAL(10, 2) NOT NULL COMMENT 'in CNY, 0 means free',
  is_negotiable   BOOLEAN        NOT NULL DEFAULT TRUE,
  available_until DATE           NULL,
  status          VARCHAR(20)    NOT NULL DEFAULT 'ON_SALE',
  view_count      INT            NOT NULL DEFAULT 0,
  version         INT            NOT NULL DEFAULT 0 COMMENT 'for optimistic locking',
  created_at      DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_items_seller FOREIGN KEY (seller_id) REFERENCES users (id),
  CONSTRAINT fk_items_category FOREIGN KEY (category_id) REFERENCES categories (id),
  CONSTRAINT fk_items_meetup_point FOREIGN KEY (meetup_point_id) REFERENCES meetup_points (id),
  CONSTRAINT ck_items_condition CHECK (item_condition IN ('NEW', 'LIKE_NEW', 'GOOD', 'FAIR', 'POOR')),
  CONSTRAINT ck_items_price CHECK (price BETWEEN 0 AND 99999.99),
  CONSTRAINT ck_items_status CHECK (status IN ('ON_SALE', 'RESERVED', 'SOLD', 'OFF_SHELF', 'REMOVED', 'DELETED')),
  INDEX idx_items_status_created (status, created_at),
  INDEX idx_items_status_price (status, price),
  INDEX idx_items_title (title)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE item_images (
  id         INT PRIMARY KEY AUTO_INCREMENT,
  item_id    INT          NOT NULL,
  file_path  VARCHAR(255) NOT NULL,
  sort_order INT          NOT NULL COMMENT '0 is the cover picture',
  CONSTRAINT uq_item_images_path UNIQUE (file_path),
  CONSTRAINT fk_item_images_item FOREIGN KEY (item_id) REFERENCES items (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE favorites (
  user_id    INT      NOT NULL,
  item_id    INT      NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, item_id),
  CONSTRAINT fk_favorites_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_favorites_item FOREIGN KEY (item_id) REFERENCES items (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- 3. Trades ------------------------------------------------------------------
-- An order has no seller_id: the item already knows its seller (3NF).

CREATE TABLE orders (
  id              INT PRIMARY KEY AUTO_INCREMENT,
  item_id         INT            NOT NULL,
  buyer_id        INT            NOT NULL,
  meetup_point_id INT            NOT NULL,
  offer_price     DECIMAL(10, 2) NOT NULL,
  meet_at         DATETIME       NOT NULL,
  note            VARCHAR(300)   NULL,
  status          VARCHAR(20)    NOT NULL DEFAULT 'PENDING',
  version         INT            NOT NULL DEFAULT 0 COMMENT 'for optimistic locking',
  created_at      DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_item FOREIGN KEY (item_id) REFERENCES items (id),
  CONSTRAINT fk_orders_buyer FOREIGN KEY (buyer_id) REFERENCES users (id),
  CONSTRAINT fk_orders_meetup_point FOREIGN KEY (meetup_point_id) REFERENCES meetup_points (id),
  CONSTRAINT ck_orders_price CHECK (offer_price BETWEEN 0 AND 99999.99),
  CONSTRAINT ck_orders_status CHECK (status IN
    ('PENDING', 'ACCEPTED', 'HANDED_OVER', 'COMPLETED', 'REJECTED', 'CANCELLED', 'DISPUTED')),
  INDEX idx_orders_item_status (item_id, status),
  INDEX idx_orders_buyer_status (buyer_id, status)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE order_status_logs (
  id         INT PRIMARY KEY AUTO_INCREMENT,
  order_id   INT          NOT NULL,
  status     VARCHAR(20)  NOT NULL,
  changed_by INT          NULL COMMENT 'empty when the system made the change',
  note       VARCHAR(200) NULL,
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_order_logs_order FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE,
  CONSTRAINT fk_order_logs_user FOREIGN KEY (changed_by) REFERENCES users (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE reviews (
  id          INT PRIMARY KEY AUTO_INCREMENT,
  order_id    INT          NOT NULL,
  reviewer_id INT          NOT NULL,
  rating      TINYINT      NOT NULL,
  comment     VARCHAR(500) NULL,
  is_hidden   BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_reviews_order_reviewer UNIQUE (order_id, reviewer_id),
  CONSTRAINT fk_reviews_order FOREIGN KEY (order_id) REFERENCES orders (id),
  CONSTRAINT fk_reviews_reviewer FOREIGN KEY (reviewer_id) REFERENCES users (id),
  CONSTRAINT ck_reviews_rating CHECK (rating BETWEEN 1 AND 5)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- 4. Communication -----------------------------------------------------------

CREATE TABLE conversations (
  id         INT PRIMARY KEY AUTO_INCREMENT,
  item_id    INT      NOT NULL,
  buyer_id   INT      NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_conversations_item_buyer UNIQUE (item_id, buyer_id),
  CONSTRAINT fk_conversations_item FOREIGN KEY (item_id) REFERENCES items (id),
  CONSTRAINT fk_conversations_buyer FOREIGN KEY (buyer_id) REFERENCES users (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE messages (
  id              INT PRIMARY KEY AUTO_INCREMENT,
  conversation_id INT           NOT NULL,
  sender_id       INT           NOT NULL,
  content         VARCHAR(1000) NOT NULL,
  read_at         DATETIME      NULL,
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_messages_conversation FOREIGN KEY (conversation_id) REFERENCES conversations (id) ON DELETE CASCADE,
  CONSTRAINT fk_messages_sender FOREIGN KEY (sender_id) REFERENCES users (id),
  INDEX idx_messages_conversation_created (conversation_id, created_at)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE notifications (
  id         INT PRIMARY KEY AUTO_INCREMENT,
  user_id    INT          NOT NULL,
  type       VARCHAR(20)  NOT NULL,
  content    VARCHAR(255) NOT NULL,
  link_path  VARCHAR(255) NULL,
  is_read    BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT ck_notifications_type CHECK (type IN ('ACCOUNT', 'ORDER', 'REVIEW', 'REPORT', 'ITEM', 'PRICE')),
  INDEX idx_notifications_user_read (user_id, is_read)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- 5. Rules and administration ------------------------------------------------
-- Exactly one of the two target columns is filled. So both stay real foreign keys.

CREATE TABLE reports (
  id               INT PRIMARY KEY AUTO_INCREMENT,
  reporter_id      INT          NOT NULL,
  item_id          INT          NULL,
  reported_user_id INT          NULL,
  reason_type      VARCHAR(20)  NOT NULL,
  description      VARCHAR(500) NOT NULL,
  status           VARCHAR(20)  NOT NULL DEFAULT 'OPEN',
  handled_by       INT          NULL,
  admin_note       VARCHAR(300) NULL,
  created_at       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  closed_at        DATETIME     NULL,
  CONSTRAINT fk_reports_reporter FOREIGN KEY (reporter_id) REFERENCES users (id),
  CONSTRAINT fk_reports_item FOREIGN KEY (item_id) REFERENCES items (id),
  CONSTRAINT fk_reports_user FOREIGN KEY (reported_user_id) REFERENCES users (id),
  CONSTRAINT fk_reports_admin FOREIGN KEY (handled_by) REFERENCES users (id),
  CONSTRAINT ck_reports_target CHECK ((item_id IS NULL) <> (reported_user_id IS NULL)),
  CONSTRAINT ck_reports_reason CHECK (reason_type IN
    ('FAKE', 'PROHIBITED', 'SCAM', 'ABUSE', 'NOT_ENGLISH', 'OTHER')),
  CONSTRAINT ck_reports_status CHECK (status IN ('OPEN', 'IN_REVIEW', 'RESOLVED', 'DISMISSED')),
  INDEX idx_reports_status (status)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE admin_actions (
  id             INT PRIMARY KEY AUTO_INCREMENT,
  admin_id       INT          NOT NULL,
  action         VARCHAR(30)  NOT NULL,
  target_user_id INT          NULL,
  target_item_id INT          NULL,
  reason         VARCHAR(200) NOT NULL,
  created_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_admin_actions_admin FOREIGN KEY (admin_id) REFERENCES users (id),
  CONSTRAINT fk_admin_actions_user FOREIGN KEY (target_user_id) REFERENCES users (id),
  CONSTRAINT fk_admin_actions_item FOREIGN KEY (target_item_id) REFERENCES items (id),
  CONSTRAINT ck_admin_actions_target CHECK ((target_user_id IS NULL) <> (target_item_id IS NULL)),
  CONSTRAINT ck_admin_actions_action CHECK (action IN
    ('APPROVE_USER', 'REJECT_USER', 'BLOCK_USER', 'UNBLOCK_USER', 'EDIT_USER', 'EDIT_ITEM', 'REMOVE_ITEM',
     'HIDE_REVIEW', 'SHOW_REVIEW'))
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;
