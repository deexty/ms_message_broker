# ms_message_broker

Exemplo de microservice NestJS usando RabbitMQ como message broker para envio assíncrono de e-mails (via [MailerSend](https://www.mailersend.com/)).

## Como funciona

A aplicação tem dois papéis:

- **API HTTP** (`POST /messages`): recebe a requisição, publica a mensagem na fila `messages_queue` do RabbitMQ (`client.emit`) e responde imediatamente com `{ status: 'queued' }`, sem esperar o e-mail ser enviado.
- **Consumer RMQ** (`@MessagePattern('send_message')`): consome as mensagens da fila e envia o e-mail através do MailerSend. A confirmação da mensagem (`ack`) só é enviada ao RabbitMQ depois que o e-mail é efetivamente enviado, garantindo que nenhuma mensagem seja perdida em caso de falha do consumer.

A fila é declarada como `durable: true`, ou seja, sobrevive a reinicializações do RabbitMQ.

## Requisitos

- Node.js
- Yarn
- Docker (para rodar o RabbitMQ)

## Configuração

Crie um arquivo `.env` na raiz com as variáveis:

```
PORT=3000
MAIL_SENDER_TOKEN=<token da API do MailerSend>
MAIL_SENDER=<e-mail remetente verificado no MailerSend>
```

## Como rodar

1. Suba o RabbitMQ:

```bash
docker-compose up -d
```

O painel de administração do RabbitMQ fica disponível em http://localhost:15672 (usuário/senha padrão: `guest`/`guest`).

2. Instale as dependências:

```bash
yarn install
```

3. Inicie a aplicação:

```bash
yarn start:dev
```

## Uso

Envie uma mensagem para a fila via HTTP:

```bash
curl -X POST http://localhost:3000/messages \
  -H "Content-Type: application/json" \
  -d '{"email": "destinatario@example.com", "message": "Olá!"}'
```

A API responde imediatamente com `{ "status": "queued" }`, enquanto o consumer processa o envio do e-mail em background.
