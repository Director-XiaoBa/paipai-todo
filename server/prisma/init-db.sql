-- ================================================
-- 派派待办清单 - 数据库初始化脚本
-- 在 MySQL 中执行：mysql -u root -p < init-db.sql
-- ================================================

-- 创建数据库
CREATE DATABASE IF NOT EXISTS paipai_todo
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- 创建用户（请把 '你的强密码' 改成实际密码）
CREATE USER IF NOT EXISTS 'paipai'@'localhost' IDENTIFIED BY '你的强密码';

-- 授权
GRANT ALL PRIVILEGES ON paipai_todo.* TO 'paipai'@'localhost';
FLUSH PRIVILEGES;

-- 验证
SELECT '数据库 paipai_todo 创建成功，用户 paipai 授权成功' AS result;

-- ================================================
-- 设置 xiaoba 为管理员（表同步后再跑）
-- 如果表中已有数据，直接更新
-- ================================================
UPDATE paipai_todo.User SET isAdmin = 1 WHERE username = 'xiaoba';

-- 如果 xiaoba 不存在（首次部署），这行没影响，注册时会自动成为第一个管理员
SELECT ROW_COUNT() AS '受影响行数（1=已设为管理员, 0=xiaoba不存在, 首次注册自动成为管理员）';
