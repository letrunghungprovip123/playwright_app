import { IsIn, IsInt, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

export class TaskRunsQueryDto {
  @IsOptional()
  @IsIn(['PENDING', 'RUNNING', 'PASSED', 'FAILED', 'CANCELLED'])
  status?: 'PENDING' | 'RUNNING' | 'PASSED' | 'FAILED' | 'CANCELLED';

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  pageSize?: number = 10;
}
