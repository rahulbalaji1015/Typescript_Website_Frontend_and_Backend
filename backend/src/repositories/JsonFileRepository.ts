import { promises as fs } from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { BaseEntity, IRepository } from '../models/index.js';
import { NotFoundError, StorageError } from '../errors/index.js';

function isNodeError(err: unknown): err is NodeJS.ErrnoException {
  return err instanceof Error && 'code' in err;
}

export abstract class JsonFileRepository<T extends BaseEntity> implements IRepository<T> {
  // Promise chain used as a simple lock: write operations run one at a time
  private queue: Promise<unknown> = Promise.resolve();

  protected constructor(
    private readonly filePath: string,
    private readonly entityName: string
  ) {}

  async findAll(): Promise<T[]> {
    return this.readAll();
  }

  async findById(id: string): Promise<T | null> {
    const items = await this.readAll();
    return items.find((item) => item.id === id) ?? null;
  }

  async create(data: Omit<T, keyof BaseEntity>): Promise<T> {
    return this.withLock(async () => {
      const items = await this.readAll();
      const now = new Date().toISOString();
      // The cast goes through unknown because TypeScript cannot prove that
      // a spread of a generic type is still a T
      const entity = { ...data, id: randomUUID(), createdAt: now, updatedAt: now } as unknown as T;
      items.push(entity);
      await this.writeAll(items);
      return entity;
    });
  }

  async update(id: string, data: Partial<Omit<T, keyof BaseEntity>>): Promise<T> {
    return this.withLock(async () => {
      const items = await this.readAll();
      const index = items.findIndex((item) => item.id === id);
      if (index === -1) throw new NotFoundError(this.entityName);

      const updated: T = { ...items[index], ...data, updatedAt: new Date().toISOString() };
      items[index] = updated;
      await this.writeAll(items);
      return updated;
    });
  }

  async delete(id: string): Promise<void> {
    return this.withLock(async () => {
      const items = await this.readAll();
      const remaining = items.filter((item) => item.id !== id);
      if (remaining.length === items.length) throw new NotFoundError(this.entityName);
      await this.writeAll(remaining);
    });
  }

  protected async readAll(): Promise<T[]> {
    try {
      const raw = await fs.readFile(this.filePath, 'utf-8');
      if (raw.trim() === '') return [];
      return JSON.parse(raw) as T[];
    } catch (err) {
      if (isNodeError(err) && err.code === 'ENOENT') return []; // file not created yet
      throw new StorageError(`Failed to read ${this.entityName} data`, err);
    }
  }

  // Atomic save: write to a temp file, then rename over the real one.
  // If the process crashes mid-write, the original file stays intact.
  private async writeAll(items: T[]): Promise<void> {
    const tempPath = `${this.filePath}.tmp`;
    try {
      await fs.mkdir(path.dirname(this.filePath), { recursive: true });
      await fs.writeFile(tempPath, JSON.stringify(items, null, 2), 'utf-8');
      await fs.rename(tempPath, this.filePath);
    } catch (err) {
      throw new StorageError(`Failed to save ${this.entityName} data`, err);
    }
  }

  // Without this, two simultaneous requests could both read the same file,
  // and the second write would silently erase the first (a race condition)
  private withLock<R>(task: () => Promise<R>): Promise<R> {
    const run = this.queue.then(task);
    this.queue = run.catch(() => undefined); // a failed task must not block the next one
    return run;
  }
}