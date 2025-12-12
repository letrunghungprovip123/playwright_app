import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TaskRunsService } from './task-runs.service';
import { TaskRunsQueryDto } from './dto/task-runs-query.dto';

@UseGuards(JwtAuthGuard)
@Controller('runs')
export class TaskRunsController {
  constructor(private readonly runService: TaskRunsService) {}

  // 🧨 Trigger run (Playwright)
  @Post('/task/:taskId')
  trigger(
    @Param('taskId', ParseIntPipe) taskId: number,
    @Req() req: any,
  ) {
    const userId = req.user.id;
    return this.runService.triggerRun(taskId, userId);
  }

  // ⛔ Cancel run
  @Post('/:id/cancel')
  cancel(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    const userId = req.user.id;
    return this.runService.cancelRun(id);
  }

  // 📜 Run history list
  @Get('/task/:taskId')
  findByTask(
    @Param('taskId', ParseIntPipe) taskId: number,
    @Query() query: TaskRunsQueryDto,
  ) {
    return this.runService.findByTask(taskId, query);
  }

  // 🔍 Run detail
  @Get('/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.runService.findOne(id);
  }
}
