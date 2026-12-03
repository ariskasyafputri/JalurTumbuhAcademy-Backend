import { Router } from 'express';
import { z } from 'zod';
import { execute, queryOne } from '../../config/db';
import { authenticate, getUserById } from '../../middleware/auth';
import { hashPassword, signToken, verifyPassword } from '../../utils/auth';
import { asyncHandler, HttpError } from '../../utils/http';

const router = Router();

const loginSchema = z.object({
  email: z.string().trim().email('Format email tidak valid').max(160).transform((s) => s.toLowerCase()),
  password: z.string().min(1, 'Password wajib diisi'),
});

// Login khusus admin (peserta/pendaftar tidak perlu login)
router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = loginSchema.parse(req.body);
    const raw = await queryOne<any>('SELECT * FROM users WHERE email = ?', [email]);
    if (!raw || !(await verifyPassword(password, raw.password_hash))) {
      throw new HttpError(401, 'Email atau password salah');
    }
    if (!raw.is_active) throw new HttpError(403, 'Akun dinonaktifkan');
    const user = await getUserById(raw.id);
    res.json({ token: signToken(raw.id), user });
  })
);

router.get(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    res.json({ user: req.user });
  })
);

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Password lama wajib diisi'),
  newPassword: z.string().min(8, 'Password baru minimal 8 karakter').max(100),
});

router.patch(
  '/password',
  authenticate,
  asyncHandler(async (req, res) => {
    const d = changePasswordSchema.parse(req.body);
    const raw = await queryOne<any>('SELECT password_hash FROM users WHERE id = ?', [req.user!.id]);
    if (!raw || !(await verifyPassword(d.currentPassword, raw.password_hash))) {
      throw new HttpError(400, 'Password lama salah');
    }
    await execute('UPDATE users SET password_hash = ? WHERE id = ?', [await hashPassword(d.newPassword), req.user!.id]);
    res.json({ message: 'Password berhasil diubah' });
  })
);

export default router;
