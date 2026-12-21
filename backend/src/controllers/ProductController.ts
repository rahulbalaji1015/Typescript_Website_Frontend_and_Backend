import { Request, Response } from 'express';
import { ProductService } from '../services/index.js';
import { ProductValidator } from '../validators/ProductValidator.js';

export class ProductController {
  constructor(private readonly service: ProductService) {}

  // Arrow-function properties keep `this` bound when passed as route handlers
  list = async (req: Request, res: Response): Promise<void> => {
    const query = ProductValidator.parseQuery(req.query);
    res.json(await this.service.list(query));
  };

  getById = async (req: Request, res: Response): Promise<void> => {
    res.json(await this.service.getById(String(req.params.id)));
  };

  create = async (req: Request, res: Response): Promise<void> => {
    const input = ProductValidator.validateCreate(req.body);
    res.status(201).json(await this.service.create(input));
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const input = ProductValidator.validateUpdate(req.body);
    res.json(await this.service.update(String(req.params.id), input));
  };

  remove = async (req: Request, res: Response): Promise<void> => {
    await this.service.delete(String(req.params.id));
    res.status(204).send();
  };
}