import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Min,
} from 'class-validator';

export class CreateTaskDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsIn(['SCRAPE', 'TEST'])
  task_type: 'SCRAPE' | 'TEST';

  @IsInt()
  @Min(1)
  target_site_id: number;

  @IsUrl()
  @IsNotEmpty()
  start_url: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsString()
  schedule_cron?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  max_items?: number;

  @IsOptional()
  @IsBoolean()
  login_required?: boolean;

  @IsOptional()
  @IsInt()
  @Min(1)
  site_credential_id?: number;
}
