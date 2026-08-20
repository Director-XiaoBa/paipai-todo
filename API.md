# 派派待办清单 - API 文档

> Base URL: `/api`

## 认证机制

| 项目 | 说明 |
|------|------|
| 方式 | JWT Bearer Token |
| 请求头 | `Authorization: Bearer <accessToken>` |
| 过期处理 | accessToken 过期后用 refreshToken 调 `/api/auth/refresh` 获取新 token |
| 无需认证的接口 | `/api/auth/captcha`、`/api/auth/register`、`/api/auth/login`、`/api/auth/refresh` |

## 统一响应格式

```json
{
  "code": 200,          // 200=成功, 400=参数错误, 401=未认证, 403=无权限, 404=不存在, 500=服务端错误
  "message": "操作成功",  // 可选，提示信息
  "data": {}             // 可选，返回数据
}
```

---

## 一、认证模块 `/api/auth`

### 1. 获取验证码

```
GET /api/auth/captcha
```

无需认证。返回 SVG 图形验证码。

**响应：**
```json
{
  "code": 200,
  "data": {
    "token": "uuid-string",    // 验证码 token，注册/登录时需提交
    "svg": "<svg>...</svg>"     // SVG 图片 HTML
  }
}
```

### 2. 注册

```
POST /api/auth/register
```

**请求体：**
```json
{
  "username": "xiaoba",
  "password": "123456",
  "captchaToken": "uuid-string",
  "captchaText": "8"            // 验证码计算结果
}
```

**响应：**
```json
{
  "code": 200,
  "message": "注册成功",
  "data": {
    "user": { "id": 1, "username": "xiaoba" },
    "accessToken": "...",
    "refreshToken": "..."
  }
}
```

注册时自动创建4个默认分类：待办(系统)、工作、学习、游玩。

### 3. 登录

```
POST /api/auth/login
```

**请求体：** 同注册

**响应：** 同注册

### 4. 刷新 Token

```
POST /api/auth/refresh
```

**请求体：**
```json
{
  "refreshToken": "..."
}
```

**响应：**
```json
{
  "code": 200,
  "data": {
    "accessToken": "...",
    "refreshToken": "..."
  }
}
```

---

## 二、任务模块 `/api/tasks`

> 所有接口都需要认证

### 1. 获取任务列表

```
GET /api/tasks?categoryId=1&priority=2&view=today&keyword=买菜
```

**查询参数（均可选）：**

| 参数 | 类型 | 说明 |
|------|------|------|
| categoryId | number | 按分类筛选 |
| priority | number | 按优先级筛选（0=普通, 1=重要, 2=紧急） |
| view | string | `today`=今日到期, `overdue`=已过期 |
| keyword | string | 搜索关键词（模糊匹配任务文本） |

**响应：** `data` 为 Task 数组

### 2. 创建任务

```
POST /api/tasks
```

**请求体：**
```json
{
  "text": "买牛奶",
  "categoryId": 1,
  "priority": 0,           // 可选，默认0
  "dueDate": "2026-07-06"   // 可选，ISO 日期
}
```

### 3. 更新任务

```
PUT /api/tasks/:id
```

**请求体（字段白名单）：** 只接受以下字段，其他字段会被忽略

```json
{
  "text": "买脱脂牛奶",
  "done": true,
  "priority": 1,
  "dueDate": "2026-07-07",
  "isPinned": false,
  "categoryId": 2,
  "sortOrder": 5
}
```

### 4. 删除任务（→ 回收箱）

```
DELETE /api/tasks/:id
```

软删除，设置 `deletedAt` 字段。

### 5. 回收箱 - 列表

```
GET /api/tasks/trash/list
```

### 6. 回收箱 - 还原

```
POST /api/tasks/trash/:id/restore
```

### 7. 回收箱 - 永久删除

```
DELETE /api/tasks/trash/:id/permanent
```

### 8. 回收箱 - 清空

```
DELETE /api/tasks/trash/empty
```

**响应：**
```json
{
  "code": 200,
  "message": "ok",
  "count": 5
}
```

### 9. 批量更新

```
POST /api/tasks/batch/update
```

**请求体：**
```json
{
  "taskIds": [1, 2, 3],
  "done": true,         // 可选
  "categoryId": 2       // 可选
}
```

### 10. 批量删除（→ 回收箱）

```
POST /api/tasks/batch/delete
```

**请求体：**
```json
{
  "taskIds": [1, 2, 3]
}
```

### 11. 批量重排序

```
POST /api/tasks/batch/reorder
```

**请求体：**
```json
{
  "items": [
    { "id": 1, "sortOrder": 0 },
    { "id": 2, "sortOrder": 1 },
    { "id": 3, "sortOrder": 2 }
  ]
}
```

### 12. 创建子任务

```
POST /api/tasks/:id/subtasks
```

**请求体：**
```json
{
  "text": "买鸡蛋"
}
```

### 13. 更新子任务

```
PUT /api/tasks/:id/subtasks/:subId
```

**请求体：**
```json
{
  "text": "买土鸡蛋",
  "done": true,
  "sortOrder": 1
}
```

### 14. 删除子任务

```
DELETE /api/tasks/:id/subtasks/:subId
```

---

## 三、分类模块 `/api/categories`

> 所有接口都需要认证

### 1. 获取分类列表

```
GET /api/categories
```

### 2. 创建分类

```
POST /api/categories
```

**请求体：**
```json
{
  "name": "健身",
  "color": "#9f7aea"
}
```

### 3. 删除分类

```
DELETE /api/categories/:id
```

系统内置分类（isSystem=true）不可删除。删除分类会级联删除该分类下的所有任务。

---

## 四、统计模块 `/api/stats`

> 需要认证

### 1. 获取统计数据

```
GET /api/stats
```

**响应：**
```json
{
  "code": 200,
  "data": {
    "total": 50,
    "done": 20,
    "pending": 30,
    "overdue": 5,
    "todayDue": 8,
    "completionRate": 40,
    "categoryStats": [
      { "categoryId": 1, "categoryName": "待办", "color": "#4b7bf5", "total": 20, "done": 10 }
    ]
  }
}
```

---

## 数据模型参考

### Task 对象

```json
{
  "id": 1,
  "userId": 1,
  "categoryId": 1,
  "text": "买牛奶",
  "priority": 0,
  "done": false,
  "isPinned": false,
  "dueDate": "2026-07-06T00:00:00.000Z",
  "sortOrder": 0,
  "deletedAt": null,
  "permanentlyDeletedAt": null,
  "createdAt": "2026-07-05T10:00:00.000Z",
  "updatedAt": "2026-07-05T10:00:00.000Z",
  "subtasks": []
}
```

### 优先级说明

| 值 | 含义 | 颜色 |
|----|------|------|
| 0 | 普通 | 灰色 |
| 1 | 重要 | 橙色 |
| 2 | 紧急 | 红色 |
