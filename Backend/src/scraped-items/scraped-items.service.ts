import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ScrapedItemsService {
  constructor(private prisma: PrismaService) {}

  async validateRun(runId: number) {
    const run = await this.prisma.task_runs.findUnique({
      where: { id: runId },
    });
    if (!run) throw new NotFoundException('Run not found');
  }

  // 📌 Get all extracted items
  async findByRun(runId: number) {
    await this.validateRun(runId);

    return this.prisma.scraped_items.findMany({
      where: { task_run_id: runId },
      orderBy: { collected_at: 'asc' },
    });
  }

  // ❌ remove by run → correct flow cho developer
  async removeByRun(runId: number) {
    await this.validateRun(runId);

    await this.prisma.scraped_items.deleteMany({
      where: { task_run_id: runId },
    });
    return { success: true };
  }
}
