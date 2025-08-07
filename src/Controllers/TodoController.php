<?php

namespace App\Controllers;

use App\Models\Todo;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class TodoController
{
    private $todo;
    
    public function __construct()
    {
        $this->todo = new Todo();
    }
    
    public function getAll(Request $request, Response $response)
    {
        $todos = $this->todo->getAll();
        $response->getBody()->write(json_encode($todos));
        return $response->withHeader('Content-Type', 'application/json');
    }
    
    public function getById(Request $request, Response $response, array $args)
    {
        $id = $args['id'];
        $todo = $this->todo->getById($id);
        
        if (!$todo) {
            $response->getBody()->write(json_encode(['error' => 'Todo not found']));
            return $response->withStatus(404)->withHeader('Content-Type', 'application/json');
        }
        
        $response->getBody()->write(json_encode($todo));
        return $response->withHeader('Content-Type', 'application/json');
    }
    
    public function create(Request $request, Response $response)
    {
        $data = $request->getParsedBody();
        
        // Validate required fields
        if (empty($data['title'])) {
            $response->getBody()->write(json_encode(['error' => 'Title is required']));
            return $response->withStatus(400)->withHeader('Content-Type', 'application/json');
        }
        
        $id = $this->todo->create($data);
        $todo = $this->todo->getById($id);
        
        $response->getBody()->write(json_encode($todo));
        return $response->withStatus(201)->withHeader('Content-Type', 'application/json');
    }
    
    public function update(Request $request, Response $response, array $args)
    {
        $id = $args['id'];
        $data = $request->getParsedBody();
        
        // Check if todo exists
        $todo = $this->todo->getById($id);
        if (!$todo) {
            $response->getBody()->write(json_encode(['error' => 'Todo not found']));
            return $response->withStatus(404)->withHeader('Content-Type', 'application/json');
        }
        
        $this->todo->update($id, $data);
        $updatedTodo = $this->todo->getById($id);
        
        $response->getBody()->write(json_encode($updatedTodo));
        return $response->withHeader('Content-Type', 'application/json');
    }
    
    public function delete(Request $request, Response $response, array $args)
    {
        $id = $args['id'];
        
        // Check if todo exists
        $todo = $this->todo->getById($id);
        if (!$todo) {
            $response->getBody()->write(json_encode(['error' => 'Todo not found']));
            return $response->withStatus(404)->withHeader('Content-Type', 'application/json');
        }
        
        $this->todo->delete($id);
        
        $response->getBody()->write(json_encode(['success' => true]));
        return $response->withHeader('Content-Type', 'application/json');
    }
    
    public function toggleComplete(Request $request, Response $response, array $args)
    {
        $id = $args['id'];
        
        // Check if todo exists
        $todo = $this->todo->getById($id);
        if (!$todo) {
            $response->getBody()->write(json_encode(['error' => 'Todo not found']));
            return $response->withStatus(404)->withHeader('Content-Type', 'application/json');
        }
        
        $this->todo->toggleComplete($id);
        $updatedTodo = $this->todo->getById($id);
        
        $response->getBody()->write(json_encode($updatedTodo));
        return $response->withHeader('Content-Type', 'application/json');
    }
    
    public function updatePositions(Request $request, Response $response)
    {
        $data = $request->getParsedBody();
        
        if (!isset($data['positions']) || !is_array($data['positions'])) {
            $response->getBody()->write(json_encode(['error' => 'Positions data is required']));
            return $response->withStatus(400)->withHeader('Content-Type', 'application/json');
        }
        
        $result = $this->todo->updatePositions($data['positions']);
        
        if ($result) {
            $response->getBody()->write(json_encode(['success' => true]));
            return $response->withHeader('Content-Type', 'application/json');
        } else {
            $response->getBody()->write(json_encode(['error' => 'Failed to update positions']));
            return $response->withStatus(500)->withHeader('Content-Type', 'application/json');
        }
    }
    
    public function getCompleted(Request $request, Response $response)
    {
        $todos = $this->todo->getCompleted();
        $response->getBody()->write(json_encode($todos));
        return $response->withHeader('Content-Type', 'application/json');
    }
    
    public function getIncomplete(Request $request, Response $response)
    {
        $todos = $this->todo->getIncomplete();
        $response->getBody()->write(json_encode($todos));
        return $response->withHeader('Content-Type', 'application/json');
    }
}