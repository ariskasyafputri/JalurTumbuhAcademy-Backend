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

export interface AccountProfile {
  fullName: string;
  email: string;
  phone: string | null;
}

/** Data profil dari akun Jalur Tumbuh: nama & email (users) + nomor WA (jobs_candidate_profiles) */
export async function getProfile(userId: number): Promise<AccountProfile | null> {
  const r = await queryOne<any>(
    `SELECT u.name, u.email, p.phone
     FROM users u
     LEFT JOIN jobs_candidate_profiles p ON p.user_id = u.id
     WHERE u.id = ?`,
    [userId]
  );
  if (!r) return null;
  return { fullName: r.name, email: r.email, phone: r.phone ? String(r.phone).trim() || null : null };
}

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

export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    if (header?.startsWith('Bearer ')) {
      const id = Number(verifyToken(header.slice(7)).sub);
      req.user = (await getUserById(id)) ?? undefined;
    }
    next();
  } catch {
    req.user = undefined;
    next();
  }
}

/** Membatasi akses khusus role admin dan super_admin untuk mengelola Academy */
export function authorizeAdmin(req: Request, _res: Response, next: NextFunction) {
  if (!req.user) return next(new HttpError(401, 'Silakan login terlebih dahulu'));
  if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
    return next(new HttpError(403, 'Akses ditolak: Hanya admin yang diizinkan'));
  }
  next();
}