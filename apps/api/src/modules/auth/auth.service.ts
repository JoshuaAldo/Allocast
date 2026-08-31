import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { Response, Request } from 'express';
import { IAuthResponse, IJwtPayload, IUser } from '@allocast/types';
import { UsersService } from '../users/users.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { UserEntity } from '../users/entities/user.entity.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  private mapToUserResponse(user: UserEntity): IUser {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      defaultCurrency: user.defaultCurrency,
      timezone: user.timezone,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  private async generateTokens(user: UserEntity) {
    const payload: IJwtPayload = { sub: user.id, email: user.email };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret:
          process.env.JWT_ACCESS_SECRET ||
          'allocast_super_secure_access_secret_key_2026!',
        expiresIn: '15m',
      }),
      this.jwtService.signAsync(payload, {
        secret:
          process.env.JWT_REFRESH_SECRET ||
          'allocast_super_secure_refresh_secret_key_2026!',
        expiresIn: '7d',
      }),
    ]);

    return { accessToken, refreshToken };
  }

  setAuthCookies(res: Response, accessToken: string, refreshToken: string) {
    const isProd = process.env.NODE_ENV === 'production';

    res.cookie('allocast_access_token', accessToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? 'none' : 'lax',
      maxAge: 15 * 60 * 1000, // 15 minutes
      path: '/',
    });

    res.cookie('allocast_refresh_token', refreshToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? 'none' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      path: '/',
    });
  }

  clearAuthCookies(res: Response) {
    const isProd = process.env.NODE_ENV === 'production';

    res.clearCookie('allocast_access_token', {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? 'none' : 'lax',
      path: '/',
    });

    res.clearCookie('allocast_refresh_token', {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? 'none' : 'lax',
      path: '/',
    });
  }

  async register(
    dto: RegisterDto,
    res: Response,
  ): Promise<IAuthResponse> {
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Email sudah terdaftar');
    }

    const passwordHash = await argon2.hash(dto.password);

    const user = await this.usersService.create({
      email: dto.email,
      passwordHash,
      name: dto.name,
      defaultCurrency: dto.defaultCurrency || 'IDR',
      timezone: dto.timezone || 'Asia/Jakarta',
    });

    const { accessToken, refreshToken } = await this.generateTokens(user);

    const refreshTokenHash = await argon2.hash(refreshToken);
    await this.usersService.updateRefreshToken(user.id, refreshTokenHash);

    this.setAuthCookies(res, accessToken, refreshToken);

    return {
      user: this.mapToUserResponse(user),
    };
  }

  async login(
    dto: LoginDto,
    res: Response,
  ): Promise<IAuthResponse> {
    const user = await this.usersService.findByEmail(dto.email, true);
    if (!user) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const isPasswordValid = await argon2.verify(user.passwordHash, dto.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const { accessToken, refreshToken } = await this.generateTokens(user);

    const refreshTokenHash = await argon2.hash(refreshToken);
    await this.usersService.updateRefreshToken(user.id, refreshTokenHash);

    this.setAuthCookies(res, accessToken, refreshToken);

    return {
      user: this.mapToUserResponse(user),
    };
  }

  async refresh(
    req: Request,
    res: Response,
  ): Promise<IAuthResponse> {
    const refreshToken = req.cookies?.['allocast_refresh_token'];
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token tidak ditemukan');
    }

    let payload: IJwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<IJwtPayload>(refreshToken, {
        secret:
          process.env.JWT_REFRESH_SECRET ||
          'allocast_super_secure_refresh_secret_key_2026!',
      });
    } catch {
      throw new UnauthorizedException('Refresh token tidak valid atau telah kadaluarsa');
    }

    const userWithToken = await this.usersService.findByEmailWithRefreshToken(
      payload.sub,
    );
    if (!userWithToken || !userWithToken.refreshTokenHash) {
      throw new UnauthorizedException('Akses ditolak');
    }

    const isRefreshTokenValid = await argon2.verify(
      userWithToken.refreshTokenHash,
      refreshToken,
    );
    if (!isRefreshTokenValid) {
      throw new UnauthorizedException('Refresh token tidak valid');
    }

    const user = await this.usersService.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException('Pengguna tidak ditemukan');
    }

    const tokens = await this.generateTokens(user);

    const newRefreshTokenHash = await argon2.hash(tokens.refreshToken);
    await this.usersService.updateRefreshToken(user.id, newRefreshTokenHash);

    this.setAuthCookies(res, tokens.accessToken, tokens.refreshToken);

    return {
      user: this.mapToUserResponse(user),
    };
  }

  async logout(userId: string, res: Response): Promise<{ message: string }> {
    await this.usersService.updateRefreshToken(userId, null);
    this.clearAuthCookies(res);
    return { message: 'Berhasil logout' };
  }

  getMe(user: UserEntity): IAuthResponse {
    return {
      user: this.mapToUserResponse(user),
    };
  }
}
