export declare class ExtractRecord {
    id: string;
    url: string;
    instruction: string;
    parsed_fields: string[];
    extracted: Record<string, string>;
    confidence: Record<string, number>;
}
