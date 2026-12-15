import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { OutOfStockError } from './errors/index.js';

export class App {
  public readonly instance: Application;

  constructor() {
    this.instance = express();
    this.configureMiddleware();
    this.configureRoutes();
    this.configureErrorHandling();
  }

  private configureMiddleware(): void {
    this.instance.use(cors());
    this.instance.use(express.json());
  }

  private configureRoutes(): void {
    this.instance.get('/api/health', (_req: Request, res: Response) => {
      res.json({ status: 'ok', timestamp: new Date().toISOString() });
    });

    // TEMPORARY: remove after verifying
    this.instance.get('/api/test-error', () => {
      throw new OutOfStockError('Wireless Mouse');
    });
  }

  // Must be registered AFTER all routes
  private configureErrorHandling(): void {
    this.instance.use(notFoundHandler);
    this.instance.use(errorHandler);
  }
}