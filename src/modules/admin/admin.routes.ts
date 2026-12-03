import { Router } from 'express';
import { z } from 'zod';
import { execute, query, queryOne } from '../../config/db';
import { authenticate } from '../../middleware/auth';
import { asyncHandler, HttpError, pagination, parseId } from '../../utils/http';

const router = Router();
router.use(authenticate);

const STATUSES = ['new', 'contacted', 'confirmed', 'cancelled'] as const;
const TYPES = ['corporate', 'bootcamp'] as const;

// ===================== DASHBOARD =====================
router.get(
  '/stats',
  asyncHandler(async (_req, res) => {
    const [row] = await query<any>(
      `SELECT COUNT(*) AS total,
              COALESCE(SUM(status = 'new'), 0) AS new_count,
              COALESCE(SUM(status = 'contacted'), 0) AS contacted_count,
              COALESCE(SUM(status = 'confirmed'), 0) AS confirmed_count,
              COALESCE(SUM(status = 'cancelled'), 0) AS cancelled_count,
              COALESCE(SUM(program_type = 'corporate'), 0) AS corporate_count,
              COALESCE(SUM(program_type = 'bootcamp'), 0) AS bootcamp_count
       FROM registrations`
    );
    const [prog] = await query<any>(
      `SELECT COUNT(*) AS total, COALESCE(SUM(is_active = 1), 0) AS active FROM programs`
    );
    res.json({
      data: {
        registrations: {
          total: Number(row.total),
          new: Number(row.new_count),
          contacted: Number(row.contacted_count),
          confirmed: Number(row.confirmed_count),
          cancelled: Number(row.cancelled_count),
          corporate: Number(row.corporate_count),
          bootcamp: Number(row.bootcamp_count),
        },
        programs: { total: Number(prog.total), active: Number(prog.active) },
      },
    });
  })
);

// ===================== PENDAFTAR =====================
function registrationFilters(q: any) {
  const where: string[] = [];
  const params: any[] = [];
  if (q.status && (STATUSES as readonly string[]).includes(q.status)) {
    where.push('r.status = ?');
    params.push(q.status);
  }
  if (q.type && (TYPES as readonly string[]).includes(q.type)) {
    where.push('r.program_type = ?');
    params.push(q.type);
  }
  if (q.programId) {
    where.push('r.program_id = ?');
    params.push(parseId(q.programId));
  }
  if (q.q) {
    where.push('(r.full_name LIKE ? OR r.email LIKE ? OR r.phone LIKE ? OR r.program_name LIKE ?)');
    const like = `%${q.q}%`;
    params.push(like, like, like, like);
  }
  return { w: where.length ? `WHERE ${where.join(' AND ')}` : '', params };
}

