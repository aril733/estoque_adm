import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreatePerfilDto } from './create-perfil.dto';

// usuarioId não pode ser alterado depois de criado
export class UpdatePerfilDto extends PartialType(OmitType(CreatePerfilDto, ['usuarioId'] as const)) {}
