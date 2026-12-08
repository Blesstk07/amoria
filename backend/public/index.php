<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

ini_set('display_errors', '0');
ini_set('log_errors', '1');
error_reporting(E_ALL);

try {
    // Charger l'autoloader Composer
    require_once __DIR__ . '/../vendor/autoload.php';

    // Charger les variables d'environnement
    $dotenv = Dotenv\Dotenv::createImmutable(dirname(__DIR__));
    $dotenv->load();
    // CORS
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $allowed = array_filter(array_map('trim', explode(',', $_ENV['APP_CORS_ORIGINS'] ?? getenv('APP_CORS_ORIGINS') ?: '')));
    if ($origin !== '' && in_array($origin, $allowed, true)) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Access-Control-Allow-Credentials: true');
        header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, X-CSRF-Token');
        header('Vary: Origin');
    }
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }

    // Initialiser la session
    require_once __DIR__ . '/../config/session.php';

    // Charger le routeur
    require_once __DIR__ . '/../src/Routes/Router.php';

    // Initialiser le routeur
    $router = new Router();

    // Charger les routes
    $apiRoutes = require __DIR__ . '/../src/Routes/api.php';
    $authRoutes = require __DIR__ . '/../src/Routes/auth.php';

    // Enregistrer les routes
    $apiRoutes($router);
    $authRoutes($router);

    // Route d'accueil
    $router->get('/', function (): void {
        http_response_code(200);

        echo json_encode([
            'success' => true,
            'application' => 'Amoria API',
            'message' => 'Bienvenue sur notre API Amoria.',
            'data' => [
                'version' => '1.0.0',
                'status' => 'active'
            ]
        ], JSON_UNESCAPED_UNICODE);
    });

    // Distribuer la requête (chemin seul, sans query string)
    $path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';

    $router->dispatch(
        $_SERVER['REQUEST_METHOD'] ?? 'GET',
        $path
    );
} catch (Throwable $exception) {
    error_log($exception->getMessage() . ' in ' . $exception->getFile() . ':' . $exception->getLine());

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Erreur interne du serveur.'
    ], JSON_UNESCAPED_UNICODE);
}