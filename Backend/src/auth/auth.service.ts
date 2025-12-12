import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService) {}

  async signup(dto: SignupDto) {
    const exists = await this.prisma.users.findUnique({
      where: { email: dto.email },
    });
    if (exists) throw new ConflictException('Email already exists');

    const hashed = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.users.create({
      data: {
        email: dto.email,
        password_hash: hashed,
        full_name: dto.full_name,
        role: 'user',
      },
    });

    return this.generateToken(user);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.users.findUnique({
      where: { email: dto.email },
    });
    if (!user) throw new UnauthorizedException('Email does not exist');

    const valid = await bcrypt.compare(dto.password, user.password_hash);
    if (!valid) throw new UnauthorizedException('Incorrect password');

    return this.generateToken(user);
  }

  private generateToken(user: any) {
    const payload = {
      sub: Number(user.id),
      email: user.email,
      full_name: user.full_name,
      role: user.role,
    };

    const access_token = jwt.sign(
      payload,
      process.env.JWT_SECRET || 'SECRET_KEY',
      { expiresIn: '1d' },
    );

    return {
      access_token,
      user: {
        id: Number(user.id), // ✔ convert BigInt → number
        email: user.email,
        full_name: user.full_name,
        role: user.role,
      },
    };
  }
}
