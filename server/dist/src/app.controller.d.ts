import { AppService } from './app.service';
import { IngestDto } from './typeModels/IngestDto';
import { ExtractRecord } from './entity/ExtractRecord';
import { TokenDto } from './typeModels/TokenDto';
export declare class AppController {
    private readonly appService;
    constructor(appService: AppService);
    extract(body: IngestDto): Promise<ExtractRecord>;
    findAll(): Promise<ExtractRecord[]>;
    generateToken(body: TokenDto): {
        access_token: string;
    };
}
