import { Module } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { TasksController } from './tasks.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { PrismaService } from 'src/prisma/prisma.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@Module({
  imports : [PrismaModule],
  controllers: [TasksController],
  providers: [TasksService,PrismaService,JwtAuthGuard],
})
export class TasksModule {}
