const http = require('http');
const fs = require('fs');
const { Command } = require('commander');
const path = require('path');

const program = new Command();

program
  .requiredOption('-h, --host <host>', 'адреса сервера')
  .requiredOption('-p, --port <port>', 'порт сервера')
  .requiredOption('-c, --cache <cache>', 'шлях до директорії для кешу');

program.parse(process.argv);

const { host, port, cache } = program.opts();

// створюємо теку для кешу, якщо її нема
if (!fs.existsSync(cache)) {
  fs.mkdirSync(cache);
}

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Proxy server running!');
});

server.listen(port, host, () => {
  console.log(`Сервер запущено на http://${host}:${port}`);
});
