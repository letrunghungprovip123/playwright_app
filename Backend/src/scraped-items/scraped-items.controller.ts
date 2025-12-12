import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Delete,
  UseGuards,
  NotFoundException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ScrapedItemsService } from './scraped-items.service';

@UseGuards(JwtAuthGuard)
@Controller('runs/:runId/items')
export class ScrapedItemsController {
  constructor(private readonly service: ScrapedItemsService) {}

  // 🔍 Get scraped items by Run ID
  @Get()
  findAll(@Param('runId', ParseIntPipe) runId: number) {
    return this.service.findByRun(runId);
  }

  // 🗑 Delete scraped items by Run ID
  @Delete()
  remove(@Param('runId', ParseIntPipe) runId: number) {
    return this.service.removeByRun(runId);
  }
}
