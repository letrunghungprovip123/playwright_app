import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAssertionDto } from './dto/create-assertion.dto';
import { UpdateAssertionDto } from './dto/update-assertion.dto';

@Injectable()
export class AssertionsService {
  constructor(private prisma: PrismaService) {}

  async create(taskId: number, dto: CreateAssertionDto) {
    const task = await this.prisma.tasks.findUnique({ where: { id: taskId } });
    if (!task) throw new NotFoundException('Task not found');

    return this.prisma.task_assertions.create({
      data: {
        task_id: taskId,
        type: dto.type,
        selector: dto.selector,
        expected: dto.expected,
      },
    });
  }

  async findAll(taskId: number) {
    return await this.prisma.task_assertions.findMany({
      where: { task_id: taskId },
    });
  }

  async findTest(taskRunId: number) {
    return await this.prisma.test_assertions.findFirst({
      where: { task_run_id: taskRunId },
    });
  }

  async update(id: number, dto: UpdateAssertionDto) {
    return this.prisma.task_assertions.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: number) {
    await this.prisma.task_assertions.delete({
      where: { id },
    });
    return { success: true };
  }
}
