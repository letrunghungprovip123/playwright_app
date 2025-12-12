import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { CreateFileDto } from './dto/create-file.dto';

@Injectable()
export class TaskRunFilesService {
  constructor(
    private prisma: PrismaService,
    private cloudinary: CloudinaryService,
  ) {}

  async save(runId: number, dto: CreateFileDto, file: Express.Multer.File) {
    const run = await this.prisma.task_runs.findUnique({
      where: { id: runId },
    });
    if (!run) throw new NotFoundException('Run not found');

    try {
      const uploaded = await this.cloudinary.uploadImage(file); // auto type

      return this.prisma.task_run_files.create({
        data: {
          task_run_id: runId,
          file_type: dto.file_type ?? 'unknown',
          label: dto.label ?? file.originalname,
          storage_path: uploaded.secure_url,
          mime_type: file.mimetype ?? 'application/octet-stream',
          file_size_bytes: Number(uploaded.bytes) ?? file.size,
        },
      });
    } catch (error: any) {
      throw new Error(`Upload failed: ${error.message}`);
    }
  }

  async findByRun(runId: number) {
    return this.prisma.task_run_files.findMany({
      where: { task_run_id: runId },
      orderBy: { created_at: 'desc' },
    });
  }

  async removeByRun(runId: number) {
    await this.prisma.task_run_files.deleteMany({
      where: { task_run_id: runId },
    });

    return { success: true };
  }
}
