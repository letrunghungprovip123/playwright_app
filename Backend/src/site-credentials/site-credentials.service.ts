import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSiteCredentialDto } from './dto/create-site-credential.dto';
import { UpdateSiteCredentialDto } from './dto/update-site-credential.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class SiteCredentialsService {
  constructor(private prisma: PrismaService) {}

  async findBySite(targetSiteId: number) {
    return this.prisma.site_credentials.findMany({
      where: { target_site_id: targetSiteId },
      select: {
        id: true,
        label: true,
        username: true,
        is_active: true,
        note: true,
        created_at: true,
        updated_at: true,
        // Không trả password
      },
      orderBy: { created_at: 'desc' },
    });
  }

  async findLoginAttempt(id: number) {
    return this.prisma.login_attempts.findMany({
      where: {
        task_run_id: id,
      },
      include: {
        credential: true,
      },
    });
  }

  async create(targetSiteId: number, dto: CreateSiteCredentialDto) {
    return this.prisma.site_credentials.create({
      data: {
        target_site_id: targetSiteId,
        label: dto.label,
        username: dto.username,
        password_encrypted: dto.password,
        note: dto.note,
        is_active: dto.is_active ?? true,
      },
    });
  }

  async update(id: number, dto: UpdateSiteCredentialDto) {
    const existing = await this.prisma.site_credentials.findUnique({
      where: { id },
    });
    if (!existing) throw new NotFoundException('Credential not found');

    return this.prisma.site_credentials.update({
      where: { id },
      data: {
        label: dto.label ?? existing.label,
        username: dto.username ?? existing.username,
        password_encrypted: dto.password,
        note: dto.note ?? existing.note,
        is_active: dto.is_active ?? existing.is_active,
        updated_at: new Date(),
      },
    });
  }

  async remove(id: number) {
    const existing = await this.prisma.site_credentials.findUnique({
      where: { id },
    });
    if (!existing) throw new NotFoundException('Credential not found');

    await this.prisma.site_credentials.delete({ where: { id } });

    return { success: true };
  }
}
