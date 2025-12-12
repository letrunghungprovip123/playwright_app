import {
  Body, Controller, Delete, Get, Param,
  ParseIntPipe, Patch, Post, UseGuards
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AssertionsService } from './assertions.service';
import { CreateAssertionDto } from './dto/create-assertion.dto';
import { UpdateAssertionDto } from './dto/update-assertion.dto';

@UseGuards(JwtAuthGuard)
@Controller('tasks/:taskId/assertions')
export class AssertionsController {
  constructor(private readonly service: AssertionsService) {}

  @Post()
  create(
    @Param('taskId', ParseIntPipe) taskId: number,
    @Body() dto: CreateAssertionDto,
  ) {
    return this.service.create(taskId, dto);
  }

  @Get()
  findAll(@Param('taskId', ParseIntPipe) taskId: number) {
    return this.service.findAll(taskId);
  }


  @Get(':run_id')
  findTestAssertions(
    @Param('run_id',ParseIntPipe) taskRunId : number
  ){
    return this.service.findTest(taskRunId);
  }

  @Patch('/:id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAssertionDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete('/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
