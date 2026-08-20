# 派派待办清单 - 服务器部署指南

> 给 Hermes Agent / 运维人员看的部署文档

## 项目概况

| 项目 | 说明 |
|------|------|
| 前端 | Vue 3 + TypeScript + Tailwind v4 + Vite |
| 后端 | Node.js + Express + TypeScript + Prisma |
| 数据库 | MySQL 8.0+ |
| 画布 | 1280×720 固定画布 + transform: scale() 自适应 |
| 认证 | JWT (accessToken + refreshToken) |

## 服务器环境要求

| 软件 | 版本要求 | 说明 |
|------|---------|------|
| Node.js | ≥ 18.x（推荐 20.x LTS） | 前后端都需要 |
| MySQL | ≥ 8.0 | 数据存储 |
| Nginx | 任意版本 | 反向代理 + 静态文件托管 |
| PM2 | 最新版 | 后端进程守护 |

## 目录结构

```
/opt/paipai-todo/              # 项目根目录
├── client/                    # 前端
│   ├── src/
│   ├── dist/                  # npm run build 生成
│   ├── package.json
│   └── vite.config.ts
├── server/                    # 后端
│   ├── src/
│   ├── dist/                  # npm run build 生成
│   ├── prisma/
│   │   ├── schema.prisma      # 数据模型定义
│   │   └── init-db.sql        # 数据库初始化脚本（建库+建用户）
│   ├── .env                   # 环境变量（不提交 git，从 .env.example 复制）
│   ├── .env.example
│   └── package.json
├── deploy/                    # 部署配置
│   ├── ecosystem.config.cjs   # PM2 进程配置
│   └── nginx.conf             # Nginx 配置
├── API.md                     # API 接口文档
├── DEPLOY.md                  # 本文件
└── .gitignore
```

---

## 部署步骤

### 第一步：创建数据库

```bash
# 方式一：用初始化脚本（推荐）
mysql -u root -p < server/prisma/init-db.sql
# 执行前先修改脚本里的密码

# 方式二：手动执行
mysql -u root -p
```
```sql
CREATE DATABASE paipai_todo CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'paipai'@'localhost' IDENTIFIED BY '你的强密码';
GRANT ALL PRIVILEGES ON paipai_todo.* TO 'paipai'@'localhost';
FLUSH PRIVILEGES;
```

### 第二步：上传源码

```bash
# 方式一：git clone（推荐）
cd /opt
git clone <仓库地址> paipai-todo

# 方式二：scp 上传
# 在本地执行：
# scp -r D:/WorkBuddyWorkSpace/paipai-todo root@服务器IP:/opt/
```

### 第三步：后端配置

```bash
cd /opt/paipai-todo/server

# 安装依赖
npm install

# 创建环境变量
cp .env.example .env
vi .env
# 必须修改：
#   DATABASE_URL=mysql://paipai:你的密码@localhost:3306/paipai_todo
#   JWT_SECRET=随机32位字符串
#   JWT_REFRESH_SECRET=另一个随机32位字符串

# 生成 Prisma Client
npx prisma generate

# 同步数据库表结构（自动建表）
npx prisma db push

# 编译 TypeScript → JavaScript
npm run build

# 创建日志目录
mkdir -p logs

# 用 PM2 启动
pm2 start ../deploy/ecosystem.config.cjs
pm2 save
pm2 startup    # 设置开机自启，按提示执行返回的命令
```

### 第四步：前端构建

```bash
cd /opt/paipai-todo/client

# 安装依赖
npm install

# 构建生产版本
npm run build
# 产物在 client/dist/
```

> **注意**：前端 API 请求的 baseURL 是 `/api`（相对路径），Nginx 会代理到后端，不需要额外配置环境变量。

### 第五步：Nginx 配置

```bash
# 复制配置文件
cp /opt/paipai-todo/deploy/nginx.conf /etc/nginx/conf.d/paipai-todo.conf

# 修改域名/IP
vi /etc/nginx/conf.d/paipai-todo.conf
# 把 your-domain.com 改成实际域名或IP

# 测试配置
nginx -t

# 重载
nginx -s reload
```

### 第六步：验证

```bash
# 1. 检查后端进程
pm2 status
pm2 logs paipai-todo-server --lines 20

# 2. 测试 API
curl http://localhost:3000/api/auth/captcha

# 3. 测试前端
curl http://localhost/

# 4. 测试完整流程（注册+登录）
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"123456","captchaToken":"test","captchaText":"test"}'
```

---

## 管理员设置

部署完成后，执行以下 SQL 将你的账号设为管理员：

```bash
mysql -u root -p -e "UPDATE paipai_todo.User SET isAdmin = 1 WHERE username = '你的用户名';"
```

或在 MySQL 客户端中运行：
```sql
UPDATE paipai_todo.User SET isAdmin = 1 WHERE username = '你的用户名';
```

> **提示**：如果你是第一个注册的用户，代码会自动给你管理员身份，不需要手动执行。

---

## HTTPS 配置（推荐）

```bash
# 安装 certbot
apt install certbot python3-certbot-nginx

# 申请证书（自动修改 Nginx 配置）
certbot --nginx -d your-domain.com

# 自动续期（certbot 会自动设置定时任务）
certbot renew --dry-run
```

---

## 常用运维命令

```bash
# 查看后端状态
pm2 status
pm2 logs paipai-todo-server
pm2 monit

# 重启后端
pm2 restart paipai-todo-server

# 停止后端
pm2 stop paipai-todo-server

# 删除后端进程
pm2 delete paipai-todo-server
```

## 更新部署

```bash
cd /opt/paipai-todo
git pull

# 后端更新
cd server
npm install              # 如果依赖有变化
npx prisma generate      # 如果 schema 有变化
npx prisma db push       # 如果表结构有变化
npm run build
pm2 restart paipai-todo-server

# 前端更新
cd ../client
npm install              # 如果依赖有变化
npm run build
# Nginx 直接读新的 dist，无需重启
```

## 数据库备份

```bash
# 手动备份
mysqldump -u paipai -p paipai_todo > backup_$(date +%Y%m%d).sql

# 自动备份（crontab）
crontab -e
# 添加：每天凌晨3点备份
0 3 * * * mysqldump -u paipai -p你的密码 paipai_todo > /opt/backups/paipai_todo_$(date +\%Y\%m\%d).sql

# 恢复备份
mysql -u paipai -p paipai_todo < backup_20260705.sql
```

---

## 注意事项

1. **`.env` 文件不要提交到 git**，已在 .gitignore 中排除
2. **JWT_SECRET 必须修改**，不要用默认值，建议用 `openssl rand -hex 32` 生成
3. **MySQL 密码要强**，不要用 root/root
4. **防火墙**：只开放 80（和 443）端口，3000 端口不要对外开放
5. **PM2 日志**：定期清理 `server/logs/` 目录，避免磁盘占满
6. **数据库备份**：建议每天自动备份，保留最近30天
