import { Router } from 'express';
import { z } from 'zod';
import { execute, query, queryOne } from '../../config/db';
import { rateLimit } from '../../middleware/rateLimit';
import { asyncHandler, HttpError, parseId } from '../../utils/http';

const router = Router();

const PROGRAM_COLUMNS = `id, type, category, name, description, duration_hours, price_per_hour,
  final_project_hours, price_offline, price_online`;

// Daftar program untuk halaman awal. Hasil sudah dikelompokkan: corporate (per kategori) & bootcamp.
router.get(
  '/programs',
  asyncHandler(async (_req, res) => {
    const data = await query<any>(
      `SELECT ${PROGRAM_COLUMNS} FROM programs WHERE is_active = 1 ORDER BY type ASC, sort_order ASC, id ASC`
    );
    res.json({ data });
  })
);

router.get(
  '/programs/:id',
  asyncHandler(async (req, res) => {
    const row = await queryOne(`SELECT ${PROGRAM_COLUMNS} FROM programs WHERE id = ? AND is_active = 1`, [
      parseId(req.params.id),
    ]);
    if (!row) throw new HttpError(404, 'Program tidak ditemukan');
    res.json({ data: row });
  })
);

const optText = (max: number) =>
  z.preprocess(
    (v) => (typeof v === 'string' && v.trim() === '' ? undefined : v),
    z.string().trim().max(max).optional()
  );

const registrationSchema = z.object({
  programId: z.coerce.number().int().positive('Program wajib dipilih'),
  fullName: z.string().trim().min(2, 'Nama minimal 2 karakter').max(120),
  email: z.string().trim().email('Format email tidak valid').max(160).transform((s) => s.toLowerCase()),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{8,20}$/, 'Nomor WhatsApp tidak valid'),
  participantCount: z.coerce.number().int().min(1, 'Minimal 1 peserta').max(1000).default(1),
  mode: z.enum(['offline', 'online']).optional(), // khusus bootcamp
  notes: optText(2000),
  website: z.string().optional(), // honeypot: harus kosong, field ini disembunyikan di form
});

// Form pendaftaran dari halaman awal (tanpa login) -> masuk ke halaman admin
router.post(
  '/registrations',
  rateLimit({ windowMs: 10 * 60 * 1000, max: 5, message: 'Terlalu banyak pendaftaran dari perangkat ini, coba lagi nanti' }),
  asyncHandler(async (req, res) => {
    const d = registrationSchema.parse(req.body);

    // Honeypot: bot yang mengisi field tersembunyi dikira sukses, tapi tidak disimpan
    if (d.website) return res.status(201).json({ message: 'Pendaftaran berhasil dikirim' });

    const program = await queryOne<any>('SELECT * FROM programs WHERE id = ? AND is_active = 1', [d.programId]);
    if (!program) throw new HttpError(404, 'Program tidak ditemukan atau sudah tidak tersedia');

    let mode: 'offline' | 'online' | null = null;
    let participantCount = d.participantCount;
    let estimatedTotal: number | null = null;

    if (program.type === 'corporate') {
      estimatedTotal = program.price_per_hour != null ? program.duration_hours * program.price_per_hour : null;
    } else {
      if (!d.mode) throw new HttpError(400, 'Pilih mode belajar (offline atau online)');
      mode = d.mode;
      participantCount = 1;
      estimatedTotal = mode === 'offline' ? program.price_offline : program.price_online;
    }

    // Cegah double submit: email + program yang sama dalam 24 jam terakhir
    const dup = await queryOne(
      `SELECT id FROM registrations
       WHERE email = ? AND program_id = ? AND created_at > (NOW() - INTERVAL 1 DAY)`,
      [d.email, program.id]
    );
    if (dup) throw new HttpError(409, 'Kamu sudah mendaftar program ini. Tim kami akan segera menghubungi kamu.');

    const r = await execute(
      `INSERT INTO registrations
        (program_id, program_name, program_type, full_name, email, phone,
         participant_count, mode, notes, estimated_total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        program.id,
        program.name,
        program.type,
        d.fullName,
        d.email,
        d.phone,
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
