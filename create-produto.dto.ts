import { ArrayUnique, IsArray, IsInt, IsNumber, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class CreateProdutoDto {
  @IsString() @MinLength(2) nome: string;
  @IsNumber() @Min(0) preco: number;
  @IsInt() @Min(0) estoque: number; // regra: nunca negativo
  @IsInt() categoriaId: number;
  @IsOptional() @IsArray() @ArrayUnique() @IsInt({ each: true }) fornecedorIds?: number[]; // N:N
}
