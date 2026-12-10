import { Router } from 'express';
import { z } from 'zod';
import { execute, query, queryOne } from '../../config/db';
import { authenticate, getProfile } from '../../middleware/auth';
import { rateLimit } from '../../middleware/rateLimit';
import { asyncHandler, HttpError, parseId } from '../../utils/http';

const router = Router();

const PROGRAM_COLUMNS = `id, type, category, name, description, duration_hours, price_per_hour,
  final_project_hours, price_offline, price_online`;

router.get(
  '/programs',
  asyncHandler(async (_req, res) => {
    const data = await query<any>(
      `SELECT ${PROGRAM_COLUMNS} FROM academy_programs WHERE is_active = 1 ORDER BY type ASC, sort_order ASC, id ASC`
    );
    res.json({ data });
  })
);

router.get(
  '/programs/:id',
  asyncHandler(async (req, res) => {
    const row = await queryOne(`SELECT ${PROGRAM_COLUMNS} FROM academy_programs WHERE id = ? AND is_active = 1`, [
      parseId(req.params.id),
    ]);
    if (!row) throw new HttpError(404, 'Program tidak ditemukan');
    res.json({ data: row });
  })
);

router.get(
  '/my-registrations',
  authenticate,
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const data = await query<any>(
      `SELECT 
        r.id,
        r.user_id,
        r.program_id,
        COALESCE(p.name, r.program_name) AS program_name,
        COALESCE(p.type, r.program_type) AS program_type,
        r.full_name,
        r.email,
        r.phone,
        r.referral_source,
        r.participant_count,
        r.mode,
        r.notes,
        r.estimated_total,
        r.status,
        r.admin_notes,
        r.created_at,
        r.updated_at
      FROM academy_registrations r
      LEFT JOIN academy_programs p ON r.program_id = p.id
      WHERE r.user_id = ?
      ORDER BY r.created_at DESC`,
      [userId]
    );

    res.json({ data });
  })
);

const optText = (max: number) =>
  z.preprocess(
    (v) => (typeof v === 'string' && v.trim() === '' ? undefined : v),
    z.string().trim().max(max).optional()
  );

const registrationSchema = z.object({
  programId: z.coerce.number().int().positive('Program wajib dipilih'),
  phone: optText(20).refine((v) => v === undefined || /^[0-9+\-\s()]{8,20}$/.test(v), 'Nomor WhatsApp tidak valid'),
  participantCount: z.coerce.number().int().min(1, 'Minimal 1 peserta').max(1000).default(1),
  mode: z.enum(['offline', 'online']).optional(),
  referralSource: z.string().trim().min(1, 'Pilih dari mana kamu mengetahui Jalur Tumbuh Academy').max(160),
  notes: optText(2000),
});

router.post(
  '/registrations',
  rateLimit({ windowMs: 10 * 60 * 1000, max: 10, message: 'Terlalu banyak pendaftaran dari perangkat ini, coba lagi nanti' }),
  authenticate,
  asyncHandler(async (req, res) => {
    const d = registrationSchema.parse(req.body);
    const userId = req.user!.id;

    const profile = await getProfile(userId);
    if (!profile) throw new HttpError(401, 'Akun tidak ditemukan');

    const phone = profile.phone ?? d.phone;
    if (!phone) throw new HttpError(400, 'Nomor WhatsApp wajib diisi');

    const program = await queryOne<any>('SELECT * FROM academy_programs WHERE id = ? AND is_active = 1', [d.programId]);
    if (!program) throw new HttpError(404, 'Program tidak ditemukan atau sudah tidak tersedia');

    let mode: 'offline' | 'online' | null = null;
    let participantCount = d.participantCount;
    let estimatedTotal: number | null = null;

    if (program.type === 'corporate') {
      estimatedTotal = program.price_per_hour != null ? program.duration_hours * program.price_per_hour : null;
    } else {
      if (!d.mode) {
        throw new HttpError(400, 'Pilih metode belajar (Offline atau Online) untuk program Bootcamp');
      }
      participantCount = 1;
      mode = d.mode;
      estimatedTotal = mode === 'offline' ? program.price_offline : program.price_online;
    }

    const dup = await queryOne(
      `SELECT id FROM academy_registrations
       WHERE user_id = ? AND program_id = ? AND created_at > (NOW() - INTERVAL 1 DAY)`,
      [userId, program.id]
    );
    if (dup) throw new HttpError(409, 'Kamu sudah mendaftar program ini. Tim kami akan segera menghubungi kamu.');

    if (!profile.phone) {
      const existing = await queryOne<any>('SELECT id FROM jobs_candidate_profiles WHERE user_id = ?', [userId]);
      if (existing) await execute('UPDATE jobs_candidate_profiles SET phone = ? WHERE id = ?', [phone, existing.id]);
      else await execute('INSERT INTO jobs_candidate_profiles (user_id, phone) VALUES (?, ?)', [userId, phone]);
    }

    const r = await execute(
      `INSERT INTO academy_registrations
        (user_id, program_id, program_name, program_type, full_name, email, phone, referral_source,
         participant_count, mode, notes, estimated_total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        program.id,
        program.name,
        program.type,
        profile.fullName,
        profile.email,
        phone,
        d.referralSource,
        participantCount,
        mode,
        d.notes ?? null,
        estimatedTotal,
      ]
    );

    res.status(201).json({ message: 'Pendaftaran berhasil dikirim', data: { id: r.insertId } });
  })
);

export default router;