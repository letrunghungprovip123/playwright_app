import { Module } from '@nestjs/common';
import { TargetSiteService } from './target-site.service';
import { TargetSiteController } from './target-site.controller';
import { Prisma } from '@prisma/client';
import { PrismaModule } from 'src/prisma/prisma.module';
import { PrismaService } from 'src/prisma/prisma.service';
import { JwtStrategy } from 'src/strategy/jwt.strategy';

@Module({
  imports : [PrismaModule],
  controllers: [TargetSiteController],
  providers: [TargetSiteService,PrismaService,JwtStrategy],
})
export class TargetSiteModule {}
