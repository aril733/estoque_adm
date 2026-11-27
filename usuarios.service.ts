import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { handlePrismaError } from '../common/prisma-errors';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';

const SEM_SENHA = { id: true, nome: true, email: true, perfil: true } as const;

@Injectable()
export class UsuariosService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateUsuarioDto) {
    try {
      const senha = await bcrypt.hash(dto.senha, 10);
      return await this.prisma.usuario.create({ data: { ...dto, senha }, select: SEM_SENHA });
    } catch (e) {
      handlePrismaError(e, 'E-mail já cadastrado');
    }
  }

  findAll() {
    return this.prisma.usuario.findMany({ select: SEM_SENHA, orderBy: { nome: 'asc' } });
  }

  async findOne(id: number) {
    const usuario = await this.prisma.usuario.findUnique({ where: { id }, select: SEM_SENHA });
    if (!usuario) throw new NotFoundException(`Usuário ${id} não encontrado`);
    return usuario;
  }

  async update(id: number, dto: UpdateUsuarioDto) {
    await this.findOne(id);
    const data = { ...dto };
    if (dto.senha) data.senha = await bcrypt.hash(dto.senha, 10);
    try {
      return await this.prisma.usuario.update({ where: { id }, data, select: SEM_SENHA });
    } catch (e) {
      handlePrismaError(e, 'E-mail já cadastrado');
    }
  }

  async remove(id: number) {
    await this.findOne(id);
    const total = await this.prisma.movimentacao.count({ where: { usuarioId: id } });
    if (total > 0) throw new ConflictException('Usuário possui movimentações vinculadas e não pode ser excluído');
    await this.prisma.$transaction([
      this.prisma.perfil.deleteMany({ where: { usuarioId: id } }),
      this.prisma.usuario.delete({ where: { id } }),
    ]);
    return { message: `Usuário ${id} removido` };
  }
}
