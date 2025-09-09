import { Injectable } from '@nestjs/common';
import OpenAI from 'openai';
import { IngestDto } from './typeModels/IngestDto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ExtractRecord } from './entity/ExtractRecord';
import { TransformerService } from './service/TransformerService';

@Injectable()
export class AppService {
  private openai: OpenAI;

  constructor(
    @InjectRepository(ExtractRecord)
    private readonly repo: Repository<ExtractRecord>,
    private transformerService: TransformerService,
  ) {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: 'https://api.groq.com/openai/v1', // from environment
    });
  }

  async save(record: Partial<ExtractRecord>) {
    const newRecord = this.repo.create(record);
    const saved = await this.repo.save(newRecord);
    console.log('Saved record:', saved);
    return saved;
  }

  async findAll(): Promise<ExtractRecord[]> {
    return this.repo.find();
  }

  async extract(body: IngestDto): Promise<ExtractRecord> {
    const { url, html, instruction } = body;

    const parseFieldsPrompt = `
    Extract field names from the instruction:
    Instruction: "${instruction}"
    Return JSON array of field names only.Do not explain, just give one json array only in response.
    Just give me a clean json without any other characters. You do not need to write any other words.
    `;

    const parsedFieldsResp = await this.openai.chat.completions.create({
      model: 'meta-llama/llama-4-scout-17b-16e-instruct',
      messages: [{ role: 'user', content: parseFieldsPrompt }],
    });

    const parsedFields = JSON.parse(
      parsedFieldsResp.choices[0].message.content.trim(),
    );

    return await this.transformerService.processHtml(
      html,
      instruction,
      parsedFields,
      url,
    );
  }
}
