import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TaskParamsService } from './task-params.service';
import { CreateTaskParamDto } from './dto/create-task-param.dto';
import { UpdateTaskParamDto } from './dto/update-task-param.dto';

@UseGuards(JwtAuthGuard)
@Controller()
export class TaskParamsController {
  constructor(private readonly service: TaskParamsService) {}

  @Get('tasks/:id/params')
  find(@Param('id', ParseIntPipe) id: number) {
    return this.service.findByTask(id);
  }

  @Post('tasks/:id/params')
  create(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateTaskParamDto,
  ) {
    return this.service.create(id, dto);
  }

  @Patch('task-params/:id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTaskParamDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete('task-params/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