router.get(
  '/registrations',
  asyncHandler(async (req, res) => {
    const { page, limit, offset } = pagination(req.query);
    const { w, params } = registrationFilters(req.query);
    const [{ total }] = await query<{ total: number }>(`SELECT COUNT(*) AS total FROM registrations r ${w}`, params);
    const data = await query(
      `SELECT r.* FROM registrations r ${w} ORDER BY r.created_at DESC, r.id DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );
    res.json({ data, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  })
);

const csvCell = (v: any) => {
  const s = v == null ? '' : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};


router.get(
  '/registrations/:id',
  asyncHandler(async (req, res) => {
    const row = await queryOne('SELECT * FROM registrations WHERE id = ?', [parseId(req.params.id)]);
    if (!row) throw new HttpError(404, 'Data pendaftar tidak ditemukan');
    res.json({ data: row });
  })
);

const registrationPatchSchema = z.object({
  status: z.enum(STATUSES).optional(),
  adminNotes: z.string().trim().max(3000).nullable().optional(),
});

router.patch(
  '/registrations/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const d = registrationPatchSchema.parse(req.body);
    const sets: string[] = [];
    const params: any[] = [];
    if (d.status !== undefined) { sets.push('status = ?'); params.push(d.status); }
    if (d.adminNotes !== undefined) { sets.push('admin_notes = ?'); params.push(d.adminNotes || null); }
    if (!sets.length) throw new HttpError(400, 'Tidak ada data yang diubah');
    const r = await execute(`UPDATE registrations SET ${sets.join(', ')} WHERE id = ?`, [...params, id]);
    if (!r.affectedRows) throw new HttpError(404, 'Data pendaftar tidak ditemukan');
    res.json({ data: await queryOne('SELECT * FROM registrations WHERE id = ?', [id]) });
  })
);

router.delete(
  '/registrations/:id',
  asyncHandler(async (req, res) => {
    const r = await execute('DELETE FROM registrations WHERE id = ?', [parseId(req.params.id)]);
    if (!r.affectedRows) throw new HttpError(404, 'Data pendaftar tidak ditemukan');
    res.json({ message: 'Data pendaftar dihapus' });
  })
);

// ===================== PROGRAM (Corporate Training & Bootcamp) =====================
const nullableText = (max: number) =>
  z.preprocess((v) => (typeof v === 'string' && v.trim() === '' ? null : v), z.string().trim().max(max).nullable().optional());
const nullableInt = (max: number) =>
  z.preprocess((v) => (v === '' ? null : v), z.coerce.number().int().min(0).max(max).nullable().optional());

const programSchema = z
  .object({
    type: z.enum(TYPES),
    category: nullableText(80),
    name: z.string().trim().min(2, 'Nama program minimal 2 karakter').max(160),
    description: nullableText(5000),
    durationHours: z.coerce.number().int().min(1, 'Durasi minimal 1 jam').max(2000),
    pricePerHour: nullableInt(1_000_000_000), // corporate
    finalProjectHours: nullableInt(2000), // bootcamp
    priceOffline: nullableInt(2_000_000_000), // bootcamp
    priceOnline: nullableInt(2_000_000_000), // bootcamp
    isActive: z.boolean().default(true),
    sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  })
  .superRefine((d, ctx) => {
    if (d.type === 'corporate' && d.pricePerHour == null) {
      ctx.addIssue({ code: 'custom', path: ['pricePerHour'], message: 'Biaya per jam wajib diisi untuk Corporate Training' });
    }
    if (d.type === 'bootcamp') {
      if (d.priceOffline == null) ctx.addIssue({ code: 'custom', path: ['priceOffline'], message: 'Biaya offline wajib diisi untuk Bootcamp' });
      if (d.priceOnline == null) ctx.addIssue({ code: 'custom', path: ['priceOnline'], message: 'Biaya online wajib diisi untuk Bootcamp' });
    }
  });

type ProgramInput = z.infer<typeof programSchema>;

const programValues = (d: ProgramInput) => {
  const corp = d.type === 'corporate';
  return [
    d.type,
    corp ? d.category ?? null : null,
    d.name,
    d.description ?? null,
    d.durationHours,
    corp ? d.pricePerHour ?? null : null,
    corp ? null : d.finalProjectHours ?? null,
    corp ? null : d.priceOffline ?? null,
    corp ? null : d.priceOnline ?? null,
    d.isActive ? 1 : 0,
    d.sortOrder,
  ];
};

const rowToInput = (r: any) => ({
  type: r.type,
  category: r.category,
  name: r.name,
  description: r.description,
  durationHours: r.duration_hours,
  pricePerHour: r.price_per_hour,
  finalProjectHours: r.final_project_hours,
  priceOffline: r.price_offline,
  priceOnline: r.price_online,
  isActive: !!r.is_active,
  sortOrder: r.sort_order,
});

router.get(
  '/programs',
  asyncHandler(async (req, res) => {
    const where: string[] = [];
    const params: any[] = [];
    if (req.query.type && (TYPES as readonly string[]).includes(String(req.query.type))) {
      where.push('p.type = ?');
      params.push(req.query.type);
    }
    if (req.query.q) {
      where.push('(p.name LIKE ? OR p.category LIKE ?)');
      params.push(`%${req.query.q}%`, `%${req.query.q}%`);
    }
    const w = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const data = await query(
      `SELECT p.*, (SELECT COUNT(*) FROM registrations r WHERE r.program_id = p.id) AS total_registrations
       FROM programs p ${w} ORDER BY p.type ASC, p.sort_order ASC, p.id ASC`,
      params
    );
    res.json({ data });
  })
);

router.post(
  '/programs',
  asyncHandler(async (req, res) => {
    const d = programSchema.parse(req.body);
    const r = await execute(
      `INSERT INTO programs (type, category, name, description, duration_hours, price_per_hour,
         final_project_hours, price_offline, price_online, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      programValues(d)
    );
    res.status(201).json({ data: await queryOne('SELECT * FROM programs WHERE id = ?', [r.insertId]) });
  })
);

router.patch(
  '/programs/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const existing = await queryOne<any>('SELECT * FROM programs WHERE id = ?', [id]);
    if (!existing) throw new HttpError(404, 'Program tidak ditemukan');
    // gabungkan data lama + perubahan, lalu validasi ulang secara utuh
    const d = programSchema.parse({ ...rowToInput(existing), ...req.body });
    await execute(
      `UPDATE programs SET type = ?, category = ?, name = ?, description = ?, duration_hours = ?,
         price_per_hour = ?, final_project_hours = ?, price_offline = ?, price_online = ?,
         is_active = ?, sort_order = ?
       WHERE id = ?`,
      [...programValues(d), id]
    );
    res.json({ data: await queryOne('SELECT * FROM programs WHERE id = ?', [id]) });
  })
);

// Pendaftar lama tetap aman: nama program tersimpan di tabel registrations (program_name)
router.delete(
  '/programs/:id',
  asyncHandler(async (req, res) => {
    const r = await execute('DELETE FROM programs WHERE id = ?', [parseId(req.params.id)]);
    if (!r.affectedRows) throw new HttpError(404, 'Program tidak ditemukan');
    res.json({ message: 'Program dihapus' });
  })
);

export default router;
