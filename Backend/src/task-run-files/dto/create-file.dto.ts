import { IsOptional, IsString } from 'class-validator';

export class CreateFileDto {
  @IsString()
  file_type: string;

  @IsOptional()
  @IsString()
  label?: string;
}
