const path = require('path');
const express = require('express');
const rateLimit = require('express-rate-limit').rateLimit;
const helmet = require('helmet');
const { HttpError } = require('./utils');

const frontend = path.join(__dirname, '..');

function createApp({ loginLimit = 30 } = {}) {
  const app = express();
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", 'https://cdnjs.cloudflare.com', 'https://fonts.googleapis.com'],
        fontSrc: ['https://cdnjs.cloudflare.com', 'https://fonts.gstatic.com'],
        // Local development runs without HTTPS
        upgradeInsecureRequests: null,
      },
    },
  }));
  app.use(express.json({ limit: '50kb' }));

  app.use('/api/auth', rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: loginLimit,
    message: { msg: 'Too many attempts. Try again in 15 minutes.' },
  }), require('./routes/authRoutes'));
  for (const name of ['contract', 'dashboard', 'message', 'payment', 'visitor']) {
    app.use(`/api/${name === 'dashboard' ? name : `${name}s`}`, require(`./routes/${name}Routes`));
  }
  app.use('/api', (req, res, next) => next(new HttpError(404, 'Not found')));

  // Listed one by one so that the backend folder and its .env are never served
  app.use('/css', express.static(path.join(frontend, 'css')));
  app.use('/js', express.static(path.join(frontend, 'js')));
  app.get('/', (req, res) => res.sendFile(path.join(frontend, 'index.html')));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.name === 'CastError') return res.status(400).json({ msg: 'That id is not valid' });
    if (err.code === 11000) return res.status(409).json({ msg: 'That already exists' });
    const status = err.status || 500;
    if (status >= 500) console.error(err);
    return res.status(status).json({ msg: status >= 500 ? 'Something went wrong' : err.message });
  });
  return app;
}

module.exports = createApp;
