import { IsOptional, IsString, Length, MinLength } from 'class-validator';

export class CreateFornecedorDto {
  @IsString() @MinLength(2) nome: string;
  @IsString() @Length(14, 18) cnpj: string; // 14 dígitos ou formatado (00.000.000/0000-00)
  @IsOptional() @IsString() telefone?: string;
}
