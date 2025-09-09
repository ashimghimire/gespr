import { PromptTransformer } from './PromptTransformer';
import { DataService } from './DataService';
export declare class TransformerService implements PromptTransformer {
    private readonly dataService;
    private openai;
    constructor(dataService: DataService);
    chunkText(text: string, chunkSize: number): String[];
    processHtml(html: string, instruction: string, parsed_fields: string[], url: string): Promise<{
        id: any;
        url: string;
        instruction: string;
        parsed_fields: string[];
        extracted: {};
        confidence: Record<string, number>;
    }>;
    mergeResult(extractedList: Record<string, string>[], confidenceList: Record<string, number>[]): {
        extracted: Record<string, string>[];
        confidence: Record<string, number>[];
    };
    extractJson(text: string): any;
}
