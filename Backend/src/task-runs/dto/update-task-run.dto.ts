import { PartialType } from '@nestjs/mapped-types';
import { CreateTaskRunDto } from './create-task-run.dto';

export class UpdateTaskRunDto extends PartialType(CreateTaskRunDto) {}
