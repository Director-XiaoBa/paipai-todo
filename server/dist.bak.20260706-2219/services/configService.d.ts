export declare function getConfig(key: string): Promise<string | null>;
export declare function setConfig(key: string, value: string): Promise<{
    key: string;
    value: string;
}>;
