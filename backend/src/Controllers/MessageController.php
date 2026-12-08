<?php

declare(strict_types=1);

require_once __DIR__ . '/../../config/database.php';

class MessageController
{
    private static function respond(
        int $status,
        bool $success,
        string $message,
        array $data = []
    ): void {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');

        echo json_encode([
            'success' => $success,
            'message' => $message,
            'data' => $data
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    private static function getContext(PDO $pdo): array
    {
        if (session_status() !== PHP_SESSION_ACTIVE) {
            self::respond(500, false, 'Session indisponible.');
        }

        $userId = (int) ($_SESSION['user_id'] ?? 0);

        if ($userId <= 0) {
            self::respond(401, false, 'Vous devez être connecté.');
        }

        $stmt = $pdo->prepare("
            SELECT p.id AS profile_id
            FROM profiles p
            INNER JOIN users u ON u.id = p.user_id
            WHERE p.user_id = :user_id
              AND u.account_status = 'ACTIVE'
              AND u.deletion_status = 'NONE'
            LIMIT 1
        ");

        $stmt->execute(['user_id' => $userId]);
        $context = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$context) {
            self::respond(404, false, 'Profil introuvable.');
        }

        $context['profile_id'] = (int) $context['profile_id'];
        return $context;
    }

    private static function getConversation(PDO $pdo, int $conversationId, int $profileId): array
    {
        $stmt = $pdo->prepare("
            SELECT
                c.id AS conversation_id,
                c.match_id,
                c.created_at,
                c.last_message_at,
                m.profile_a_id,
                m.profile_b_id,
                m.status AS match_status
            FROM conversations c
            INNER JOIN matches m ON m.id = c.match_id
            WHERE c.id = :conversation_id
            LIMIT 1
        ");

        $stmt->execute(['conversation_id' => $conversationId]);
        $conversation = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$conversation) {
            self::respond(404, false, 'Conversation introuvable.');
        }

        $conversation['conversation_id'] = (int) $conversation['conversation_id'];
        $conversation['match_id'] = (int) $conversation['match_id'];
        $conversation['profile_a_id'] = (int) $conversation['profile_a_id'];
        $conversation['profile_b_id'] = (int) $conversation['profile_b_id'];

        if (
            $conversation['profile_a_id'] !== $profileId &&
            $conversation['profile_b_id'] !== $profileId
        ) {
            self::respond(403, false, 'Accès à cette conversation non autorisé.');
        }

        return $conversation;
    }

    private static function isBlocked(PDO $pdo, int $actorId, int $targetId): bool
    {
        $stmt = $pdo->prepare("
            SELECT id
            FROM blocks
            WHERE status = 'ACTIVE'
              AND (
                  (blocker_id = :a AND blocked_id = :b)
                  OR
                  (blocker_id = :b2 AND blocked_id = :a2)
              )
            LIMIT 1
        ");

        $stmt->execute([
            'a' => $actorId,
            'b' => $targetId,
            'b2' => $targetId,
            'a2' => $actorId
        ]);

        return (bool) $stmt->fetchColumn();
    }

    public static function getConversations(): void
    {
        try {
            $pdo = Database::getConnection();
            $context = self::getContext($pdo);
            $profileId = $context['profile_id'];

            $stmt = $pdo->prepare("
                SELECT
                    c.id AS conversation_id,
                    c.match_id,
                    c.created_at,
                    c.last_message_at,
                    CASE
                        WHEN m.profile_a_id = :pid THEN m.profile_b_id
                        ELSE m.profile_a_id
                    END AS other_profile_id,
                    p.pseudonym,
                    p.gender,
                    p.city,
                    p.country
                FROM conversations c
                INNER JOIN matches m ON m.id = c.match_id
                INNER JOIN profiles p ON p.id = CASE
                    WHEN m.profile_a_id = :pid2 THEN m.profile_b_id
                    ELSE m.profile_a_id
                END
                WHERE (m.profile_a_id = :pid3 OR m.profile_b_id = :pid4)
                  AND m.status = 'ACTIVE'
                ORDER BY COALESCE(c.last_message_at, c.created_at) DESC
            ");

            $stmt->execute([
                'pid' => $profileId,
                'pid2' => $profileId,
                'pid3' => $profileId,
                'pid4' => $profileId
            ]);

            $conversations = $stmt->fetchAll(PDO::FETCH_ASSOC);

            foreach ($conversations as &$conv) {
                $conv['conversation_id'] = (int) $conv['conversation_id'];
                $conv['match_id'] = (int) $conv['match_id'];
                $conv['other_profile_id'] = (int) $conv['other_profile_id'];

                // Dernier message
                $lastStmt = $pdo->prepare("
                    SELECT content, sent_at
                    FROM messages
                    WHERE conversation_id = :cid
                      AND deleted_at IS NULL
                    ORDER BY sent_at DESC
                    LIMIT 1
                ");
                $lastStmt->execute(['cid' => $conv['conversation_id']]);
                $last = $lastStmt->fetch(PDO::FETCH_ASSOC);

                $conv['last_message'] = $last ? $last['content'] : null;
                $conv['last_message_at'] = $last ? $last['sent_at'] : $conv['last_message_at'];

                // Non lus
                $unreadStmt = $pdo->prepare("
                    SELECT COUNT(*)
                    FROM messages
                    WHERE conversation_id = :cid
                      AND sender_id <> :pid
                      AND read_at IS NULL
                      AND deleted_at IS NULL
                ");
                $unreadStmt->execute([
                    'cid' => $conv['conversation_id'],
                    'pid' => $profileId
                ]);
                $conv['unread_count'] = (int) $unreadStmt->fetchColumn();
            }
            unset($conv);

            self::respond(200, true, 'Conversations récupérées.', [
                'conversations' => $conversations,
                'total' => count($conversations)
            ]);

        } catch (Throwable $e) {
            error_log('MessageController getConversations : ' . $e->getMessage());
            self::respond(500, false, 'Impossible de récupérer les conversations.');
        }
    }

    public static function getMessages(): void
    {
        $conversationId = (int) ($_GET['id'] ?? 0);

        if ($conversationId <= 0) {
            self::respond(422, false, 'Identifiant de conversation invalide.');
        }

        try {
            $pdo = Database::getConnection();
            $context = self::getContext($pdo);
            $profileId = $context['profile_id'];

            $conversation = self::getConversation($pdo, $conversationId, $profileId);

            $stmt = $pdo->prepare("
                SELECT
                    id,
                    sender_id,
                    message_type,
                    content,
                    sent_at,
                    read_at
                FROM messages
                WHERE conversation_id = :cid
                  AND deleted_at IS NULL
                ORDER BY sent_at ASC
                LIMIT 100
            ");

            $stmt->execute(['cid' => $conversationId]);
            $messages = $stmt->fetchAll(PDO::FETCH_ASSOC);

            foreach ($messages as &$msg) {
                $msg['id'] = (int) $msg['id'];
                $msg['sender_id'] = (int) $msg['sender_id'];
                $msg['is_mine'] = $msg['sender_id'] === $profileId;
            }
            unset($msg);

            self::respond(200, true, 'Messages récupérés.', [
                'conversation' => $conversation,
                'messages' => $messages,
                'total' => count($messages)
            ]);

        } catch (Throwable $e) {
            error_log('MessageController getMessages : ' . $e->getMessage());
            self::respond(500, false, 'Impossible de récupérer les messages.');
        }
    }

    public static function sendMessage(): void
    {
        $conversationId = (int) ($_GET['id'] ?? 0);

        if ($conversationId <= 0) {
            self::respond(422, false, 'Identifiant de conversation invalide.');
        }

        try {
            $pdo = Database::getConnection();
            $context = self::getContext($pdo);
            $profileId = $context['profile_id'];

            $conversation = self::getConversation($pdo, $conversationId, $profileId);

            if ($conversation['match_status'] !== 'ACTIVE') {
                self::respond(403, false, 'Ce match n\'est plus actif.');
            }

            $otherId = $conversation['profile_a_id'] === $profileId
                ? $conversation['profile_b_id']
                : $conversation['profile_a_id'];

            if (self::isBlocked($pdo, $profileId, $otherId)) {
                self::respond(403, false, 'Cette communication n\'est pas autorisée.');
            }

            $input = json_decode((string) file_get_contents('php://input'), true);

            if (!is_array($input)) {
                self::respond(400, false, 'Données JSON invalides.');
            }

            $content = trim((string) ($input['content'] ?? ''));

            if ($content === '') {
                self::respond(422, false, 'Le message ne peut pas être vide.');
            }

            if (mb_strlen($content) > 1000) {
                self::respond(422, false, 'Le message ne doit pas dépasser 1000 caractères.');
            }

            $pdo->beginTransaction();

            $insert = $pdo->prepare("
                INSERT INTO messages (
                    conversation_id,
                    sender_id,
                    message_type,
                    content
                ) VALUES (
                    :conversation_id,
                    :sender_id,
                    'TEXT',
                    :content
                )
            ");

            $insert->execute([
                'conversation_id' => $conversationId,
                'sender_id' => $profileId,
                'content' => $content
            ]);

            $messageId = (int) $pdo->lastInsertId();

            $update = $pdo->prepare("
                UPDATE conversations
                SET last_message_at = CURRENT_TIMESTAMP
                WHERE id = :id
            ");

            $update->execute(['id' => $conversationId]);

            $pdo->commit();

            self::respond(201, true, 'Message envoyé.', [
                'id' => $messageId,
                'conversation_id' => $conversationId,
                'sender_id' => $profileId,
                'content' => $content,
                'is_mine' => true
            ]);

        } catch (Throwable $e) {
            if (isset($pdo) && $pdo->inTransaction()) {
                $pdo->rollBack();
            }

            error_log('MessageController sendMessage : ' . $e->getMessage());
            self::respond(500, false, 'Impossible d\'envoyer le message.');
        }
    }

    public static function markRead(): void
    {
        $conversationId = (int) ($_GET['id'] ?? 0);

        if ($conversationId <= 0) {
            self::respond(422, false, 'Identifiant de conversation invalide.');
        }

        try {
            $pdo = Database::getConnection();
            $context = self::getContext($pdo);
            $profileId = $context['profile_id'];

            self::getConversation($pdo, $conversationId, $profileId);

            $stmt = $pdo->prepare("
                UPDATE messages
                SET read_at = CURRENT_TIMESTAMP
                WHERE conversation_id = :cid
                  AND sender_id <> :pid
                  AND read_at IS NULL
                  AND deleted_at IS NULL
            ");

            $stmt->execute([
                'cid' => $conversationId,
                'pid' => $profileId
            ]);

            self::respond(200, true, 'Messages marqués comme lus.', [
                'updated' => $stmt->rowCount()
            ]);

        } catch (Throwable $e) {
            error_log('MessageController markRead : ' . $e->getMessage());
            self::respond(500, false, 'Impossible de marquer les messages comme lus.');
        }
    }
}
