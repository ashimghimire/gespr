import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { AppService } from './app.service';
import { IngestDto } from './typeModels/IngestDto';
import { ExtractRecord } from './entity/ExtractRecord';
import { readFileSync } from 'fs';
import * as jwt from 'jsonwebtoken';
import { AuthGuard } from '@nestjs/passport';
import { TokenDto } from './typeModels/TokenDto';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @UseGuards(AuthGuard('jwt'))
  @Post('injest')
  extract(@Body() body: IngestDto): Promise<ExtractRecord> {
    return this.appService.extract(body);
  }
  @Post('findAll')
  findAll(): Promise<ExtractRecord[]> {
    return this.appService.findAll();
  }
  @Post('/token')
  generateToken(@Body() body: TokenDto): { access_token: string } {
    const { username, password } = body;
    if (username == process.env.username && password == process.env.password) {
      const privateKey = readFileSync('config/private.key');

      const payload = {
        sub: '123', // user id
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
    } else
      return {
        access_token: 'Could not generate a token',
      };
  }
}
