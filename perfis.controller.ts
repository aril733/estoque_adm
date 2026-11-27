import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { PerfisService } from './perfis.service';
import { CreatePerfilDto } from './dto/create-perfil.dto';
import { UpdatePerfilDto } from './dto/update-perfil.dto';

@Controller('perfis')
export class PerfisController {
  constructor(private readonly perfis: PerfisService) {}

  @Post() create(@Body() dto: CreatePerfilDto) { return this.perfis.create(dto); }
  @Get() findAll() { return this.perfis.findAll(); }
  @Get(':id') findOne(@Param('id', ParseIntPipe) id: number) { return this.perfis.findOne(id); }
  @Patch(':id') update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePerfilDto) {
    return this.perfis.update(id, dto);
  }
  @Delete(':id') remove(@Param('id', ParseIntPipe) id: number) { return this.perfis.remove(id); }
}
