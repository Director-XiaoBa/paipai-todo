// PM2 进程守护配置
// 用法：pm2 start ecosystem.config.cjs
// 文档：https://pm2.keymetrics.io/docs/usage/application-declaration/

module.exports = {
  apps: [{
    name: 'paipai-todo-server',
    script: 'dist/index.js',
    cwd: './',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '256M',
    env: {
      NODE_ENV: 'production',
    },
    // 日志文件
    out_file: './logs/out.log',
    error_file: './logs/error.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    // 崩溃重启策略
    min_uptime: '10s',
    max_restarts: 5,
    restart_delay: 3000,
  }]
}
