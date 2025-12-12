import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTargetSiteDto } from './dto/create-target-site.dto';
import { UpdateTargetSiteDto } from './dto/update-target-site.dto';

@Injectable()
export class TargetSiteService {
  constructor(private prisma: PrismaService) {}

  async findAll(search?: string) {
    const target_site = await this.prisma.target_sites.findMany({
      where: search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { base_url: { contains: search, mode: 'insensitive' } },
            ],
          }
        : undefined,
      orderBy: { created_at: 'desc' },
    });
    return target_site;
  }

  async create(dto: CreateTargetSiteDto, userId: number) {
    return this.prisma.target_sites.create({
      data: {
        name: dto.name,
        base_url: dto.base_url,
        description: dto.description,
        default_login_required: dto.default_login_required ?? false,
        created_by_id: userId,

        // 🔐 LOGIN selectors
        login_url : dto.login_url,
        login_username_selector: dto.login_username_selector,
        login_password_selector: dto.login_password_selector,
        login_submit_selector: dto.login_submit_selector,
        login_success_selector: dto.login_success_selector,

        // 🛒 SCRAPING selectors
        item_selector: dto.item_selector,
        title_selector: dto.title_selector,
        image_selector: dto.image_selector,
        price_selector: dto.price_selector,
        description_selector: dto.description_selector,
        rating_selector: dto.rating_selector,
      },
    });
  }

  async findOne(id: number) {
    const site = await this.prisma.target_sites.findUnique({
      where: { id },
      include: {
        // có thể include nhẹ để show thống kê
        // _count: { select: { tasks: true, site_credentials: true } },
      } as any,
    });

    if (!site) {
      throw new NotFoundException('Target site not found');
    }
    return site;
  }

  async update(id: number, dto: UpdateTargetSiteDto, userId: number) {
    const existing = await this.prisma.target_sites.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Target site not found');
    }

    // Nếu muốn chỉ owner được sửa:
    // if (existing.created_by_id !== userId) {
    //   throw new ForbiddenException('You are not allowed to update this site');
    // }

    return this.prisma.target_sites.update({
      where: { id },
      data: {
        name: dto.name ?? existing.name,
        base_url: dto.base_url ?? existing.base_url,
        default_login_required:
          dto.default_login_required ?? existing.default_login_required,
        description: dto.description ?? existing.description,
        updated_at: new Date(),
      },
    });
  }

  async remove(id: number, userId: number) {
    const existing = await this.prisma.target_sites.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Target site not found');
    }

    // Nếu muốn check quyền:
    // if (existing.created_by_id !== userId) {
    //   throw new ForbiddenException('You are not allowed to delete this site');
    // }

    await this.prisma.target_sites.delete({
      where: { id },
    });

    return { success: true };
  }
}
