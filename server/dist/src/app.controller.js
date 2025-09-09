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
exports.AppController = void 0;
const common_1 = require("@nestjs/common");
const app_service_1 = require("./app.service");
const IngestDto_1 = require("./typeModels/IngestDto");
const fs_1 = require("fs");
const jwt = require("jsonwebtoken");
const passport_1 = require("@nestjs/passport");
const TokenDto_1 = require("./typeModels/TokenDto");
let AppController = class AppController {
    constructor(appService) {
        this.appService = appService;
    }
    extract(body) {
        return this.appService.extract(body);
    }
    findAll() {
        return this.appService.findAll();
    }
    generateToken(body) {
        const { username, password } = body;
        if (username == process.env.username && password == process.env.password) {
            const privateKey = (0, fs_1.readFileSync)('config/private.key');
            const payload = {
                sub: '123',
                username: 'alice',
                roles: ['admin'],
            };
            const token = jwt.sign(payload, privateKey, {
                algorithm: 'RS256',
                expiresIn: '1h',
            });
            return {
                access_token: token,
            };
        }
        else
            return {
                access_token: 'Could not generate a token',
            };
    }
};
exports.AppController = AppController;
__decorate([
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt')),
    (0, common_1.Post)('injest'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [IngestDto_1.IngestDto]),
    __metadata("design:returntype", Promise)
], AppController.prototype, "extract", null);
__decorate([
    (0, common_1.Post)('findAll'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AppController.prototype, "findAll", null);
__decorate([
    (0, common_1.Post)('/token'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [TokenDto_1.TokenDto]),
    __metadata("design:returntype", Object)
], AppController.prototype, "generateToken", null);
exports.AppController = AppController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [app_service_1.AppService])
], AppController);
//# sourceMappingURL=app.controller.js.map