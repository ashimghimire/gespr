import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ExtractRecord } from 'src/entity/ExtractRecord';
import { Repository } from 'typeorm';

@Injectable()
export class DataService {
  constructor(
    @InjectRepository(ExtractRecord)
    private readonly repo: Repository<ExtractRecord>,
  ) {}
  async save(record: Partial<ExtractRecord>) {
    const newRecord = this.repo.create(record);
    const saved = await this.repo.save(newRecord);
    console.log('Saved record:', saved);
    return saved;
  }

  async findAll(): Promise<ExtractRecord[]> {
    return this.repo.find();
  }
}
