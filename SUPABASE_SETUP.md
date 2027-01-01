# Persiapan Supabase

## Status implementasi lokal

Repository sekarang memiliki Supabase browser/server client, proxy pembaruan sesi, alur login/reset password, proteksi layout `/admin`, dashboard, dan pengelolaan laporan, transaksi, alokasi, serta ringkasan MWC. Setiap Server Action keuangan meminta `requireAdmin()`; constraint database tetap menjadi penjaga saldo dan relasi. Ekspor buku Admin tersedia ke PDF dan Excel.

Berita dan program membaca tabel CMS yang didefinisikan di `supabase/migrations/202612310001_cms_foundation.sql`. Migration ini belum dijalankan oleh aplikasi. UI CMS dapat menampilkan error sampai migration ditinjau dan diterapkan secara manual. Input gambar saat ini berupa URL HTTPS; bucket dan upload Supabase Storage belum disiapkan.

Audit ini tidak menjalankan CRUD/Auth/RLS terhadap data live. Migration `202610050001_report_management_foundation.sql` adalah rancangan lokal, bukan bukti schema remote. CRUD donor, kontribusi, dan buku menggunakan metadata remote yang diberikan pemilik project; tidak memakai migration lokal sebagai sumber schema untuk tabel-tabel tersebut.

### Metadata remote yang diberikan pemilik project

- `donors`: `id` default `gen_random_uuid()`, `allow_public_display` default `false`, `created_at` default `now()`; `name` dan `allow_public_display` wajib.
- `donor_contributions`: `id` default `gen_random_uuid()`, `amount` default `0`, `created_at` default `now()`; `donor_id` nullable; `report_id`, `period_month`, `period_year`, dan `amount` wajib. FK mengarah ke `donors.id` dan `reports.id`.
- `report_books`: `id` default `gen_random_uuid()`, keempat saldo default `0`, `created_at` default `now()`; FK ke laporan dan self-reference, serta unique `(report_id, book_code)`.
- `import_batches`: `id` default `gen_random_uuid()`, `status` default `'processing'`, hitungan default `0`, `created_at` default `now()`; `imported_by` nullable dan mengarah ke `auth.users.id`.
- `import_rows`: `id` default `gen_random_uuid()`, `validation_status` default `'pending_review'`, `created_at` default `now()`.

Metadata lanjutan yang diberikan pemilik project mengonfirmasi CHECK kontribusi: `amount >= 0`, `period_month` 1–12, dan `period_year` 2000–2200. Status batch yang valid adalah `processing`, `needs_review`, `verified`, `failed`; status baris adalah `pending_review`, `approved`, `rejected`. `imported_by` mereferensikan `auth.users.id`. FK kontribusi ke donor dan report memakai `ON DELETE RESTRICT`; FK batch ke report memakai `ON DELETE CASCADE`; FK row ke batch memakai `ON DELETE RESTRICT`.

Route `/admin/impor` membaca seluruh sheet workbook, mempertahankan nomor baris Excel asli termasuk saat ada baris kosong di tengah, menyediakan mapping kontribusi/buku/transaksi per sheet, preview, validasi tanggal/nominal/periode/UUID, dan perhitungan saldo. Tanggal transaksi di luar bulan arsip disimpan sebagai peringatan untuk Admin dan tanggal sumber tetap dipertahankan. Setiap baris direview Admin. Migration `supabase/migrations/202612310002_excel_import_workflow.sql` menyediakan tiga RPC `SECURITY DEFINER`; migration `202612310003_transaction_source_identity.sql` menambah identitas sumber transaksi dan `202612310004_contribution_source_identity.sql` menambah identitas sumber kontribusi. RPC menolak jika `auth.uid()` null atau `public.is_admin()` false, menggunakan `search_path = ''`, schema-qualified object names, `row_security = on`, serta EXECUTE terbatas untuk `authenticated`. Batch menyimpan raw/normalized JSON pada tabel yang tersedia. Commit atomik per batch: exception membatalkan perubahan tujuan pada batch dan menandai batch gagal. Kontribusi dan transaksi diidentifikasi lewat hash file, sheet, dan nomor baris Excel; reimport identitas dan nilai sama dilewati, sementara identitas sama dengan nilai berbeda gagal. Data lama tanpa identitas sumber tidak dihapus dan kecocokan nilainya hanya menjadi peringatan review. Buku yang sudah ada diverifikasi berdasarkan unique `(report_id, book_code)` dan dilewati hanya jika nilainya sama. Identitas donatur untuk mapping memakai UUID, bukan nama.

