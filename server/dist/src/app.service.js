"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppService = void 0;
const common_1 = require("@nestjs/common");
const openai_1 = require("openai");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const ExtractRecord_1 = require("./entity/ExtractRecord");
const TransformerService_1 = require("./service/TransformerService");
let AppService = class AppService {
    constructor(repo, transformerService) {
        this.repo = repo;
        this.transformerService = transformerService;
        this.openai = new openai_1.default({
            apiKey: process.env.OPENAI_API_KEY,
            baseURL: 'https://api.groq.com/openai/v1',
        });
    }
    async save(record) {
        const newRecord = this.repo.create(record);
        const saved = await this.repo.save(newRecord);
        console.log('Saved record:', saved);
        return saved;
    }
    async findAll() {
        return this.repo.find();
    }
    async extract(body) {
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
        const parsedFields = JSON.parse(parsedFieldsResp.choices[0].message.content.trim());
        return await this.transformerService.processHtml(html, instruction, parsedFields, url);
    }
};
exports.AppService = AppService;
exports.AppService = AppService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(ExtractRecord_1.ExtractRecord)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        TransformerService_1.TransformerService])
], AppService);
//# sourceMappingURL=app.service.js.map