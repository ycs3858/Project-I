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

}
