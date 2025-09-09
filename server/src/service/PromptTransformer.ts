export interface PromptTransformer {
  chunkText(text: string, chunkSize: number): String[];
  processHtml(
    html: string,
    instruction: string,
    parsed_fields: string[],
    url: string,
  );
  mergeResult(
    extractedList: Record<string, string>[],
    confidenceList: Record<string, number>[],
  ): {
    extracted: Record<string, string>[];
    confidence: Record<string, number>[];
  };
  extractJson(text: string): any;
}
