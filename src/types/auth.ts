export type UserRole = 'citizen' | 'officer' | 'admin';

export type DepartmentId = 'roads' | 'lighting' | 'drainage' | 'sanitation' | 'general';

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  ward: string;
  phone?: string;
  department?: DepartmentId;
  createdAt: string;
  isDemoPreset?: boolean;
}

export interface RegisterInput {
  name: string;
  email: string;
  ward: string;
  phone?: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}
