import { PartialType } from '@nestjs/mapped-types';
import { CreateTargetSiteDto } from './create-target-site.dto';

export class UpdateTargetSiteDto extends PartialType(CreateTargetSiteDto) {}
