import { Module } from '@nestjs/common';
import { ScrapedItemsService } from './scraped-items.service';
import { ScrapedItemsController } from './scraped-items.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  imports : [PrismaModule],
  controllers: [ScrapedItemsController],
  providers: [ScrapedItemsService,JwtAuthGuard,PrismaService],
})
export class ScrapedItemsModule {}
