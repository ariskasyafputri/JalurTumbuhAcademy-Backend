# Academy - Backend (Express + TypeScript + MySQL)

Konsep: halaman awal publik (tanpa login) untuk melihat program & mendaftar,
dan halaman admin (login) untuk mengelola pendaftar dan program.

## Cara menjalankan
1. Import `sql/academy_db.sql` ke MySQL / phpMyAdmin (otomatis membuat database `academy_db`).
2. Salin `.env.example` menjadi `.env`, lalu sesuaikan (terutama `DB_NAME=academy_db`, `JWT_SECRET`, `ADMIN_*`).
3. `npm install`
4. `npm run seed`  (membuat akun admin dari `.env`)
5. `npm run dev`   (API di http://localhost:4000)

## Endpoint
Publik (tanpa login)
- `GET  /api/public/programs`          daftar program aktif (corporate & bootcamp)
- `GET  /api/public/programs/:id`
- `POST /api/public/registrations`    kirim form pendaftaran

Auth admin
- `POST  /api/auth/login`
- `GET   /api/auth/me`
- `PATCH /api/auth/password`

Admin (wajib Bearer token)
- `GET    /api/admin/stats`
- `GET    /api/admin/registrations`          ?page&limit&status&type&programId&q
- `GET    /api/admin/registrations/export`   CSV (filter sama seperti list)
- `GET    /api/admin/registrations/:id`
- `PATCH  /api/admin/registrations/:id`      { status, adminNotes }
- `DELETE /api/admin/registrations/:id`
- `GET/POST /api/admin/programs`, `PATCH/DELETE /api/admin/programs/:id`

Body `POST /api/public/registrations`:
```json
{
  "programId": 1,
  "fullName": "Budi",
  "email": "budi@mail.com",
  "phone": "081234567890",
  "organization": "PT Maju",
  "position": "IT Manager",
  "participantCount": 10,
  "mode": "online",
  "notes": "Mohon jadwal Januari",
  "website": ""
}
```
- Corporate: `organization` wajib, `participantCount` dipakai, `mode` diabaikan.
- Bootcamp: `mode` (`offline`/`online`) wajib, `participantCount` otomatis 1.
- `website` adalah honeypot anti-bot: biarkan kosong (field disembunyikan di form).
