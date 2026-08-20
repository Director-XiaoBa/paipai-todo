export declare function signAccessToken(userId: number, isAdmin?: boolean): string;
export declare function signRefreshToken(userId: number): string;
export declare function verifyAccessToken(token: string): {
    userId: number;
    isAdmin: boolean;
};
export declare function verifyRefreshToken(token: string): {
    userId: number;
};
