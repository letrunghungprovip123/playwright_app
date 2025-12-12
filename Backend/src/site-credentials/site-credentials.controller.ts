import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SiteCredentialsService } from './site-credentials.service';
import { CreateSiteCredentialDto } from './dto/create-site-credential.dto';
import { UpdateSiteCredentialDto } from './dto/update-site-credential.dto';

// @UseGuards(JwtAuthGuard)
@Controller()
export class SiteCredentialsController {
  constructor(private readonly service: SiteCredentialsService) {}

  @Get('target-sites/:id/credentials')
  find(@Param('id', ParseIntPipe) id: number) {
    return this.service.findBySite(id);
  }

  @Get("login-attemps/:run_id")
  findLoginAttempt(@Param('run_id', ParseIntPipe) id : number){
    return this.service.findLoginAttempt(id);
  }

  @Post('target-sites/:id/credentials')
  create(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateSiteCredentialDto,
  ) {
    return this.service.create(id, dto);
  }

  @Patch('site-credentials/:id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSiteCredentialDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete('site-credentials/:id')
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
