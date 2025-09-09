import { ApiProperty } from '@nestjs/swagger';

export class TokenDto {
  @ApiProperty()
  username: string;
  @ApiProperty()
  password: string;
}
