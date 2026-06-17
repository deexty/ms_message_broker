import { Injectable } from '@nestjs/common';
import { EmailParams, MailerSend, Recipient, Sender } from "mailersend";
import { SendMessageDto } from 'src/dto/send-message.dto';


@Injectable()
export class AppService {
    async send(sendMessageDto: SendMessageDto) {
        const mailerSend = new MailerSend({
            apiKey: process.env.MAIL_SENDER_TOKEN!,
        });

        const sentFrom = new Sender(process.env.MAIL_SENDER!);

        const recipients = [
            new Recipient(sendMessageDto.email)
        ];

        const emailParams = new EmailParams()
            .setFrom(sentFrom)
            .setTo(recipients)
            .setReplyTo(sentFrom)
            .setSubject("Mensagem exemplo RabbitMQ e Nest.")
            .setText(sendMessageDto.message);

        await mailerSend.email.send(emailParams);
    }
}
