import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { TaskRunFilesService } from './task-run-files.service';
import { CreateFileDto } from './dto/create-file.dto';

@UseGuards(JwtAuthGuard)
@Controller('runs/:runId/files')
export class TaskRunFilesController {
  constructor(private readonly service: TaskRunFilesService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  upload(
    @Param('runId', ParseIntPipe) runId: number,
    @Body() dto: CreateFileDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.service.save(runId, dto, file);
  }

  @Get()
  findFiles(@Param('runId', ParseIntPipe) runId: number) {
    return this.service.findByRun(runId);
  }

  @Delete()
  deleteFiles(@Param('runId', ParseIntPipe) runId: number) {
    return this.service.removeByRun(runId);
  }
}
