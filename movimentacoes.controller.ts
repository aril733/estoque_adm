import { Body, Controller, Get, Param, ParseIntPipe, Post, Query, Req } from '@nestjs/common';
import { Request } from 'express';
import { MovimentacoesService } from './movimentacoes.service';
import { CreateMovimentacaoDto } from './dto/create-movimentacao.dto';

@Controller('movimentacoes')
export class MovimentacoesController {
  constructor(private readonly movimentacoes: MovimentacoesService) {}

  // o usuário responsável é o dono do token JWT
  @Post() create(@Body() dto: CreateMovimentacaoDto, @Req() req: Request) {
    return this.movimentacoes.create(dto, req['user'].sub);
  }
  @Get() findAll(@Query('tipo') tipo?: string) { return this.movimentacoes.findAll(tipo); }
  @Get(':id') findOne(@Param('id', ParseIntPipe) id: number) { return this.movimentacoes.findOne(id); }
}
