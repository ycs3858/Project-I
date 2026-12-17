import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateConversationDto } from './dto/create-conversation.dto';


@Injectable()
export class ChatService {

    constructor(
        private readonly prisma: PrismaService,
    ) {}


    // 채팅방 생성
    async createConversation(
        userId: number,
        createConversationDto: CreateConversationDto,
    ) {
        // DTO에서 채팅방 제목 추출
        const {title} = createConversationDto;

        // DB에 채팅방 생성
        const conversation = await this.prisma.conversation.create({
            data: {
                userId,
                ...(title !== undefined ? {title} : {}),
            },
        });

        // 생성된 채팅방 반환
        return conversation;
    }


    // 내 채팅방 목록 조회
    async getConversations(userId: number) {

        // 로그인한 사용자의 채팅방 조회
        const conversations = await this.prisma.conversation.findMany({
            where: {
                userId,
            },

            // 최근 수정한 채팅방부터 조회
            orderBy: {
                updatedAt: 'desc',
            },

            // 필요한 정보만 반환
            select: {
                id: true,
                title: true,
                createdAt: true,
                updatedAt: true,
            },

        });

        return conversations;
    }


    
}
