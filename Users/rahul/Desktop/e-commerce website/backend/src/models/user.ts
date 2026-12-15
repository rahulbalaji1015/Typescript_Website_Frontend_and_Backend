import { BaseEntity } from './base.js';

export type UserRole = 'customer' | 'admin';

export interface User extends BaseEntity {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
}

// Never send the password hash to the client
export type PublicUser = Omit<User, 'passwordHash'>;