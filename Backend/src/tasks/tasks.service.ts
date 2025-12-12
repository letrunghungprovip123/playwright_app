import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskQueryDto } from './dto/task-query.dto';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: TaskQueryDto) {
    const {
      search,
      task_type,
      target_site_id,
      page = 1,
      pageSize = 10,
    } = query;

    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (task_type) {
      where.task_type = task_type;
    }

    if (target_site_id) {
      where.target_site_id = target_site_id;
    }

    const [items, total] = await this.prisma.$transaction([
      this.prisma.tasks.findMany({
        where,
        orderBy: { created_at: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          target_sites: true,
          site_credentials: true,
        },
      }),
      this.prisma.tasks.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async create(dto: CreateTaskDto, userId: number) {
    return this.prisma.tasks.create({
      data: {
        name: dto.name,
        task_type: 'SCRAPER',
        target_site_id: dto.target_site_id,
        start_url: dto.start_url,
        description: dto.description,
        is_active: dto.is_active ?? true,
        schedule_cron: dto.schedule_cron,
        max_items: dto.max_items,
        login_required: dto.login_required ?? false,
        site_credential_id: dto.site_credential_id,

        created_by_id: userId,
      },
    });
  }

  async findOne(id: number) {
    const task = await this.prisma.tasks.findUnique({
      where: { id },
      include: {
        target_sites: true,
        site_credentials: true,
        task_params: true,
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  async update(id: number, dto: UpdateTaskDto) {
    const existing = await this.prisma.tasks.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Task not found');

    return this.prisma.tasks.update({
      where: { id },
      data: {
        name: dto.name ?? existing.name,
        task_type: dto.task_type ?? existing.task_type,
        target_site_id: dto.target_site_id ?? existing.target_site_id,
        start_url: dto.start_url ?? existing.start_url,
        description: dto.description ?? existing.description,
        is_active: dto.is_active ?? existing.is_active,
        schedule_cron: dto.schedule_cron ?? existing.schedule_cron,
        max_items: dto.max_items ?? existing.max_items,
        login_required: dto.login_required ?? existing.login_required,
        site_credential_id:
          dto.site_credential_id ?? existing.site_credential_id,
        updated_at: new Date(),
      },
    });
  }
}
