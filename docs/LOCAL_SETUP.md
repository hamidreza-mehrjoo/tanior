# TANIOR — Local setup with XAMPP MySQL

This guide explains how to run the existing TANIOR project on a local computer with the
MySQL server that comes with XAMPP. The architecture does not change: Next.js shows the
interface, Laravel serves the API, and MySQL stores the data.

## 1. What you need

- XAMPP with MySQL (MariaDB) and phpMyAdmin
- PHP 8.3 or newer with the `pdo_mysql` extension
- Composer 2
- Node.js 20 or newer with npm

This project was checked with XAMPP MySQL 10.4.32 (MariaDB), PHP 8.5 and Node.js 24.

Check the PHP extension:

```bash
php -m | grep -i pdo_mysql
```

XAMPP loads it by default. If the command shows nothing, enable `extension=pdo_mysql` in
`C:\xampp\php\php.ini` and restart the terminal.

## 2. Start MySQL

Start MySQL from the XAMPP Control Panel (button **Start** next to MySQL).

You can also start it from a terminal:

```bash
C:/xampp/mysql/bin/mysqld.exe --defaults-file=C:/xampp/mysql/bin/my.ini --standalone
```

Check the connection:

```bash
C:/xampp/mysql/bin/mysql.exe -u root -h 127.0.0.1 -P 3306 -e "SELECT VERSION();"
```

Default XAMPP values: host `127.0.0.1`, port `3306`, user `root`, empty password.
Change them if your XAMPP uses other values.

## 3. Create the database

Do not assume that the database exists. Create it one time.

### With phpMyAdmin

1. Start **Apache** and **MySQL** in the XAMPP Control Panel.
2. Open <http://localhost/phpmyadmin>.
3. Click **New** in the left column.
4. Database name: `tanior`
5. Collation: `utf8mb4_unicode_ci`
6. Click **Create**.

### With SQL

```sql
CREATE DATABASE tanior
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

Use phpMyAdmin to look at the data. Create application tables only with migrations.

## 4. Configure Laravel

Open `backend/.env` and set:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=tanior
DB_USERNAME=root
DB_PASSWORD=
```

Keep the other values:

```env
APP_URL=http://localhost:8000
FRONTEND_URL=http://localhost:3001,http://127.0.0.1:3001
SANCTUM_STATEFUL_DOMAINS=localhost:3001,127.0.0.1:3001
SESSION_DOMAIN=
SESSION_DRIVER=database
CACHE_STORE=database
QUEUE_CONNECTION=database
ADMIN_USERNAME=admin
ADMIN_PASSWORD=<choose a strong local password>
```

If you start from `backend/.env.example`, do this:

```bash
cd backend
cp .env.example .env
php artisan key:generate
```

Never commit `.env`. It stays in `.gitignore`.

## 5. Install and migrate

```bash
cd backend
composer install
php artisan migrate --seed
```

What this does:

- Creates the tables: `users`, `password_reset_tokens`, `sessions`, `cache`,
  `cache_locks`, `jobs`, `job_batches`, `failed_jobs`, `personal_access_tokens`,
  `website_requests`, `migrations`.
- Seeds the administrator from the `ADMIN_*` values.
- Does not delete existing data. `migrate --seed` is safe to run again.

Check the tables:

```bash
php artisan migrate:status
```

Use `php artisan migrate:fresh --seed` only when you want to delete all data.

The schema uses InnoDB, `utf8mb4` and `utf8mb4_unicode_ci`. The `website_requests.user_id`
column has a foreign key to `users.id` with cascade delete, and indexes on
`website_requests.status` and `(user_id, created_at)`.

## 6. Create or reset the administrator

The seeder reads the credentials from the environment. No password is hardcoded.

```bash
cd backend
php artisan db:seed --class=AdminUserSeeder
```

`ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_FIRST_NAME`, `ADMIN_LAST_NAME`,
`ADMIN_MOBILE` and `ADMIN_EMAIL` come from `backend/.env`.

To reset the password: change `ADMIN_PASSWORD` in `.env`, clear the config cache
(`php artisan config:clear`) and run the seeder again.

