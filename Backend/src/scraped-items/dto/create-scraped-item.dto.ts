import { IsOptional, IsString, IsNumber, IsUrl, IsInt } from 'class-validator';

export class CreateScrapedItemDto {
  @IsOptional() @IsString() external_id?: string;
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() description?: string;

  @IsOptional() @IsUrl() url?: string;
  @IsOptional() @IsUrl() image_url?: string;

  @IsOptional() @IsNumber() price?: number;
  @IsOptional() @IsString() currency?: string;
  @IsOptional() @IsNumber() rating?: number;

  @IsOptional() @IsInt() position?: number;

  @IsOptional()
  extra?: Record<string, any>;
}
