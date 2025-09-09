import { Repository } from 'typeorm';
import { TransformerService } from './TransformerService'; // adjust path
import { Test, TestingModule } from '@nestjs/testing';
import { ExtractRecord } from 'src/entity/ExtractRecord';
import { DataService } from './DataService';
import { getRepositoryToken } from '@nestjs/typeorm';

describe('extractJson', () => {
  let service: TransformerService;
  let dataService: DataService;
  let repo: Repository<ExtractRecord>;
  process.env.OPENAI_API_KEY = 'test_api_key';
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransformerService,
        DataService,
        {
          provide: getRepositoryToken(ExtractRecord),
          useClass: Repository, // mock the TypeORM repository
        },
      ],
    }).compile();
    service = module.get<TransformerService>(TransformerService);
  });

  it('should parse a clean JSON string', () => {
    const text = `Here is JSON $$ ˜~'': \`\`\` {"name":"Ashim","age":25} \`\`\` it has the json part`;
    const result = service.extractJson(text);
    expect(result).toEqual({ name: 'Ashim', age: 25 });
  });

  it('should throw if no JSON found', () => {
    const text = 'This string has no JSON';
    expect(() => service.extractJson(text)).toThrowError(
      'No JSON object found',
    );
  });
});