Query `supabase/queries/20261231_donor_import_metadata.sql` tetap tersedia untuk audit ulang tabel yang diperiksa. RPC transaksi memakai kolom yang diberikan pemilik project: `transaction_date`, `description`, `transaction_code`, `income`, `expense`, `balance`, `source_row`, `donor_id`, `activity_name`, `quantity`, `unit`, `volume`, dan `notes`. Periode laporan menggunakan `period_month`/`period_year`; kolom `period_start`/`period_end` tidak dipakai.

CRUD donatur dan kontribusi tersedia di `/admin/donatur`; kontribusi tersimpan memakai exact decimal string, dan record lama hanya dibaca/ditampilkan, tidak dibuat ulang otomatis. CRUD buku ada di detail laporan. Alamat, telepon, dan riwayat individual hanya ditampilkan pada panel Admin. Ekspor rekap donatur belum selesai. Fitur impor Excel sudah tersedia secara lokal; RPC staging, review, dan commit baru berfungsi setelah migration 002, 003, dan 004 ditinjau lalu diterapkan ke Supabase.

## Konfigurasi aplikasi

1. Buat environment lokal dari `.env.example` dan isi `NEXT_PUBLIC_SUPABASE_URL` serta `NEXT_PUBLIC_SUPABASE_ANON_KEY` dari project Supabase yang disetujui.
2. Tambahkan kedua variabel tersebut melalui pengaturan environment deployment. Anon/publishable key memang dipakai oleh browser dan hanya aman bersama RLS yang benar.
3. Jangan menambahkan `service_role` key atau password ke source code, `.env.example`, maupun variabel `NEXT_PUBLIC_*`. Repository tidak memakai service-role key.
4. Pastikan `.env.local` tetap tidak dilacak oleh Git.

`lib/supabase/browser.ts` membuat browser client; `lib/supabase/server.ts` membuat server client dengan cookie Next.js. `proxy.ts` memperbarui sesi Supabase saat request berjalan. Pemeriksaan `getAdminUser()` dan `requireAdmin()` menggunakan `auth.getUser()` di server lalu memanggil RPC `is_admin`; Server Actions laporan, transaksi, alokasi, MWC, dan CMS memeriksa Admin kembali serta mengandalkan RLS database.

Halaman `/masuk` mengirim kredensial melalui Server Action ke Supabase Auth. Tidak ada registrasi publik. Panel Admin menyediakan logout. Penggunaan simultan di beberapa perangkat mengikuti kebijakan sesi Supabase Auth project; kode ini tidak mematikan sesi perangkat lain.

## Audit dan penerapan migrasi

Sebelum menjalankan migrasi apa pun, gunakan SQL Editor/metadata project remote untuk mencatat tabel, kolom, foreign key, indeks, view, trigger, dan kebijakan yang sudah ada; pastikan juga project dan environment yang dipilih benar. Repository tidak memiliki koneksi remote sehingga audit tersebut belum dapat dilakukan dari sini.

Migrasi sengaja berhenti dengan exception bila salah satu nama tabel target sudah ada. Jangan hapus kondisi tersebut untuk memaksa migrasi berjalan. Bandingkan schema existing dengan rancangan, lalu buat migrasi lanjutan yang hanya menambahkan bagian yang disetujui. Migrasi ini tidak menjalankan `DROP`, `TRUNCATE`, reset, atau koneksi database otomatis. Terapkan hanya setelah schema ditinjau, di project staging terlebih dahulu, dan setelah backup/snapshot yang sesuai.

Migration CMS `202612310001_cms_foundation.sql` bersifat additive dan belum pernah dijalankan oleh aplikasi. Sebelum menerapkannya, periksa apakah `site_news`, `site_programs`, atau `site_settings` sudah ada, cocokkan kolom/policy existing, dan pastikan RPC `public.is_admin()` tersedia. Migration berhenti jika salah satu target table sudah ada. Jalankan hanya pada project/staging yang sudah dipastikan, setelah review dan backup. CMS saat ini menyimpan URL gambar HTTPS; bucket/upload Storage belum termasuk migration ini.

Tabel yang diusulkan:

- `admin_users`: pemetaan `auth.users.id` ke satu atau lebih akun Admin aktif.
- `report_categories`: empat kategori laporan tetap.
- `reports`: draft/published per kategori dan periode bulanan.
- `report_books`: satu buku saldo per laporan, dengan tautan ke buku periode sebelumnya.
- `report_transactions`: pemasukan/pengeluaran; tidak mempunyai kolom nama, email, nomor telepon, alamat, atau data pribadi donatur. Role publik hanya mendapat kolom `public_description`, bukan deskripsi/internal reference.
- `report_allocations`: rincian alokasi dana tambahan; bukan transaksi ledger dan tidak dijumlahkan lagi ke total pemasukan/pengeluaran.
- `report_files`: metadata file dan visibilitas; objek Storage dan kebijakan `storage.objects` belum disiapkan.
- `report_mwc`: ringkasan per MWC pada sebuah laporan, dengan saldo penutup terhitung dan tautan saldo periode MWC sebelumnya.
- `import_batches`: hash file, status, dan hitungan validasi untuk mencegah batch file identik.

