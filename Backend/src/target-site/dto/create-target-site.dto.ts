import { IsBoolean, IsNotEmpty, IsOptional, IsString, IsUrl } from 'class-validator';

export class CreateTargetSiteDto {
  name: string;
  base_url: string;
  description?: string;
  default_login_required?: boolean;

  login_url? : string 
  login_username_selector?: string;
  login_password_selector?: string;
  login_submit_selector?: string;
  login_success_selector?: string;

  item_selector?: string;
  title_selector?: string;
  image_selector?: string;
  price_selector?: string;
  description_selector?: string;
  rating_selector?: string;
}
