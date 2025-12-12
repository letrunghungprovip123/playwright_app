import { IsOptional, IsString } from 'class-validator';

export class CreateTaskRunDto {
  @IsOptional()
  @IsString()
  environment?: string; // ví dụ: "staging", "prod", "local"
}
