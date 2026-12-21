import path from 'node:path';
import { User } from '../models/index.js';
import { DATA_DIR } from '../config/paths.js';
import { JsonFileRepository } from './JsonFileRepository.js';

export class UserRepository extends JsonFileRepository<User> {
  constructor(filePath: string = path.join(DATA_DIR, 'users.json')) {
    super(filePath, 'User');
  }

  async findByEmail(email: string): Promise<User | null> {
    const users = await this.readAll();
    return users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? null;
  }
}