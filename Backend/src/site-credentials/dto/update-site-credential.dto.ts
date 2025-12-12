import { PartialType } from '@nestjs/mapped-types';
import { CreateSiteCredentialDto } from './create-site-credential.dto';

export class UpdateSiteCredentialDto extends PartialType(CreateSiteCredentialDto) {}
