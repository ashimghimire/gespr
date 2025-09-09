import { IngestDto } from './typeModels/IngestDto';
import { Repository } from 'typeorm';
import { ExtractRecord } from './entity/ExtractRecord';
import { TransformerService } from './service/TransformerService';
export declare class AppService {
    private readonly repo;
    private transformerService;
    private openai;
    constructor(repo: Repository<ExtractRecord>, transformerService: TransformerService);
    save(record: Partial<ExtractRecord>): Promise<ExtractRecord>;
    findAll(): Promise<ExtractRecord[]>;
    extract(body: IngestDto): Promise<ExtractRecord>;
}
