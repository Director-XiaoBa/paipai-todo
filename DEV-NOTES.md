# 派派待办 · 部署笔记

## 访问方式
- 主站子路径：https://paipaicat.com/paipaitodo/
- 独立子域名：https://todo.paipaicat.com/

## 后端
- 端口：3000
- 守护：pm2（paipai-todo-server）
- 启动：`cd /opt/paipai-todo/server && pm2 start dist/index.js --name paipai-todo-server`
- 持久化：已执行 `pm2 save` + `pm2 startup systemd`（开机自启，进程崩溃自动重启）
- 排障：验证码接口 = GET /api/auth/captcha；服务挂了会报"获取验证码失败"，先 `pm2 list` 看状态
- MySQL：paipai_todo 库，用户 paipai / paipai888

## 前端
- 源码：/opt/paipai-todo/client/
- dist（主站）：/opt/paipai-todo/client/dist/（路径 /paipaitodo/）
- dist（子域名）：/opt/paipai-todo/client/dist-todo/（路径 /）
- 构建产物手动替换过路径（/paipai-todo/ → /paipaitodo/ 和 /）
- vite.config.ts base 已改为 /paipaitodo/
- 构建命令：`cd /opt/paipai-todo/client && npm run build`
  （注意有 TS 类型报错，可用 `npx vite build` 跳过 vue-tsc）

## Nginx
- 配置：/www/server/panel/vhost/nginx/paipaicat.conf
- 主站 /paipaitodo/ → dist/
- 子域名 todo.paipaicat.com → dist-todo/
- API：/paipaitodo/api/ 和 /api/ → 127.0.0.1:3000

## 域名
- todo.paipaicat.com A 记录 → 124.222.179.187
- 证书：Let's Encrypt（含 todo.paipaicat.com）
