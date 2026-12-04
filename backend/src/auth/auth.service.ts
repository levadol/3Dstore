import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private config: ConfigService,
  ) {}

  async login(password: string): Promise<{ access_token: string }> {
    const adminPassword = this.config.get<string>('ADMIN_PASSWORD');
    if (!adminPassword) {
      throw new UnauthorizedException('Admin password is not configured on the server');
    }
    if (password !== adminPassword) {
      throw new UnauthorizedException('Invalid password');
    }
    const payload = { role: 'admin', sub: 'admin' };
    const access_token = await this.jwtService.signAsync(payload);
    return { access_token };
  }
}
