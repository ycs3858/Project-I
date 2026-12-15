import { Injectable, UnauthorizedException } from '@nestjs/common';
import { CreateAuthDto } from './dto/create-auth.dto';
import * as bcrypt from 'bcrypt';
import { PrismaService } from 'src/prisma/prisma.service';
import { LoginAuthDto } from './dto/login-auth.dto';
import { JwtService } from '@nestjs/jwt';
import { ConflictException } from "@nestjs/common";
import { Prisma } from "../../generated/prisma/client";
import { BadRequestException } from '@nestjs/common';
import { ChangePasswordDto } from './dto/change-password.dto';


@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  // 회원가입
  async create(createAuthDto: CreateAuthDto) {

    // DTO에서 회원가입 정보 추출
    const { email, username, password } = createAuthDto;

    // pw 암호화
    const hashedPassword = await bcrypt.hash(password, 10);

    try {
      // prisma를 통해 user 생성
      const user = await this.prisma.user.create({
        data : {
          email,
          username,
          password: hashedPassword,
        },
      });

      const {password: _, ...result} = user;
      return result;
    } catch (error) {
      if(
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ConflictException("이미 사용중인 ID 입니다.");
      }

      throw error;
    }

  }

  // 로그인
  async login(loginAuthDto: LoginAuthDto) {
    
    // DTO에서 로그인 정보 추출
    const { email, password } = loginAuthDto;

    // 이메일로 사용자 조회
    const user = await this.prisma.user.findUnique({
      where: {
        email,
      },
    });

    // 사용자가 없는 경우
    if (!user) {
      throw new UnauthorizedException(
        '이메일 또는 비밀번호가 올바르지 않습니다.',
      );
    }


    // 입력된 PW와 DB에 저장된 해시 PW 비교
    const isPasswordValid = await bcrypt.compare( password, user.password, );

    // 비밀번호를 틀린 경우
    if (!isPasswordValid) {
      throw new UnauthorizedException(
        '이메일 또는 비밀번호가 올바르지 않습니다.',
      );
    }

    // 로그인 성공
    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
    });

    // 클라이언트에 토큰 반환
    return {
      accessToken,
    };
    
  }


  // 비밀번호 변경
  async changePassword (userId : number, changePasswordDto : ChangePasswordDto,) {
    // DTO 에서 PW 추출
    const { currentPassword, newPassword} = changePasswordDto;

    // DB에서 사용자 조회
    const user = await this.prisma.user.findUnique({
      where : {
        id : userId,
      },
    });

    // 사용자가 존재하지 않는 경우
    if(!user) {
      throw new UnauthorizedException("사용자를 찾을 수 없습니다.",);
    }

    // 기존 비밀번호 확인
    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password,
    );

    // 기존 비밀번호가 다른 경우
    if (!isPasswordValid) {
      throw new BadRequestException("현재 비밀번호가 올바르지 않습니다.");
    }


    // new pw와 기존 pw 비교
    const isSamePassword = await bcrypt.compare(
      newPassword,
      user.password,
    );

    if (isSamePassword) {
      throw new BadRequestException("기존 비밀번호와 동일합니다.");
    }

    // 새 비밀번호 암호화
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // DB에 새 비밀번호 저장
    await this.prisma.user.update({
      where: {
        id: userId,
      },
      data : {
        password : hashedPassword,
      },
    });

    // 변경 성공 결과 반환
    return {
      message : "비밀번호가 변경되었습니다.",
    };

  }
}
