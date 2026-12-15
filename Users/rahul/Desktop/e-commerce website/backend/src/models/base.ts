export interface BaseEntity {
  id: string;
  createdAt: string; // ISO date string, since JSON has no Date type
  updatedAt: string;
}