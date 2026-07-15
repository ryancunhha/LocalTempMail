const express = require("express");
const { SMTPServer } = require("smtp-server");
const { simpleParser } = require("mailparser");
const cors = require("cors");
const nodemailer = require("nodemailer");

const app = express();
app.use(cors());
app.use(express.json());

// banco de dados array local
let inbox = [];

// 1. O SERVIDOR SMTP
const smtpServer = new SMTPServer({
    allowInsecureAuth: true,
    authOptional: true, // Não exige senha para receber e-mails

    // Essa funçao e disparada toda vez que um e-mail começa a chegar no servidor
    onData(stream, session, callback) {
        // O "mailparser" entra em ação para traduzir o texto recebido
        simpleParser(stream, {}, (err, parsed) => {
            if (err) {
                console.error("Erro ao processar e-mail:", err);
                return callback(err);
            }

            const emailId = Date.now().toString(); // Dara ATUAL
            const destinatario = parsed.to.text; // E-Mail de destino

            // Montamos um objeto limpo do E-Mail
            const novoEmail = {
                id: Date.now().toString(),
                to: parsed.to.text, // ex: "teste@tempmail.local"
                from: parsed.from.text, // ex: "Netflix <no-reply@netflix.com>"
                subject: parsed.subject || "(Sem Assunto)",
                text: parsed.text || "", // Corpo do e-mail em texto
                html: parsed.html || "",// Corpo do e-mail formatado com HTML (se houver)
            };

            // Adicionamos na nossa caixa de entrada geral
            inbox.push(novoEmail);
            console.log(`\n[SMTP] Novo e-mail capturado!`);
            console.log(`De: ${novoEmail.from}`);
            console.log(`Para: ${novoEmail.to}`);
            console.log(`Assunto: ${novoEmail.subject}\n`);
            console.log(`[Agendado] Este e-mail sera excluido automaticamente em 5 minutos...`);

            setTimeout(() => {
                // Filtra o array para remover apenas o e-mail
                inbox = inbox.filter(email => email.id !== emailId);

                console.log(`\n[Autoexclusão] O tempo acabou! O e-mail enviado para "${destinatario}" foi apagado permanentemente.`);
                console.log(`E-mails restantes na memória: ${inbox.length}`);
            }, 300000); // 5 minuto para excluir

            // Avisa o servidor SMTP que o e-mail foi recebido com sucesso
            callback();
        });
    }
});

// Liga o servidor
smtpServer.listen(1025, "127.0.0.1", () => {
    console.log("[SMTP] Servidor de e-mails ativo 1025");
});

// 2. A API HTTP (Para o Front-End buscar os e-mails)

// Rota para ler os E-Mails
app.get("/api/emails", (req, res) => {
    res.json(inbox);
});

// Rota para exibir o e-mails na tela
app.post("/api/enviar", async (req, res) => {
    const { to, from, subject, text } = req.body;

    // Criamos o carteiro apontando para o nosso proprio SMTP
    const transporter = nodemailer.createTransport({
        host: "127.0.0.1",
        port: 1025,
        secure: false,
        tls: { rejectUnauthorized: false }
    });

    try {
        await transporter.sendMail({
            from: from || '"Misterioso" <teste@ministerio.com>',
            to: to,
            subject: subject || "Alerta de Invasão",
            text: text || "Voce foi hackeado mentira KKKKKKKKKKKKKKKKKKKKKKKK."
        });

        res.json({ success: true, message: "Disparado com sucesso" });
    } catch (erro) {
        res.status(500).json({ success: false, error: erro.message });
    }
});

// Liga a API HTTP na porta 3001
app.listen(3001, () => {
    console.log("[API] Endpoints HTTP rodando em http://localhost:3001");
});