import { ApiProperty } from '@nestjs/swagger';

export class IngestDto {
  @ApiProperty()
  url: string;
  @ApiProperty()
  html: string;
  @ApiProperty()
  instruction: string;
}
