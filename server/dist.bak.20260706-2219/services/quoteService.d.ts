export declare function getAllQuotes(): Promise<{
    id: number;
    text: string;
    createdAt: Date;
    updatedAt: Date;
    author: string;
    enabled: boolean;
}[]>;
export declare function getTodayQuote(): Promise<{
    id: number;
    text: string;
    createdAt: Date;
    updatedAt: Date;
    author: string;
    enabled: boolean;
} | {
    id: number;
    text: string;
    author: string;
}>;
export declare function createQuote(text: string, author?: string): Promise<{
    id: number;
    text: string;
    createdAt: Date;
    updatedAt: Date;
    author: string;
    enabled: boolean;
}>;
export declare function updateQuote(id: number, data: {
    text?: string;
    author?: string;
    enabled?: boolean;
}): Promise<{
    id: number;
    text: string;
    createdAt: Date;
    updatedAt: Date;
    author: string;
    enabled: boolean;
}>;
export declare function deleteQuote(id: number): Promise<{
    id: number;
    text: string;
    createdAt: Date;
    updatedAt: Date;
    author: string;
    enabled: boolean;
}>;
