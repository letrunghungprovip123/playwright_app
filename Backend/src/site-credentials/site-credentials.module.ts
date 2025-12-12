import { Module } from '@nestjs/common';
import { SiteCredentialsService } from './site-credentials.service';
import { SiteCredentialsController } from './site-credentials.controller';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { PrismaModule } from 'src/prisma/prisma.module';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  imports : [PrismaModule],
  controllers: [SiteCredentialsController],
  providers: [SiteCredentialsService,JwtAuthGuard,PrismaService],
})
export class SiteCredentialsModule {}
