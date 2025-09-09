import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';
import { ExtractRecord } from './entity/ExtractRecord';
import { ConfigModule } from '@nestjs/config';
import { TransformerService } from './service/TransformerService';
import { DataService } from './service/DataService';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: join(__dirname, '/', 'p.sqlite'),
      entities: [ExtractRecord],
      synchronize: true,
    }),
    TypeOrmModule.forFeature([ExtractRecord]),
    AuthModule,
  ],
  controllers: [AppController],
  providers: [AppService, DataService, TransformerService],
})
export class AppModule {}
