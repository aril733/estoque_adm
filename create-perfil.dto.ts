import { IsInt, IsOptional, IsString } from 'class-validator';

export class CreatePerfilDto {
  @IsInt() usuarioId: number;
  @IsOptional() @IsString() telefone?: string;
  @IsOptional() @IsString() cargo?: string;
  @IsOptional() @IsString() setor?: string;
}
