<?php

declare(strict_types=1);

require_once __DIR__ . '/../../config/database.php';

class InterestController
{
    private static function respond(
        int $status,
        bool $success,
        string $message,
        array $data = []
    ): void {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');

        echo json_encode([
            'success' => $success,
            'message' => $message,
            'data' => $data
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    public static function getInterests(): void
    {
        header('Cache-Control: no-store');

        if (session_status() !== PHP_SESSION_ACTIVE) {
            self::respond(500, false, 'Session indisponible.');
        }

        $userId = (int) ($_SESSION['user_id'] ?? 0);

        if ($userId <= 0) {
            self::respond(401, false, 'Vous devez être connecté.');
        }

        try {
            $pdo = Database::getConnection();

            $stmt = $pdo->prepare("
                SELECT id, name
                FROM interests
                WHERE status = 'APPROVED'
                ORDER BY name ASC
            ");

            $stmt->execute();

            $interests = $stmt->fetchAll(PDO::FETCH_ASSOC);

            self::respond(
                200,
                true,
                'Intérêts récupérés avec succès.',
                $interests
            );
        } catch (Throwable $e) {
            error_log('InterestController getInterests : ' . $e->getMessage());

            self::respond(500, false, 'Impossible de récupérer les intérêts.');
        }
    }
}
