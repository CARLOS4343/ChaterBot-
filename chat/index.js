var express = require('express');
var app = express();
var http = require('http');
var server = http.Server(app);
var io = require('socket.io')(server);
var port = process.env.PORT || 3000;

const URL_ROBO = "http://localhost:7000";
const URL_ROBO_RESPOSTA = `${URL_ROBO}/resposta`;

const CONFIANCA_MINIMA = 0.60;

// 🔹 Agora recebe o socket
function getResposta(mensagem, socket) {
  let retorno = "";

  const mensagemCodificada = encodeURIComponent(mensagem);

  http.get(`${URL_ROBO_RESPOSTA}/${mensagemCodificada}`, (stream) => {

    stream.on("data", (pedaco) => {
      retorno += pedaco;
    });

    stream.on("end", () => {
      try {
        retorno = JSON.parse(retorno);

        if (retorno.confianca >= CONFIANCA_MINIMA) {
          socket.emit("chat message", `🤖 ${retorno.resposta}`);
        } else {
          socket.emit(
            "chat message",
            "🤖 Não sei responder essa pergunta, tente reformular."
          );
        }
      } catch (e) {
        socket.emit("chat message", "🤖 Erro ao processar resposta do bot.");
      }
    });

  }).on("error", () => {
    socket.emit("chat message", "🤖 Erro ao conectar com o serviço.");
  });
}

app.get('/', function (req, res) {
  res.sendFile(__dirname + '/index.html');
});

io.on('connection', function (socket) {

  socket.on('chat message', function (msg) {
    

    // chama o bot
    getResposta(msg, socket);
  });

});

server.listen(port, function () {
  console.log('Atendendo na porta *:' + port);
});
