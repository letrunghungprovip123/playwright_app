import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  Req,
  ParseIntPipe,
} from '@nestjs/common';
import { TargetSiteService } from './target-site.service';
import { CreateTargetSiteDto } from './dto/create-target-site.dto';
import { UpdateTargetSiteDto } from './dto/update-target-site.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('target-sites')
export class TargetSiteController {
  constructor(private readonly targetSitesService: TargetSiteService) {}

  @Get()
  findAll(@Query('search') search?: string) {
    // console.log(this.targetSitesService.findAll(search));
    return this.targetSitesService.findAll(search);
  }

  @Post()
  create(@Body() dto: CreateTargetSiteDto, @Req() req: any) {
    const userId = req.user.id;
    return this.targetSitesService.create(dto, userId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.targetSitesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTargetSiteDto,
    @Req() req: any,
  ) {
    const userId = req.user.id;
    return this.targetSitesService.update(id, dto, userId);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    const userId = req.user.id;
    return this.targetSitesService.remove(id, userId);
  }
}
