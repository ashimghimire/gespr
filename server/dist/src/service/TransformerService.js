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
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransformerService = void 0;
const common_1 = require("@nestjs/common");
const DataService_1 = require("./DataService");
const openai_1 = require("openai");
const uuid_1 = require("uuid");
let TransformerService = class TransformerService {
    constructor(dataService) {
        this.dataService = dataService;
        this.openai = new openai_1.default({
            apiKey: process.env.OPENAI_API_KEY,
            baseURL: 'https://api.groq.com/openai/v1',
        });
    }
    chunkText(text, chunkSize) {
        const chunks = [];
        for (let i = 0; i < text.length; i += chunkSize) {
            chunks.push(text.slice(i, i + chunkSize));
        }
        return chunks;
    }
    async processHtml(html, instruction, parsed_fields, url) {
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
            try {
                const extractData = this.extractJson(extractResp.choices[0].message.content.trim());
                console.log(extractData);
                allExtracted.push(extractData.extracted);
                allConfidence.push(extractData.confidence);
            }
            catch (e) {
                console.log(e);
            }
        }
        const merged = this.mergeResult(allExtracted, allConfidence);
        const result = {};
        merged.confidence.forEach((obj, index) => {
            const key = Object.keys(obj)[0];
            const value = obj[key];
            if (!result[key] || value > result[key].max) {
                result[key] = { max: value, indexes: [index] };
            }
            else if (value === result[key].max) {
                result[key].indexes.push(index);
            }
        });
        const extracted = {};
        Object.entries(result).forEach(([key, { indexes }]) => {
            extracted[key] = indexes
                .map((i) => merged.extracted[i][key])
                .filter((v) => v !== null);
        });
        const confidence = Object.entries(result).reduce((acc, [key, value]) => {
            acc[key] = value.max;
            return acc;
        }, {});
        const record = {
            id: (0, uuid_1.v4)(),
            url: url,
            instruction,
            parsed_fields: parsed_fields,
            extracted: extracted,
            confidence: confidence,
        };
        await this.dataService.save(record);
        return record;
    }
    mergeResult(extractedList, confidenceList) {
        return {
            extracted: [].concat(...extractedList),
            confidence: [].concat(...confidenceList),
        };
    }
    extractJson(text) {
        const match = text.match(/\{[\s\S]*\}/);
        if (!match)
            throw new Error('No JSON object found');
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
        }
        catch (err) {
            console.error('Failed to parse repaired JSON:', jsonStr);
        }
    }
};
exports.TransformerService = TransformerService;
exports.TransformerService = TransformerService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [DataService_1.DataService])
], TransformerService);
//# sourceMappingURL=TransformerService.js.map