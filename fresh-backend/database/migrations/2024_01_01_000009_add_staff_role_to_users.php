<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::getDriverName() === 'mysql') {
            DB::statement("ALTER TABLE users MODIFY role ENUM('customer', 'admin', 'staff') NOT NULL DEFAULT 'customer'");

            return;
        }

        // For SQLite, we need to recreate the table to modify CHECK constraint
        DB::statement("
            CREATE TABLE users_backup AS SELECT * FROM users
        ");

        DB::statement("DROP TABLE users");

        DB::statement("
            CREATE TABLE users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL,
                email_verified_at DATETIME,
                password VARCHAR(255) NOT NULL,
                remember_token VARCHAR(100),
                created_at DATETIME,
                updated_at DATETIME,
                phone VARCHAR(20),
                role VARCHAR(20) DEFAULT 'customer' CHECK(role IN ('customer', 'admin', 'staff'))
            )
        ");

        DB::statement("
            INSERT INTO users SELECT * FROM users_backup
        ");

        DB::statement("DROP TABLE users_backup");
        
        DB::statement("CREATE UNIQUE INDEX users_email_unique ON users(email)");
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'mysql') {
            DB::statement("ALTER TABLE users MODIFY role ENUM('customer', 'admin') NOT NULL DEFAULT 'customer'");

            return;
        }

        // Reverse migration
        DB::statement("CREATE TABLE users_backup AS SELECT * FROM users");
        DB::statement("DROP TABLE users");
        DB::statement("
            CREATE TABLE users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL,
                email_verified_at DATETIME,
                password VARCHAR(255) NOT NULL,
                remember_token VARCHAR(100),
                created_at DATETIME,
                updated_at DATETIME,
                phone VARCHAR(20),
                role VARCHAR(20) DEFAULT 'customer' CHECK(role IN ('customer', 'admin'))
            )
        ");
        DB::statement("INSERT INTO users SELECT * FROM users_backup WHERE role != 'staff'");
        DB::statement("DROP TABLE users_backup");
        DB::statement("CREATE UNIQUE INDEX users_email_unique ON users(email)");
    }
};
