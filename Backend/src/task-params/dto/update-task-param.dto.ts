import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class UpdateTaskParamDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  value?: string;
}
