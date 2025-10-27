const http = require('http');
const fs = require('fs');
const { Command } = require('commander');
const path = require('path');

// Ініціалізація commander для аргументів командного рядка
const program = new Command();

program
  .requiredOption('-h, --host <host>', 'адреса сервера')
  .requiredOption('-p, --port <port>', 'порт сервера')
  .requiredOption('-c, --cache <cache>', 'шлях до директорії для кешу');

program.parse(process.argv);

// Отримуємо параметри
const { host, port, cache } = program.opts();

// створюємо теку для кешу, якщо її нема
if (!fs.existsSync(cache)) {
  fs.mkdirSync(cache);
}

// Підключаємо проміс-версію файлової системи
const fsPromises = fs.promises;

// Створюємо HTTP-сервер
const server = http.createServer(async (req, res) => {
  const code = req.url.slice(1); // наприклад, /200
  const filePath = path.join(cache, `${code}.jpg`);

  try {
    if (req.method === 'GET') {
      // Прочитати картинку з кешу
      const data = await fsPromises.readFile(filePath);
      res.writeHead(200, { 'Content-Type': 'image/jpeg' });
      res.end(data);

    } else if (req.method === 'PUT') {
      // Записати нову картинку у кеш
      const chunks = [];
      req.on('data', chunk => chunks.push(chunk));
      req.on('end', async () => {
        await fsPromises.writeFile(filePath, Buffer.concat(chunks));
        res.writeHead(201);
        res.end('Created');
      });

    } else if (req.method === 'DELETE') {
      // Видалити картинку з кешу
      await fsPromises.unlink(filePath);
      res.writeHead(200);
      res.end('Deleted');

    } else {
      // Якщо метод не підтримується
      res.writeHead(405);
      res.end('Method not allowed');
    }

  } catch (err) {
    // Якщо файл не знайдено
    res.writeHead(404);
    res.end('Not Found');
  }
});

// Запуск сервера
server.listen(port, host, () => {
  console.log(`Сервер запущено на http://${host}:${port}`);
});
