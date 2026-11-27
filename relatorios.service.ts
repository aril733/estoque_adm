import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RelatoriosService {
  constructor(private prisma: PrismaService) {}

  // Consulta avançada: movimentação + usuário + produto + categoria + fornecedores (5 tabelas)
  movimentacoesDetalhadas(tipo?: string) {
    return this.prisma.movimentacao.findMany({
      where: tipo === 'ENTRADA' || tipo === 'SAIDA' ? { tipo } : undefined,
      include: {
        usuario: { select: { id: true, nome: true, email: true } },
        produto: { include: { categoria: true, fornecedores: true } },
      },
      orderBy: { data: 'desc' },
    });
  }

  // Produtos com estoque igual ou abaixo do limite (produto + categoria + fornecedores)
  estoqueBaixo(limite = 5) {
    return this.prisma.produto.findMany({
      where: { estoque: { lte: limite } },
      include: { categoria: true, fornecedores: true },
      orderBy: { estoque: 'asc' },
    });
  }

  // Dashboard com totais calculados em paralelo
  async dashboard() {
    const [usuarios, perfis, categorias, fornecedores, produtos, movimentacoes, soma, produtosLista] =
      await Promise.all([
        this.prisma.usuario.count(),
        this.prisma.perfil.count(),
        this.prisma.categoria.count(),
        this.prisma.fornecedor.count(),
        this.prisma.produto.count(),
        this.prisma.movimentacao.count(),
        this.prisma.produto.aggregate({ _sum: { estoque: true } }),
        this.prisma.produto.findMany({ select: { preco: true, estoque: true } }),
      ]);
    const valorTotalEstoque = produtosLista.reduce((t, p) => t + p.preco * p.estoque, 0);
    return {
      usuarios,
      perfis,
      categorias,
      fornecedores,
      produtos,
      movimentacoes,
      unidadesEmEstoque: soma._sum.estoque ?? 0,
      valorTotalEstoque: Number(valorTotalEstoque.toFixed(2)),
    };
  }
}
