import { Body, Controller, Inject, Post } from '@nestjs/common';
import { ClientProxy, Ctx, MessagePattern, Payload, RmqContext } from '@nestjs/microservices';
import { AppService } from './app.service';
import { SendMessageDto } from './dto/send-message.dto';

@Controller()
export class AppController {
    constructor(
        private readonly appService: AppService,
        @Inject('MESSAGE_BROKER_SERVICE') private readonly client: ClientProxy,
    ) { }

    @Post('messages')
    sendMessage(@Body() sendMessageDto: SendMessageDto) {
        this.client.emit('send_message', sendMessageDto);
        return { status: 'queued' };
    }

    @MessagePattern('send_message')
    async send(@Payload() sendMessageDto: SendMessageDto, @Ctx() context: RmqContext) {
        const channel = context.getChannelRef();
        const originalMsg = context.getMessage();

        await this.appService.send(sendMessageDto);

        channel.ack(originalMsg);
    }
}
