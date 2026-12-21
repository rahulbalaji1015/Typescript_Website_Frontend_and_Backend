import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { ProductRepository } from './repositories/ProductRepository.js';
import { ProductService } from './services/index.js';
import { ProductController } from './controllers/ProductController.js';
import { createProductRouter } from './routes/productRoutes.js';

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

    // Compose the layers: repository -> service -> controller -> router
    const productRepository = new ProductRepository();
    const productService = new ProductService(productRepository);
    const productController = new ProductController(productService);
    this.instance.use('/api/products', createProductRouter(productController));
  }

  private configureErrorHandling(): void {
    this.instance.use(notFoundHandler);
    this.instance.use(errorHandler);
  }
}