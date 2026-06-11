import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { UserEntity } from '../common/entities/user.entity';
import { LoginDto, RegisterDto } from './dtos/auth.dto';
import { AuthResponseDto, TokenResponseDto } from './dtos/auth-response.dto';
import { AppException } from '../common/exceptions/app.exception';
import { ErrorCode } from '../common/exceptions/error-codes.enum';
import { HttpStatus } from '@nestjs/common';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    private jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
    const existingEmail = await this.userRepository.findOne({
      where: { email: registerDto.email },
    });
    if (existingEmail) {
      throw new AppException(
        ErrorCode.AUTH_EMAIL_EXISTS,
        HttpStatus.CONFLICT,
        { email: registerDto.email },
      );
    }

    const existingUsername = await this.userRepository.findOne({
      where: { username: registerDto.username },
    });
    if (existingUsername) {
      throw new AppException(
        ErrorCode.AUTH_USER_ALREADY_EXISTS,
        HttpStatus.CONFLICT,
        { username: registerDto.username },
      );
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);
    const user = this.userRepository.create({
      email: registerDto.email,
      username: registerDto.username,
      passwordHash: hashedPassword,
      fullName: registerDto.fullName || registerDto.username,
      role: 'user',
      isActive: true,
    });

    const savedUser = await this.userRepository.save(user);
    const tokens = this.generateTokens(savedUser);

    return {
      ...tokens,
      user: this.mapUserToDto(savedUser),
    };
  }

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.userRepository.findOne({
      where: { email: loginDto.email },
    });

    if (!user) {
      throw new AppException(
        ErrorCode.AUTH_INVALID_CREDENTIALS,
        HttpStatus.UNAUTHORIZED,
      );
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.passwordHash,
    );
    if (!isPasswordValid) {
      throw new AppException(
        ErrorCode.AUTH_INVALID_CREDENTIALS,
        HttpStatus.UNAUTHORIZED,
      );
    }

    const tokens = this.generateTokens(user);
    return {
      ...tokens,
      user: this.mapUserToDto(user),
    };
  }

  async refreshToken(refreshToken: string): Promise<TokenResponseDto> {
    try {
      const payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET,
      });

      const user = await this.userRepository.findOne({
        where: { id: payload.sub },
      });

      if (!user) {
        throw new AppException(
          ErrorCode.AUTH_USER_NOT_FOUND,
          HttpStatus.UNAUTHORIZED,
        );
      }

      return this.generateTokens(user);
    } catch (err) {
      throw new AppException(
        ErrorCode.AUTH_TOKEN_EXPIRED,
        HttpStatus.UNAUTHORIZED,
      );
    }
  }

  async getUserById(id: string): Promise<UserEntity> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new AppException(
        ErrorCode.AUTH_USER_NOT_FOUND,
        HttpStatus.NOT_FOUND,
      );
    }
    return user;
  }

  private generateTokens(user: UserEntity) {
    const payload = { email: user.email, sub: user.id, role: user.role };
    const accessToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_SECRET,
      expiresIn: process.env.JWT_EXPIRY || '24h',
    } as any);

    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET,
      expiresIn: process.env.JWT_REFRESH_EXPIRY || '7d',
    } as any);

    return {
      accessToken,
      refreshToken,
      expiresIn: 86400, // 24h in seconds
    };
  }

  private mapUserToDto(user: UserEntity) {
    return {
      id: user.id,
      email: user.email,
      username: user.username,
      fullName: user.fullName,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
