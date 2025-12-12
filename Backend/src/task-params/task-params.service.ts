import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskParamDto } from './dto/create-task-param.dto';
import { UpdateTaskParamDto } from './dto/update-task-param.dto';

@Injectable()
export class TaskParamsService {
  constructor(private prisma: PrismaService) {}

  async findByTask(taskId: number) {
    return this.prisma.task_params.findMany({
      where: { task_id: taskId },
      orderBy: { created_at: 'desc' },
    });
  }

  async create(taskId: number, dto: CreateTaskParamDto) {
    try {
      return await this.prisma.task_params.create({
        data: {
          task_id: taskId,
          key: dto.key,
          value: dto.value,
        },
      });
    } catch (e: any) {
      if (e.code === 'P2002') {
        throw new ConflictException('Param key already exists for this task');
      }
      throw e;
    }
  }

  async update(id: number, dto: UpdateTaskParamDto) {
    const exists = await this.prisma.task_params.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Param not found');

    return this.prisma.task_params.update({
      where: { id },
      data: { value: dto.value ?? exists.value },
    });
  }

  async remove(id: number) {
    const exists = await this.prisma.task_params.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Param not found');

    await this.prisma.task_params.delete({ where: { id } });
    return { success: true };
  }
}
