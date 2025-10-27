const http = require('http');
const fs = require('fs');
const { Command } = require('commander');
const path = require('path');
const superagent = require('superagent'); // модуль для запиту до http.cat

const program = new Command();

program
  .requiredOption('-h, --host <host>', 'адреса сервера')
  .requiredOption('-p, --port <port>', 'порт сервера')
  .requiredOption('-c, --cache <cache>', 'шлях до директорії для кешу');

program.parse(process.argv);

const { host, port, cache } = program.opts();

if (!fs.existsSync(cache)) {
  fs.mkdirSync(cache);
}

const fsPromises = fs.promises;

const server = http.createServer(async (req, res) => {
  const code = req.url.slice(1); 
  const filePath = path.join(cache, `${code}.jpg`);

  try {
    if (req.method === 'GET') {
      try {
        const data = await fsPromises.readFile(filePath);
        res.writeHead(200, { 'Content-Type': 'image/jpeg' });
        res.end(data);
      } catch {
        try {
          const response = await superagent.get(`https://http.cat/${code}`).responseType('arraybuffer');
          const img = response.body;

          await fsPromises.writeFile(filePath, img);

          res.writeHead(200, { 'Content-Type': 'image/jpeg' });
          res.end(img);
        } catch {
          res.writeHead(404);
          res.end('Not Found');
        }
      }

    } else if (req.method === 'PUT') {
      const chunks = [];
      req.on('data', chunk => chunks.push(chunk));
      req.on('end', async () => {
        await fsPromises.writeFile(filePath, Buffer.concat(chunks));
        res.writeHead(201);
        res.end('Created');
      });

    } else if (req.method === 'DELETE') {
      await fsPromises.unlink(filePath);
      res.writeHead(200);
      res.end('Deleted');

    } else {
      res.writeHead(405);
      res.end('Method not allowed');
    }

  } catch (err) {
    res.writeHead(404);
    res.end('Not Found');
  }
});

server.listen(port, host, () => {
  console.log(`Сервер запущено на http://${host}:${port}`);
});
