import { Module } from '@nestjs/common';
import { TaskParamsService } from './task-params.service';
import { TaskParamsController } from './task-params.controller';
import { Prisma } from '@prisma/client';
import { PrismaModule } from 'src/prisma/prisma.module';
import { PrismaService } from 'src/prisma/prisma.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@Module({
  imports : [PrismaModule],
  controllers: [TaskParamsController],
  providers: [TaskParamsService,PrismaService,JwtAuthGuard],
})
export class TaskParamsModule {}
