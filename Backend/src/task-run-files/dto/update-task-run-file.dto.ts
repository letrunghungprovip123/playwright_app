import { PartialType } from '@nestjs/mapped-types';
import { CreateTaskRunFileDto } from './create-task-run-file.dto';

export class UpdateTaskRunFileDto extends PartialType(CreateTaskRunFileDto) {}
