import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import config from '../config/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const LOG_LEVELS = Object.freeze({
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
});

const LOG_COLORS = Object.freeze({
  error: '\x1b[31m',
  warn: '\x1b[33m',
  info: '\x1b[36m',
  http: '\x1b[32m',
  debug: '\x1b[90m',
  reset: '\x1b[0m',
});

class Logger {
  constructor() {
    this.level = config.log.level || 'info';
    this.logDir = path.resolve(__dirname, '../../', config.log.dir);

    if (config.isProd) {
      this._ensureLogDir();
    }

    this._streams = [];
    if (config.isProd) {
      this._streams.push(fs.createWriteStream(path.join(this.logDir, 'app.log'), { flags: 'a' }));
      this._streams.push(fs.createWriteStream(path.join(this.logDir, 'error.log'), { flags: 'a' }));
    }
  }

  _ensureLogDir() {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  _shouldLog(level) {
    return LOG_LEVELS[level] <= LOG_LEVELS[this.level];
  }

  _formatMessage(level, message, meta = {}) {
    const timestamp = new Date().toISOString();
    const metaStr = Object.keys(meta).length > 0 ? ` ${JSON.stringify(meta)}` : '';
    return `[${timestamp}] [${level.toUpperCase()}] ${message}${metaStr}`;
  }

  _write(level, message, meta = {}) {
    if (!this._shouldLog(level)) return;

    const formatted = this._formatMessage(level, message, meta);

    // Console output with colors
    if (!config.isProd) {
      const color = LOG_COLORS[level] || '';
      const reset = LOG_COLORS.reset;
      console.log(`${color}${formatted}${reset}`);
    } else {
      console.log(formatted);
    }

    // File output in production
    if (config.isProd) {
      for (const stream of this._streams) {
        try {
          stream.write(formatted + '\n');
        } catch {
          // Silently fail on write errors
        }
      }
    }
  }

  error(message, meta = {}) {
    this._write('error', message, meta);
  }

  warn(message, meta = {}) {
    this._write('warn', message, meta);
  }

  info(message, meta = {}) {
    this._write('info', message, meta);
  }

  http(message, meta = {}) {
    this._write('http', message, meta);
  }

  debug(message, meta = {}) {
    this._write('debug', message, meta);
  }

  stream() {
    return {
      write: (message) => {
        this.http(message.trim());
      },
    };
  }
}

const logger = new Logger();
export { logger };
export default logger;