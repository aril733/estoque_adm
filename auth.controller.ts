import { Body, Controller, Get, HttpCode, Post, Req } from '@nestjs/common';
import { Request } from 'express';
import { AuthService } from './auth.service';
import { Public } from './public.decorator';
import { LoginDto, RegisterDto } from './dto/auth.dto';

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Public() @Post('register')
  register(@Body() dto: RegisterDto) { return this.auth.register(dto); }

  @Public() @HttpCode(200) @Post('login')
  login(@Body() dto: LoginDto) { return this.auth.login(dto); }

  @Get('me') // protegida
  me(@Req() req: Request) { return this.auth.me(req['user'].sub); }
}
