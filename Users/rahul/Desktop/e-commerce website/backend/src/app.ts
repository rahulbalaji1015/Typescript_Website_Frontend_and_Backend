import express, { Application, Request, Response } from 'express';
import cors from 'cors';

export class App {
  public readonly instance: Application;

  constructor() {
    this.instance = express();
    this.configureMiddleware();
    this.configureRoutes();
  }

  private configureMiddleware(): void {
    this.instance.use(cors());
    this.instance.use(express.json());
  }

  private configureRoutes(): void {
    this.instance.get('/api/health', (_req: Request, res: Response) => {
      res.json({ status: 'ok', timestamp: new Date().toISOString() });
    });
  }
}