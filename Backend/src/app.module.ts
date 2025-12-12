import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { PrismaService } from './prisma/prisma.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { TargetSiteModule } from './target-site/target-site.module';
import { SiteCredentialsModule } from './site-credentials/site-credentials.module';
import { TasksModule } from './tasks/tasks.module';
import { TaskParamsModule } from './task-params/task-params.module';
import { TaskRunsModule } from './task-runs/task-runs.module';
import { ScrapedItemsModule } from './scraped-items/scraped-items.module';
import { CloudinaryService } from './cloudinary/cloudinary.service';
import { CloudinaryModule } from './cloudinary/cloudinary.module';
import { TaskRunFilesModule } from './task-run-files/task-run-files.module';
import { AssertionsModule } from './assertions/assertions.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    TargetSiteModule,
    SiteCredentialsModule,
    TasksModule,
    TaskParamsModule,
    TaskRunsModule,
    ScrapedItemsModule,
    CloudinaryModule,
    TaskRunFilesModule,
    AssertionsModule,
  ],
  controllers: [AppController],
  providers: [AppService,PrismaService, CloudinaryService],
})
export class AppModule {}
