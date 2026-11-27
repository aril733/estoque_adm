import { IsIn, IsInt, Min } from 'class-validator';

export class CreateMovimentacaoDto {
  @IsInt() produtoId: number;
  @IsIn(['ENTRADA', 'SAIDA']) tipo: 'ENTRADA' | 'SAIDA';
  @IsInt() @Min(1) quantidade: number;
}
