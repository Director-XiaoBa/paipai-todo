export interface CreateTaskInput {
    userId: number;
    categoryId: number;
    text: string;
    priority?: number;
    dueDate?: string | null;
    followUp?: string | null;
}
export interface ListTasksQuery {
    userId: number;
    categoryId?: number;
    priority?: number;
    view?: string;
    keyword?: string;
}
export declare function listTasks(query: ListTasksQuery): Promise<({
    subtasks: {
        id: number;
        text: string;
        createdAt: Date;
        sortOrder: number;
        done: boolean;
        deletedAt: Date | null;
        taskId: number;
    }[];
} & {
    userId: number;
    id: number;
    text: string;
    createdAt: Date;
    sortOrder: number;
    categoryId: number;
    priority: number;
    done: boolean;
    isPinned: boolean;
    followUp: string | null;
    dueDate: Date | null;
    deletedAt: Date | null;
    permanentlyDeletedAt: Date | null;
    updatedAt: Date;
})[]>;
export declare function createTask(input: CreateTaskInput): Promise<{
    subtasks: {
        id: number;
        text: string;
        createdAt: Date;
        sortOrder: number;
        done: boolean;
        deletedAt: Date | null;
        taskId: number;
    }[];
} & {
    userId: number;
    id: number;
    text: string;
    createdAt: Date;
    sortOrder: number;
    categoryId: number;
    priority: number;
    done: boolean;
    isPinned: boolean;
    followUp: string | null;
    dueDate: Date | null;
    deletedAt: Date | null;
    permanentlyDeletedAt: Date | null;
    updatedAt: Date;
}>;
export declare function updateTask(taskId: number, userId: number, data: any): Promise<{
    subtasks: {
        id: number;
        text: string;
        createdAt: Date;
        sortOrder: number;
        done: boolean;
        deletedAt: Date | null;
        taskId: number;
    }[];
} & {
    userId: number;
    id: number;
    text: string;
    createdAt: Date;
    sortOrder: number;
    categoryId: number;
    priority: number;
    done: boolean;
    isPinned: boolean;
    followUp: string | null;
    dueDate: Date | null;
    deletedAt: Date | null;
    permanentlyDeletedAt: Date | null;
    updatedAt: Date;
}>;
export declare function deleteTask(taskId: number, userId: number): Promise<void>;
export declare function listTrash(userId: number): Promise<({
    subtasks: {
        id: number;
        text: string;
        createdAt: Date;
        sortOrder: number;
        done: boolean;
        deletedAt: Date | null;
        taskId: number;
    }[];
} & {
    userId: number;
    id: number;
    text: string;
    createdAt: Date;
    sortOrder: number;
    categoryId: number;
    priority: number;
    done: boolean;
    isPinned: boolean;
    followUp: string | null;
    dueDate: Date | null;
    deletedAt: Date | null;
    permanentlyDeletedAt: Date | null;
    updatedAt: Date;
})[]>;
export declare function restoreTask(taskId: number, userId: number): Promise<{
    userId: number;
    id: number;
    text: string;
    createdAt: Date;
    sortOrder: number;
    categoryId: number;
    priority: number;
    done: boolean;
    isPinned: boolean;
    followUp: string | null;
    dueDate: Date | null;
    deletedAt: Date | null;
    permanentlyDeletedAt: Date | null;
    updatedAt: Date;
}>;
export declare function permanentDeleteTask(taskId: number, userId: number): Promise<void>;
export declare function emptyTrash(userId: number): Promise<number>;
export declare function batchUpdateTasks(userId: number, taskIds: number[], data: {
    done?: boolean;
    categoryId?: number;
}): Promise<number>;
export declare function batchDeleteTasks(userId: number, taskIds: number[]): Promise<number>;
export declare function reorderTasks(userId: number, items: {
    id: number;
    sortOrder: number;
}[]): Promise<void>;
export declare function getStats(userId: number): Promise<{
    total: number;
    done: number;
    todayTotal: number;
    todayDone: number;
    categories: {
        id: number;
        name: string;
        total: number;
        done: number;
    }[];
}>;
export declare function addSubtask(taskId: number, userId: number, text: string): Promise<{
    id: number;
    text: string;
    createdAt: Date;
    sortOrder: number;
    done: boolean;
    deletedAt: Date | null;
    taskId: number;
}>;
export declare function updateSubtask(taskId: number, subId: number, userId: number, data: {
    done?: boolean;
    text?: string;
}): Promise<{
    id: number;
    text: string;
    createdAt: Date;
    sortOrder: number;
    done: boolean;
    deletedAt: Date | null;
    taskId: number;
}>;
export declare function deleteSubtask(taskId: number, subId: number, userId: number): Promise<void>;
