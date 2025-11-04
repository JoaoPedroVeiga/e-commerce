// src/auth/types/user-from-jwt.type.ts
import { User } from '@prisma/client';

export type UserFromJwt = Pick<User, 'id' | 'email' | 'name'>;
