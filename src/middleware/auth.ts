import { NextFunction, Request, Response } from 'express';
import { queryOne } from '../config/db';
import { AuthUser } from '../types';
import { verifyToken } from '../utils/auth';
import { HttpError } from '../utils/http';

export async function getUserById(userId: number): Promise<AuthUser | null> {
  const u = await queryOne<any>('SELECT id, name, email, role, is_active FROM users WHERE id = ?', [userId]);
  if (!u || !u.is_active) return null;
  return { id: u.id, name: u.name, email: u.email, role: u.role };
}

/** Semua endpoint /api/admin/* wajib lewat middleware ini (hanya akun admin yang punya login). */
export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) throw new HttpError(401, 'Silakan login terlebih dahulu');
    let id: number;
    try {
      id = Number(verifyToken(header.slice(7)).sub);
    } catch {
      throw new HttpError(401, 'Token tidak valid atau kedaluwarsa');
    }
    const user = await getUserById(id);
    if (!user) throw new HttpError(401, 'Akun tidak ditemukan atau dinonaktifkan');
    req.user = user;
    next();
  } catch (e) {
    next(e);
  }
}
