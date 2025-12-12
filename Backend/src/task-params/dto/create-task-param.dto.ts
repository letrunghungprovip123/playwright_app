import { IsNotEmpty, IsString } from 'class-validator';

export class CreateTaskParamDto {
  @IsString()
  @IsNotEmpty()
  key: string;

  @IsString()
  @IsNotEmpty()
  value: string;
}
