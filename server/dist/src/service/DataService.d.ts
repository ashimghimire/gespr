import { ExtractRecord } from 'src/entity/ExtractRecord';
import { Repository } from 'typeorm';
export declare class DataService {
    private readonly repo;
    constructor(repo: Repository<ExtractRecord>);
    save(record: Partial<ExtractRecord>): Promise<ExtractRecord>;
    findAll(): Promise<ExtractRecord[]>;
}
