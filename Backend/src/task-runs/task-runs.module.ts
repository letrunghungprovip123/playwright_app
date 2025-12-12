import { Module } from '@nestjs/common';
import { TaskRunsService } from './task-runs.service';
import { TaskRunsController } from './task-runs.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { PrismaService } from 'src/prisma/prisma.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { CloudinaryModule } from 'src/cloudinary/cloudinary.module';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';
import { TaskRunsGateway } from './task-runs.gateway';

@Module({
  imports : [PrismaModule,CloudinaryModule],
  controllers: [TaskRunsController],
  providers: [TaskRunsService,PrismaService,JwtAuthGuard,CloudinaryService,TaskRunsGateway],
})
export class TaskRunsModule {}
