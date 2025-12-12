import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateSiteCredentialDto {
  @IsString()
  @IsNotEmpty()
  label: string;

  @IsString()
  @IsNotEmpty()
  username: string;

  @IsString()
  @IsNotEmpty()
  password: string; // sẽ được mã hóa, không lưu plaintext

  @IsOptional()
  @IsString()
  note?: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
