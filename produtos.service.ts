import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { handlePrismaError } from '../common/prisma-errors';
import { CreateProdutoDto } from './dto/create-produto.dto';
import { UpdateProdutoDto } from './dto/update-produto.dto';

@Injectable()
export class ProdutosService {
  constructor(private prisma: PrismaService) {}

  private async validarRelacionamentos(categoriaId?: number, fornecedorIds?: number[]) {
    if (categoriaId !== undefined) {
      const cat = await this.prisma.categoria.findUnique({ where: { id: categoriaId } });
      if (!cat) throw new BadRequestException('Categoria informada não existe');
    }
    if (fornecedorIds?.length) {
      const total = await this.prisma.fornecedor.count({ where: { id: { in: fornecedorIds } } });
      if (total !== fornecedorIds.length) throw new BadRequestException('Algum fornecedor informado não existe');
    }
  }

  async create(dto: CreateProdutoDto) {
    await this.validarRelacionamentos(dto.categoriaId, dto.fornecedorIds);
    const { fornecedorIds, ...dados } = dto;
    return this.prisma.produto.create({
      data: { ...dados, fornecedores: { connect: (fornecedorIds ?? []).map((id) => ({ id })) } },
      include: { categoria: true, fornecedores: true },
    });
  }

  // GET /produtos?nome=parafuso  (busca parcial, sem diferenciar maiúsculas/minúsculas)
  findAll(nome?: string) {
    return this.prisma.produto.findMany({
      where: nome ? { nome: { contains: nome, mode: 'insensitive' } } : undefined,
      include: { categoria: true, fornecedores: true },
      orderBy: { nome: 'asc' },
    });
  }

  async findOne(id: number) {
    const produto = await this.prisma.produto.findUnique({
      where: { id },
      include: { categoria: true, fornecedores: true },
    });
    if (!produto) throw new NotFoundException(`Produto ${id} não encontrado`);
    return produto;
  }

  async update(id: number, dto: UpdateProdutoDto) {
    await this.findOne(id);
    await this.validarRelacionamentos(dto.categoriaId, dto.fornecedorIds);
    const { fornecedorIds, ...dados } = dto;
    try {
      return await this.prisma.produto.update({
        where: { id },
        data: {
          ...dados,
          ...(fornecedorIds && { fornecedores: { set: fornecedorIds.map((f) => ({ id: f })) } }),
        },
        include: { categoria: true, fornecedores: true },
      });
    } catch (e) {
      handlePrismaError(e);
    }
  }

  async remove(id: number) {
    await this.findOne(id);
    const movs = await this.prisma.movimentacao.count({ where: { produtoId: id } });
    if (movs > 0) throw new ConflictException('Produto possui histórico de movimentações e não pode ser excluído');
    return this.prisma.produto.delete({ where: { id } });
  }
}
