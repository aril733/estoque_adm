import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ProdutosService } from './produtos.service';
import { CreateProdutoDto } from './dto/create-produto.dto';
import { UpdateProdutoDto } from './dto/update-produto.dto';

@Controller('produtos')
export class ProdutosController {
  constructor(private readonly produtos: ProdutosService) {}

  @Post() create(@Body() dto: CreateProdutoDto) { return this.produtos.create(dto); }
  @Get() findAll(@Query('nome') nome?: string) { return this.produtos.findAll(nome); }
  @Get(':id') findOne(@Param('id', ParseIntPipe) id: number) { return this.produtos.findOne(id); }
  @Patch(':id') update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateProdutoDto) {
    return this.produtos.update(id, dto);
  }
  @Delete(':id') remove(@Param('id', ParseIntPipe) id: number) { return this.produtos.remove(id); }
}
