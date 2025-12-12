import { Module } from '@nestjs/common';
import { TaskRunFilesService } from './task-run-files.service';
import { TaskRunFilesController } from './task-run-files.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { CloudinaryModule } from 'src/cloudinary/cloudinary.module';
import { PrismaService } from 'src/prisma/prisma.service';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';
import { JwtStrategy } from 'src/strategy/jwt.strategy';

@Module({
  imports : [PrismaModule,CloudinaryModule],
  controllers: [TaskRunFilesController],
  providers: [TaskRunFilesService,PrismaService,CloudinaryService,JwtStrategy],
})
export class TaskRunFilesModule {}
