import { Controller, Post, Body, Request, UseGuards, Get } from '@nestjs/common';
import { ChatService } from './chat.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';



@Controller('chat')
export class ChatController {

    constructor(
        private readonly chatService: ChatService,
    ) {}

    // 채팅방 생성
    @Post('conversations')
    @UseGuards(JwtAuthGuard)
    createConversation(
        @Request() req,
        @Body() createConversationDto: CreateConversationDto,
    ) {
        return this.chatService.createConversation(
            req.user.sub,
            createConversationDto,
        );
    }


    // 내 채팅방 목록 조회
    @Get('conversations')
    @UseGuards(JwtAuthGuard)
    getConversations(@Request() req) {
        return this.chatService.getConversations(
            req.user.sub
        );
    }

    
}
