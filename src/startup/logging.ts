import fs from 'fs';
import TransportStream from 'winston-transport';
import winston from 'winston';
import 'winston-mongodb';

type ErrorLike = {
  message?: unknown;
  stack?: unknown;
};

type WinstonInfo = {
  level: string;
  timestamp?: string;
  message?: unknown;
  stack?: unknown;
};

function formatConsoleErrorMessage({ message, stack }: ErrorLike): string {
  if (typeof stack === 'string' && stack.length > 0) {
    return stack;
  }

  if (typeof message === 'string') {
    return message;
  }

  try {
    return JSON.stringify(message);
  } catch {
    return String(message);
  }
}

function writeFatalToFile(filename: string, label: string, err: unknown): void {
  const normalizedError = err as ErrorLike;
  const stackOrMessage =
    typeof normalizedError?.stack === 'string'
      ? normalizedError.stack
      : typeof normalizedError?.message === 'string'
        ? normalizedError.message
        : String(err);

  const logLine = `[${new Date().toISOString()}] ${label} | ${stackOrMessage}\n`;
  fs.appendFileSync(filename, logLine, 'utf8');
}

function initLogging(): void {
  const consoleFormat = winston.format.combine(
    winston.format.colorize(),
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.printf((info: WinstonInfo) => {
      const { level, timestamp } = info;
      const errorMessage = formatConsoleErrorMessage(info);
      return `[${timestamp ?? new Date().toISOString()}] ${level.toUpperCase()} | ${errorMessage}`;
    }),
  );

  const consoleErrorTransport = new winston.transports.Console({
    level: 'error',
    format: consoleFormat,
  });

  winston.configure({
    level: 'info',
    format: winston.format.combine(
      winston.format.errors({ stack: true }),
      winston.format.timestamp(),
      winston.format.json(),
    ),
    transports: [
      new winston.transports.File({
        filename: 'logs/logFile.log',
        level: 'error',
      }),
      consoleErrorTransport,
    ],
    // Process-level handlers below are responsible for terminating on fatal errors.
    exitOnError: true,
  });

  process.on('uncaughtException', (err: Error) => {
    writeFatalToFile('logs/uncaughtExceptions.log', 'UNCAUGHT_EXCEPTION', err);
    console.error(
      `[${new Date().toISOString()}] ERROR | ${err.stack ?? err.message}`,
    );
    process.exit(1);
  });

  process.on('unhandledRejection', (reason: unknown) => {
    writeFatalToFile(
      'logs/unhandledRejections.log',
      'UNHANDLED_REJECTION',
      reason,
    );
    const normalizedReason = reason as ErrorLike;
    const output =
      typeof normalizedReason?.stack === 'string'
        ? normalizedReason.stack
        : typeof normalizedReason?.message === 'string'
          ? normalizedReason.message
          : String(reason);
    console.error(`[${new Date().toISOString()}] ERROR | ${output}`);
    process.exit(1);
  });

  if (process.env.DB_CONNECTION_STRING) {
    // winston-mongodb augments winston transports at runtime.
    const MongoDBTransport = (
      winston.transports as unknown as {
        MongoDB: new (options: Record<string, unknown>) => TransportStream;
      }
    ).MongoDB;

    const mongoTransport = new MongoDBTransport({
      db: process.env.DB_CONNECTION_STRING,
      collection: 'log',
      level: 'error',
      tryReconnect: true,
    });

    // Surface transport failures so MongoDB logger issues are visible during startup.
    mongoTransport.on('error', (err: ErrorLike) => {
      const message =
        typeof err?.message === 'string'
          ? err.message
          : 'Unknown MongoDB transport error';
      console.error('Winston MongoDB transport error:', message);
    });

    winston.add(mongoTransport);
  } else {
    winston.warn(
      'DB_CONNECTION_STRING is missing. MongoDB logging transport is disabled.',
    );
  }
}

export default initLogging;
