<?php

class Database
{
    private static ?PDO $connection = null;

    public static function getConnection(): PDO
    {
        if (self::$connection === null) {
            $appEnv = $_ENV['APP_ENV'] ?? getenv('APP_ENV') ?: 'development';

            $host = $_ENV['DB_HOST'] ?? getenv('DB_HOST') ?: '';
            $port = $_ENV['DB_PORT'] ?? getenv('DB_PORT') ?: '';
            $dbname = $_ENV['DB_NAME'] ?? getenv('DB_NAME') ?: '';
            $username = $_ENV['DB_USER'] ?? getenv('DB_USER') ?: '';
            $password = $_ENV['DB_PASSWORD'] ?? getenv('DB_PASSWORD') ?: '';

            if ($appEnv === 'production') {
                if ($host === '' || $port === '' || $dbname === '' || $username === '') {
                    throw new RuntimeException('Configuration base de données incomplète en production.');
                }
            } else {
                if ($host === '') { $host = '127.0.0.1'; }
                if ($port === '') { $port = '3306'; }
                if ($dbname === '') { $dbname = 'amoria_db'; }
                if ($username === '') { $username = 'root'; }
            }

            $dsn = "mysql:host=$host;port=$port;dbname=$dbname;charset=utf8mb4";

            try {
                self::$connection = new PDO($dsn, $username, $password, [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::ATTR_EMULATE_PREPARES => false
                ]);
            } catch (PDOException $e) {
                error_log('Erreur de connexion a la base de donnees : ' . $e->getMessage());
                throw new RuntimeException('Impossible de se connecter a la base de donnees.');
            }
        }
        return self::$connection;
    }
}
