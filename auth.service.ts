import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  async register(dto: RegisterDto) {
    const existe = await this.prisma.usuario.findUnique({ where: { email: dto.email } });
    if (existe) throw new ConflictException('E-mail já cadastrado');
    const senha = await bcrypt.hash(dto.senha, 10);
    const user = await this.prisma.usuario.create({ data: { nome: dto.nome, email: dto.email, senha } });
    return { id: user.id, nome: user.nome, email: user.email }; // nunca devolve a senha
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.usuario.findUnique({ where: { email: dto.email } });
    if (!user || !(await bcrypt.compare(dto.senha, user.senha))) {
      throw new UnauthorizedException('Credenciais inválidas');
    }
    const token = await this.jwt.signAsync({ sub: user.id, email: user.email });
    return { access_token: token };
  }

  async me(userId: number) {
    const user = await this.prisma.usuario.findUnique({
      where: { id: userId },
      select: { id: true, nome: true, email: true, perfil: true },
    });
    if (!user) throw new UnauthorizedException('Usuário não existe mais');
    return user;
  }
}
