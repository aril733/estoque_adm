import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePerfilDto } from './dto/create-perfil.dto';
import { UpdatePerfilDto } from './dto/update-perfil.dto';

const USUARIO = { select: { id: true, nome: true, email: true } };

@Injectable()
export class PerfisService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreatePerfilDto) {
    const usuario = await this.prisma.usuario.findUnique({ where: { id: dto.usuarioId } });
    if (!usuario) throw new BadRequestException('Usuário informado não existe');
    // regra de negócio 1:1: um usuário só pode ter um perfil
    const jaTem = await this.prisma.perfil.findUnique({ where: { usuarioId: dto.usuarioId } });
    if (jaTem) throw new ConflictException('Este usuário já possui um perfil');
    return this.prisma.perfil.create({ data: dto });
  }

  findAll() {
    return this.prisma.perfil.findMany({ include: { usuario: USUARIO } });
  }

  async findOne(id: number) {
    const perfil = await this.prisma.perfil.findUnique({ where: { id }, include: { usuario: USUARIO } });
    if (!perfil) throw new NotFoundException(`Perfil ${id} não encontrado`);
    return perfil;
  }

  async update(id: number, dto: UpdatePerfilDto) {
    await this.findOne(id);
    return this.prisma.perfil.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.perfil.delete({ where: { id } });
  }
}
