# TempMail Local

> Um gerador de e-mails temporários com servidor SMTP nativo rodando localmente, desenvolvido para estudo no Node.js.

## O que é este projeto?

O **TempMail** levanta um servidor de e-mail real na sua máquina local, capaz de utilziar protocolos de rede, pacotes de e-mail e servi-los em tempo real em uma interface visual dividida em duas entidades:

*   **Receptor:** Gera um endereço de e-mail aleatório com um contador de autoexclusão de 5 minutos. Fica escutando a chegada de novas mensagens.
*   **Remetente:** Um painel de disparo que injeta mensagens, permitindo testar o recebimento em tempo real na mesma tela.

## Engenharia & Arquitetura

Este projeto foi construído para ir além do desenvolvimento web, abordando conceitos de infraestrutura e back-end:

1. **Servidor SMTP Nativo (Sockets TCP):** Utilização da biblioteca `smtp-server` para escutar requisições de rede na porta `1025`, e `mailparser` para converter de dados assíncronos (E-mail) em objetos JSON.
2. **Gerenciamento de Memória & TTL (Time-To-Live):** Para simular o comportamento de bancos de dados e salva em memória, o projeto implementa um sistema de agendamento usando a Event Loop do Node.js (`setTimeout`). Cada e-mail recebido tenha contagem regressiva, sendo removido da memória RAM após 5 minutos para prevenir *Memory Leaks*.
3. **Comunicação Assíncrona (Polling):** O front-end se comunica com a API de forma contínua para atualizar a interface assim que um pacote de dados é processado pelo servidor.
4. **Cibersegurança (E-mail Spoofing):** O painel do Remetente demonstra na prática a vulnerabilidade de **E-mail Spoofing**. Ele ilustra como o cabeçalho `From:` de um e-mail pode ser forjado quando não há validações criptográficas de DNS (como SPF, DKIM e DMARC) configuradas em um servidor de rede.

## Tecnologias Utilizadas

**Back-end:**
*   Node.js & Express (API HTTP)
*   `smtp-server` (Tráfego de emails na porta 1025)
*   `nodemailer` (Motor de disparo de pacotes SMTP)
*   `mailparser` (Tradução de pacotes para JSON)

**Front-end:**
*   HTML5, CSS3 e JavaScript (Fetch)

## Como rodar na sua máquina

1. **Clone este repositório:**
```bash
git clone [https://github.com/ryancunhha/LocalTempMail.git](https://github.com/ryancunhha/LocalTempMail.git)
cd localtempmail
```

2. Instale as dependências do Back-end: 
```bash
npm i
```

3. Inicie o Servidor Local:
```bash
node server.js
```
**Você verá no terminal que a API subiu na porta 3001 e o SMTP na porta 1025**

4. Acesse no seu navegador:
```bash
Abra o navegador e acesse: http://localhost:3001
```

---