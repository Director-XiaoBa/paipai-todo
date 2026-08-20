"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const auth_1 = __importDefault(require("./routes/auth"));
const tasks_1 = __importDefault(require("./routes/tasks"));
const __1 = __importDefault(require("./routes/\u5206\u7C7B"));
const __2 = __importDefault(require("./routes/\u7EDF\u8BA1"));
const ____1 = require("./middleware/\u9519\u8BEF\u5904\u7406");
const __3 = __importDefault(require("./routes/\u8BED\u5F55"));
const __4 = __importDefault(require("./routes/\u914D\u7F6E"));
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// 路由
app.use('/api/auth', auth_1.default);
app.use('/api/tasks', tasks_1.default);
app.use('/api/categories', __1.default);
app.use('/api/stats', __2.default);
app.use('/api/quotes', __3.default);
app.use('/api/config', __4.default);
// 全局错误处理
app.use(____1.errorHandler);
exports.default = app;