Foreign key membatasi penghapusan data yang masih direferensikan. Indeks disiapkan untuk pencarian kategori/status/periode, daftar transaksi, lampiran, serta batch impor. UUID dibuat di database. Kategori yang dimasukkan pada migrasi hanya empat definisi kategori resmi, bukan data transaksi demonstrasi.

Saldo buku dihitung dari `opening_balance + income - expense` oleh view `report_book_balances`. Trigger menolak pembukuan periode berikutnya jika kategori, urutan periode, atau saldo awal tidak cocok dengan saldo akhir buku sebelumnya, dan menolak perubahan transaksi yang membuat saldo periode berikutnya tidak cocok. Periode/kategori laporan tidak dapat diubah setelah buku dibuat; transaksi dan alokasi harus berada di dalam tanggal laporan. Saldo ringkasan tiap MWC juga membawa saldo periode sebelumnya dan menjaga konsistensi saat diperbarui. Perubahan keuangan lintas periode harus dilakukan sebagai satu operasi transaksi database setelah aturan bisnis ditinjau.

## Autentikasi Admin dan RLS

Setelah migration ditinjau dan diterapkan secara manual:

1. Buat atau gunakan akun Admin yang sudah disiapkan di Supabase Auth; nonaktifkan sign-up publik di konfigurasi Auth project.
2. Dari jalur administrasi database yang tepercaya, masukkan `auth.users.id` akun tersebut ke `public.admin_users` dan pastikan `is_active = true`. Jangan memberi role Admin lewat input browser.
3. Uji login, logout, sesi refresh, akun non-admin, serta penggunaan akun yang sama pada perangkat berbeda di environment staging.
4. Verifikasi kebijakan memakai role `anon`, `authenticated` non-admin, dan Admin: publik hanya boleh membaca laporan berstatus `published`; seluruh insert/update/delete memerlukan fungsi `public.is_admin()`; draft harus tidak terlihat untuk anon; `admin_users` dan `import_batches` hanya boleh diakses Admin.
5. Pastikan data transaksi yang boleh tampil publik memang sudah disetujui untuk publikasi. Schema awal sengaja tidak memiliki kolom PII donor, dan role publik hanya menerima `public_description`. Saat mengimpor, isi `external_ref` dengan fingerprint deterministik tiap baris dan `content_hash` dengan hash file; constraint menolak referensi baris atau file identik dalam buku yang sama.

Migration mengaktifkan RLS pada semua sembilan tabel. Policy Admin memakai fungsi `public.is_admin()` yang berjalan `SECURITY DEFINER` dengan `search_path` kosong. Policy baca publik mensyaratkan laporan terkait berstatus `published`, kecuali kategori aktif yang merupakan daftar referensi publik. `admin_users` hanya dapat dibaca Admin melalui aplikasi; tidak ada policy insert/update/delete untuk pengelolaan akun lewat aplikasi, sehingga akun Admin harus diprovisikan melalui jalur database tepercaya.

Role non-admin hanya mendapat kolom transaksi yang disetujui publik; deskripsi internal, fingerprint impor, dan identitas pembuat tidak diberikan lewat `SELECT` tabel. Admin membaca data penuh melalui RPC `admin_report_transactions`, yang memeriksa `is_admin()` server/database-side. Jangan menambahkan PII donor ke tabel ledger ini. `report_files` hanya mencakup metadata; sebelum unggahan diaktifkan, siapkan bucket privat dan kebijakan Storage terpisah, jangan jadikan bucket publik untuk file internal.

## Hal yang belum dilakukan / belum diverifikasi

- Belum ada pemeriksaan schema remote atau penerapan migration CMS.
- Belum ada pengujian live untuk Auth, RLS, trigger, policy, atau saldo terhadap database nyata.
- Belum ada akun Admin yang dibuat atau dimasukkan ke `admin_users`.
- CRUD buku, donatur, dan kontribusi telah dibuat terhadap kolom metadata yang diberikan; belum diuji pada Supabase live.
- Migration impor 002, 003, dan 004 belum dijalankan di Supabase remote; preview tersedia, tetapi RPC staging/review/commit belum dapat menulis sampai migration ditinjau dan diterapkan secara manual.
- Belum ada pengujian live terhadap RPC, policy, atau commit di project Supabase.
- Upload gambar ke Storage belum tersedia; CMS menerima URL HTTPS.
- Migration adalah rancangan awal dan wajib dibandingkan dengan schema organisasi sebelum dipakai; jangan anggap nama tabel yang tidak ada di repository sebagai bukti bahwa tabel tidak ada di Supabase.
