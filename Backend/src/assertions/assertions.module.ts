import { Module } from '@nestjs/common';
import { AssertionsService } from './assertions.service';
import { AssertionsController } from './assertions.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { PrismaService } from 'src/prisma/prisma.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@Module({
  imports : [PrismaModule],
  controllers: [AssertionsController],
  providers: [AssertionsService,PrismaService,JwtAuthGuard],
})
export class AssertionsModule {}
