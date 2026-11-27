import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { FornecedoresService } from './fornecedores.service';
import { CreateFornecedorDto } from './dto/create-fornecedor.dto';
import { UpdateFornecedorDto } from './dto/update-fornecedor.dto';

@Controller('fornecedores')
export class FornecedoresController {
  constructor(private readonly fornecedores: FornecedoresService) {}

  @Post() create(@Body() dto: CreateFornecedorDto) { return this.fornecedores.create(dto); }
  @Get() findAll() { return this.fornecedores.findAll(); }
  @Get(':id') findOne(@Param('id', ParseIntPipe) id: number) { return this.fornecedores.findOne(id); }
  @Patch(':id') update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateFornecedorDto) {
    return this.fornecedores.update(id, dto);
  }
  @Delete(':id') remove(@Param('id', ParseIntPipe) id: number) { return this.fornecedores.remove(id); }
}
