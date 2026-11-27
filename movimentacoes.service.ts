import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { handlePrismaError } from '../common/prisma-errors';
import { CreateMovimentacaoDto } from './dto/create-movimentacao.dto';

const INCLUDE = {
  produto: { select: { id: true, nome: true, estoque: true } },
  usuario: { select: { id: true, nome: true, email: true } },
};

@Injectable()
export class MovimentacoesService {
  constructor(private prisma: PrismaService) {}

  /**
   * Regra de negócio: não permite estoque negativo.
   * Transação atômica: cria a movimentação E atualiza o estoque juntos.
   */
  async create(dto: CreateMovimentacaoDto, usuarioId: number) {
    // valida usuário (do token) e produto em paralelo
    const [usuario, produto] = await Promise.all([
      this.prisma.usuario.findUnique({ where: { id: usuarioId } }),
      this.prisma.produto.findUnique({ where: { id: dto.produtoId } }),
    ]);
    if (!usuario) throw new BadRequestException('Usuário do token não existe mais');
    if (!produto) throw new NotFoundException(`Produto ${dto.produtoId} não encontrado`);

    if (dto.tipo === 'SAIDA' && produto.estoque < dto.quantidade) {
      throw new BadRequestException(
        `Estoque insuficiente: disponível ${produto.estoque}, solicitado ${dto.quantidade}`,
      );
    }

    try {
      const [movimentacao] = await this.prisma.$transaction([
        this.prisma.movimentacao.create({
          data: { tipo: dto.tipo, quantidade: dto.quantidade, produtoId: dto.produtoId, usuarioId },
          include: INCLUDE,
        }),
        this.prisma.produto.update({
          where: { id: dto.produtoId },
          data: {
            estoque: dto.tipo === 'ENTRADA' ? { increment: dto.quantidade } : { decrement: dto.quantidade },
          },
        }),
      ]);
      return movimentacao;
    } catch (e) {
      handlePrismaError(e);
    }
  }

  findAll(tipo?: string) {
    return this.prisma.movimentacao.findMany({
      where: tipo === 'ENTRADA' || tipo === 'SAIDA' ? { tipo } : undefined,
      include: INCLUDE,
      orderBy: { data: 'desc' },
    });
  }

  async findOne(id: number) {
    const mov = await this.prisma.movimentacao.findUnique({ where: { id }, include: INCLUDE });
    if (!mov) throw new NotFoundException(`Movimentação ${id} não encontrada`);
    return mov;
  }
}
