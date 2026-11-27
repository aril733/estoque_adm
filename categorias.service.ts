import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { handlePrismaError } from '../common/prisma-errors';
import { CreateCategoriaDto } from './dto/create-categoria.dto';
import { UpdateCategoriaDto } from './dto/update-categoria.dto';

@Injectable()
export class CategoriasService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateCategoriaDto) {
    try {
      return await this.prisma.categoria.create({ data: dto });
    } catch (e) {
      handlePrismaError(e, 'Categoria já existe');
    }
  }

  findAll() {
    return this.prisma.categoria.findMany({
      include: { _count: { select: { produtos: true } } },
      orderBy: { nome: 'asc' },
    });
  }

  async findOne(id: number) {
    const categoria = await this.prisma.categoria.findUnique({ where: { id }, include: { produtos: true } });
    if (!categoria) throw new NotFoundException(`Categoria ${id} não encontrada`);
    return categoria;
  }

  async update(id: number, dto: UpdateCategoriaDto) {
    await this.findOne(id);
    try {
      return await this.prisma.categoria.update({ where: { id }, data: dto });
    } catch (e) {
      handlePrismaError(e, 'Categoria já existe');
    }
  }

  async remove(id: number) {
    await this.findOne(id);
    const produtos = await this.prisma.produto.count({ where: { categoriaId: id } });
    if (produtos > 0) throw new ConflictException('Categoria possui produtos cadastrados');
    return this.prisma.categoria.delete({ where: { id } });
  }
}