## 7. Start Laravel

```bash
cd backend
php artisan serve --host=127.0.0.1 --port=8000
```

Check: <http://127.0.0.1:8000/api/v1/health> returns `{"data":{"status":"ok",...}}`.

Apache is not needed to serve Laravel. It is only useful for phpMyAdmin.

## 8. Configure and start Next.js

`frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
NEXT_PUBLIC_SITE_URL=http://localhost:3001
```

```bash
cd frontend
npm install
npm run dev -- -p 3001
```

Open:

- Website: <http://localhost:3001>
- Customer login: <http://localhost:3001/login>
- Admin login: <http://localhost:3001/admin/login>

The two applications run independently. Next.js never connects to MySQL; it calls the
Laravel API only.

Port 3000 is used by another application on this computer, so TANIOR uses 3001. If you
change the port, update `NEXT_PUBLIC_SITE_URL`, `FRONTEND_URL` and
`SANCTUM_STATEFUL_DOMAINS` too.

Always open the site as `localhost`, not `127.0.0.1`. The session cookie is set for
`localhost`, so a different host name loses the session.

## 9. Check that data is persistent

1. Register a customer at <http://localhost:3001/register>.
2. Open phpMyAdmin, database `tanior`, table `users`. The new row shows
   `first_name`, `last_name`, `username`, `mobile`, `email`, the hashed `password`,
   `role = customer` and `created_at`.
3. Log in. The session row is in `sessions`.
4. Submit a request. The row is in `website_requests` with `user_id`, `business_name`,
   `business_activity`, `website_type`, `description`, `status = pending` and
   `created_at`.
5. Log in at `/admin/login`, open the request, change the status and add an internal
   note. `status`, `admin_notes` and `updated_at` change in MySQL.
6. The customer never sees `admin_notes`; it is hidden from customer resources.

Data survives a page refresh, a logout and login, a restart of Next.js, a restart of
Laravel and a restart of the computer, because it is in MySQL. Sessions are stored in the
`sessions` table, so a Laravel restart does not log the user out.

To confirm from the terminal:

```bash
C:/xampp/mysql/bin/mysql.exe -u root -h 127.0.0.1 tanior --default-character-set=utf8mb4 -e "SELECT id, username, role, created_at FROM users; SELECT id, user_id, business_name, status FROM website_requests;"
```

## 10. Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| `SQLSTATE[HY000] [2002] No connection could be made` | MySQL is not running. Start it in the XAMPP Control Panel. |
| `SQLSTATE[HY000] [1045] Access denied for user 'root'` | Wrong `DB_USERNAME` or `DB_PASSWORD`. XAMPP default is `root` with an empty password. |
| `SQLSTATE[HY000] [1049] Unknown database 'tanior'` | The database does not exist. Create it as in section 3. |
| `could not find driver` (mysql) | `pdo_mysql` is not loaded. Enable it in `php.ini` and restart the terminal. |
| `419 Page Expired` or `CSRF token mismatch` | The browser origin does not match `FRONTEND_URL` or `SANCTUM_STATEFUL_DOMAINS`. Keep both `localhost:3001` and `127.0.0.1:3001` in `FRONTEND_URL`. |
| `ارتباط با سرور برقرار نشد` on register | The API is not reachable, or CORS blocks the page origin. Check that the API answers on port 8000 and that `FRONTEND_URL` lists the origin you open. |
| Login works but `/auth/user` returns 401 | The cookie belongs to another host or port. Keep `SESSION_DOMAIN` empty, so each host stores its own cookie, and open the frontend and API on the same host name. |
| Persian text shows as `?` from a terminal test | The Windows console changed the encoding of the command arguments. Send JSON from a UTF-8 file with `curl --data-binary @file.json`. The application and MySQL store UTF-8 correctly. |
| Admin login returns 403 | The account has `role != admin`. Run the seeder again. |
| `ADMIN_PASSWORD is not set` | Add `ADMIN_PASSWORD` to `backend/.env`. |

## 11. Tests

```bash
cd backend
php artisan test
```

The suite uses SQLite in memory, so it never touches the MySQL data.
