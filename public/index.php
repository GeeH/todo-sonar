<?php

use App\Controllers\TodoController;
use DI\Container;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\Factory\AppFactory;

require __DIR__ . '/../vendor/autoload.php';

// Create Container
$container = new Container();

// Set up the app
AppFactory::setContainer($container);
$app = AppFactory::create();

// Add error middleware
$app->addErrorMiddleware(true, true, true);

// Add body parsing middleware
$app->addBodyParsingMiddleware();

// Add CORS middleware
$app->add(function (Request $request, $handler) {
    $response = $handler->handle($request);
    return $response
        ->withHeader('Access-Control-Allow-Origin', '*')
        ->withHeader('Access-Control-Allow-Headers', 'X-Requested-With, Content-Type, Accept, Origin, Authorization')
        ->withHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
});

// Handle OPTIONS requests
$app->options('/{routes:.+}', function (Request $request, Response $response) {
    return $response;
});

// Define API routes
$app->group('/api', function ($group) {
    // Get all todos
    $group->get('/todos', [TodoController::class, 'getAll']);

    // Get completed todos
    $group->get('/todos/completed', [TodoController::class, 'getCompleted']);

    // Get incomplete todos
    $group->get('/todos/incomplete', [TodoController::class, 'getIncomplete']);

    // Get a specific todo
    $group->get('/todos/{id}', [TodoController::class, 'getById']);

    // Create a new todo
    $group->post('/todos', [TodoController::class, 'create']);

    // Update a todo
    $group->put('/todos/{id}', [TodoController::class, 'update']);

    // Delete a todo
    $group->delete('/todos/{id}', [TodoController::class, 'delete']);

    // Toggle todo completion status
    $group->patch('/todos/{id}/toggle', [TodoController::class, 'toggleComplete']);

    // Update todo positions (for reordering)
    $group->post('/todos/positions', [TodoController::class, 'updatePositions']);
});

// Serve the frontend
$app->get('/', function (Request $request, Response $response) {
    $response->getBody()->write(file_get_contents(__DIR__ . '/index.html'));
    return $response->withHeader('Content-Type', 'text/html');
});

// Run the app
$app->run();
