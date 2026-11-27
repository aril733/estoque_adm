import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { handlePrismaError } from '../common/prisma-errors';
import { CreateFornecedorDto } from './dto/create-fornecedor.dto';
import { UpdateFornecedorDto } from './dto/update-fornecedor.dto';

@Injectable()
export class FornecedoresService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateFornecedorDto) {
    try {
      return await this.prisma.fornecedor.create({ data: dto });
    } catch (e) {
      handlePrismaError(e, 'CNPJ já cadastrado');
    }
  }

  findAll() {
    return this.prisma.fornecedor.findMany({ orderBy: { nome: 'asc' } });
  }

  async findOne(id: number) {
    const fornecedor = await this.prisma.fornecedor.findUnique({ where: { id }, include: { produtos: true } });
    if (!fornecedor) throw new NotFoundException(`Fornecedor ${id} não encontrado`);
    return fornecedor;
  }

  async update(id: number, dto: UpdateFornecedorDto) {
    await this.findOne(id);
    try {
      return await this.prisma.fornecedor.update({ where: { id }, data: dto });
    } catch (e) {
      handlePrismaError(e, 'CNPJ já cadastrado');
    }
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.fornecedor.delete({ where: { id } }); // remove apenas os vínculos N:N
  }
}
