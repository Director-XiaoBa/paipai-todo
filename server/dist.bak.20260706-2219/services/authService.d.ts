export declare function generateCaptcha(): Promise<{
    token: string;
    svg: string;
}>;
export declare function verifyCaptcha(token: string, text: string): Promise<boolean>;
export declare function ensureDefaultCategories(userId: number): Promise<void>;
export declare function register(username: string, password: string): Promise<{
    user: {
        id: number;
        username: string;
        isAdmin: boolean;
    };
    accessToken: string;
    refreshToken: string;
}>;
export declare function login(username: string, password: string): Promise<{
    user: {
        id: number;
        username: string;
        isAdmin: boolean;
    };
    accessToken: string;
    refreshToken: string;
}>;
export declare function refreshTokens(token: string): {
    accessToken: string;
    refreshToken: string;
};
