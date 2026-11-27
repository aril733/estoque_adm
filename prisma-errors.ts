import {
  BadRequestException,
  ConflictException,
  HttpException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';

/**
 * Converte erros conhecidos do Prisma em exceptions HTTP do Nest.
 * P2002 -> 409 (valor único repetido) | P2003 -> 400 (FK inválida) | P2025 -> 404
 */
export function handlePrismaError(error: unknown, mensagem?: string): never {
  if (error instanceof HttpException) throw error;
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case 'P2002':
        throw new ConflictException(mensagem ?? 'Registro já existe (valor único repetido)');
      case 'P2003':
        throw new BadRequestException('Referência inválida: registro relacionado não existe');
      case 'P2025':
        throw new NotFoundException('Registro não encontrado');
    }
  }
  throw new InternalServerErrorException('Erro interno do servidor');
}
