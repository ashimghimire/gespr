import { Injectable } from '@nestjs/common';
import { PromptTransformer } from './PromptTransformer';
import { DataService } from './DataService';
import OpenAI from 'openai';
import { v4 as uuidv4 } from 'uuid';
import { ConfidenceInfo } from 'src/typeModels/ResultTypes';

@Injectable()
export class TransformerService implements PromptTransformer {
  private openai: OpenAI;

  constructor(private readonly dataService: DataService) {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: 'https://api.groq.com/openai/v1', // from environment
    });
  }

  chunkText(text: string, chunkSize: number): String[] {
    const chunks = [];
    for (let i = 0; i < text.length; i += chunkSize) {
      chunks.push(text.slice(i, i + chunkSize));
    }
    return chunks;
  }

  async processHtml(
    html: string,
    instruction: string,
    parsed_fields: string[],
    url: string,
  ) {
    const chunks = this.chunkText(html, 4000);

    const allExtracted = [];
    const allConfidence = [];

    for (const chunk of chunks) {
      const extractPrompt = `
            You are an expert data extractor.
            HTML (chunk):
            ${chunk}

            Instruction: ${instruction}

            Return JSON object with these fields: ${JSON.stringify(parsed_fields)}.
            Also include a confidence score (0-1) for each value.
            Do not explain anything just give the result in format below, do not quote them just pure json
            Format:
            {
            "extracted": [{
                "field_name": "value"
            }],
            "confidence": [{
                "field_name": float
            }]
            }
            Do not add \`\`\` in before and after make a clean json only. Dont write anything just give me your json response only.
            `;

      const extractResp = await this.openai.chat.completions.create({
        model: 'meta-llama/llama-4-scout-17b-16e-instruct',
        messages: [{ role: 'user', content: extractPrompt }],
      });
      // console.log(extractResp.choices[0].message.content);
      try {
        const extractData = this.extractJson(
          extractResp.choices[0].message.content.trim(),
        );
        console.log(extractData);

        allExtracted.push(extractData.extracted);
        allConfidence.push(extractData.confidence);
      } catch (e) {
        console.log(e);
      }
    }

    // Combine results into one record

    const merged = this.mergeResult(allExtracted, allConfidence);

    const result: Record<string, ConfidenceInfo> = {};

    merged.confidence.forEach((obj, index) => {
      const key = Object.keys(obj)[0];
      const value = obj[key];

      if (!result[key] || value > result[key].max) {
        result[key] = { max: value, indexes: [index] };
      } else if (value === result[key].max) {
        result[key].indexes.push(index);
      }
    });

    const extracted = {};

    Object.entries(result).forEach(([key, { indexes }]) => {
      extracted[key] = indexes
        .map((i) => merged.extracted[i][key])
        .filter((v) => v !== null);
    });

    const confidence = Object.entries(result).reduce<Record<string, number>>(
      (acc, [key, value]) => {
        acc[key] = value.max;
        return acc;
      },
      {},
    );

    const record = {
      id: uuidv4(),
      url: url,
      instruction,
      parsed_fields: parsed_fields,
      extracted: extracted,
      confidence: confidence,
    };

    await this.dataService.save(record);
    return record;
  }

  mergeResult(
    extractedList: Record<string, string>[],
    confidenceList: Record<string, number>[],
  ) {
    return {
      extracted: ([] as Record<string, string>[]).concat(...extractedList),
      confidence: ([] as Record<string, number>[]).concat(...confidenceList),
    };
  }

  extractJson(text: string) {
    // Remove extra text before/after JSON
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error('No JSON object found');

    let jsonStr = match[0].trim();
    jsonStr = jsonStr.replace(/}\s*{/g, '},{');

    const openBrackets = (jsonStr.match(/\[/g) || []).length;
    const closeBrackets = (jsonStr.match(/\]/g) || []).length;
    if (openBrackets > closeBrackets) {
      jsonStr += ']'.repeat(openBrackets - closeBrackets);
    }

    const openBraces = (jsonStr.match(/\{/g) || []).length;
    const closeBraces = (jsonStr.match(/\}/g) || []).length;
    if (openBraces > closeBraces) {
      jsonStr += '}'.repeat(openBraces - closeBraces);
    }
    console.log(jsonStr);
    try {
      return JSON.parse(jsonStr);
    } catch (err) {
      console.error('Failed to parse repaired JSON:', jsonStr);
    }
  }
}
