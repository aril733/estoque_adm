import { Controller, DefaultValuePipe, Get, ParseIntPipe, Query } from '@nestjs/common';
import { RelatoriosService } from './relatorios.service';

@Controller('relatorios')
export class RelatoriosController {
  constructor(private relatorios: RelatoriosService) {}

  @Get('movimentacoes-detalhadas')
  movimentacoes(@Query('tipo') tipo?: string) { return this.relatorios.movimentacoesDetalhadas(tipo); }

  @Get('estoque-baixo')
  estoqueBaixo(@Query('limite', new DefaultValuePipe(5), ParseIntPipe) limite: number) {
    return this.relatorios.estoqueBaixo(limite);
  }

  @Get('dashboard')
  dashboard() { return this.relatorios.dashboard(); }
}
