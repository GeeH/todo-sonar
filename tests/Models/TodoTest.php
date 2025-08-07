<?php

namespace Tests\Models;

use App\Models\Todo;
use PHPUnit\Framework\TestCase;

class TodoTest extends TestCase
{
    private $todo;
    private $testTodoId;

    protected function setUp(): void
    {
        $this->todo = new Todo();

        // Create a test todo item
        $this->testTodoId = $this->todo->create([
            'title' => 'Test Todo',
            'description' => 'This is a test todo item',
            'priority' => 2,
            'completed' => 0
        ]);
    }

    protected function tearDown(): void
    {
        // Clean up - delete the test todo item
        if ($this->testTodoId) {
            $this->todo->delete($this->testTodoId);
        }
    }

    public function testCreate()
    {
        // Create a new todo item
        $todoId = $this->todo->create([
            'title' => 'New Test Todo',
            'description' => 'This is a new test todo item',
            'priority' => 1,
            'completed' => 0
        ]);

        // Assert that the todo was created successfully
        $this->assertIsNumeric($todoId);
        $this->assertGreaterThan(0, $todoId);

        // Clean up - delete the created todo
        $this->todo->delete($todoId);
    }

    public function testGetById()
    {
        // Get the test todo item
        $todo = $this->todo->getById($this->testTodoId);

        // Assert that the todo was retrieved successfully
        $this->assertIsArray($todo);
        $this->assertEquals('Test Todo', $todo['title']);
        $this->assertEquals('This is a test todo item', $todo['description']);
        $this->assertEquals(2, $todo['priority']);
        $this->assertEquals(0, $todo['completed']);
    }

    public function testUpdate()
    {
        // Update the test todo item
        $result = $this->todo->update($this->testTodoId, [
            'title' => 'Updated Test Todo',
            'description' => 'This is an updated test todo item',
            'priority' => 3
        ]);

        // Assert that the update was successful
        $this->assertTrue($result);

        // Get the updated todo item
        $todo = $this->todo->getById($this->testTodoId);

        // Assert that the todo was updated correctly
        $this->assertEquals('Updated Test Todo', $todo['title']);
        $this->assertEquals('This is an updated test todo item', $todo['description']);
        $this->assertEquals(3, $todo['priority']);
    }

    public function testToggleComplete()
    {
        // Toggle the completion status of the test todo item
        $result = $this->todo->toggleComplete($this->testTodoId);

        // Assert that the toggle was successful
        $this->assertTrue($result);

        // Get the updated todo item
        $todo = $this->todo->getById($this->testTodoId);

        // Assert that the completion status was toggled
        $this->assertEquals(1, $todo['completed']);

        // Toggle it back
        $result = $this->todo->toggleComplete($this->testTodoId);

        // Assert that the toggle was successful
        $this->assertTrue($result);

        // Get the updated todo item
        $todo = $this->todo->getById($this->testTodoId);

        // Assert that the completion status was toggled back
        $this->assertEquals(0, $todo['completed']);
    }

    public function testDelete()
    {
        // Create a todo item to delete
        $todoId = $this->todo->create([
            'title' => 'Todo to Delete',
            'description' => 'This todo will be deleted',
            'priority' => 1,
            'completed' => 0
        ]);

        // Delete the todo item
        $result = $this->todo->delete($todoId);

        // Assert that the delete was successful
        $this->assertTrue($result);

        // Try to get the deleted todo item
        $todo = $this->todo->getById($todoId);

        // Assert that the todo item no longer exists
        $this->assertFalse($todo);
    }

    public function testGetAll()
    {
        // Get all todo items
        $todos = $this->todo->getAll();

        // Assert that the result is an array
        $this->assertIsArray($todos);

        // Assert that the test todo item is in the list
        $found = false;
        foreach ($todos as $todo) {
            if ($todo['id'] == $this->testTodoId) {
                $found = true;
                break;
            }
        }
        $this->assertTrue($found);
    }

    public function testGetCompleted()
    {
        // Mark the test todo item as completed
        $this->todo->update($this->testTodoId, ['completed' => 1]);

        // Get completed todo items
        $todos = $this->todo->getCompleted();

        // Assert that the result is an array
        $this->assertIsArray($todos);

        // Assert that the test todo item is in the list
        $found = false;
        foreach ($todos as $todo) {
            if ($todo['id'] == $this->testTodoId) {
                $found = true;
                break;
            }
        }
        $this->assertTrue($found);

        // Mark the test todo item as incomplete again
        $this->todo->update($this->testTodoId, ['completed' => 0]);
    }

    public function testGetIncomplete()
    {
        // Ensure the test todo item is marked as incomplete
        $this->todo->update($this->testTodoId, ['completed' => 0]);

        // Get incomplete todo items
        $todos = $this->todo->getIncomplete();

        // Assert that the result is an array
        $this->assertIsArray($todos);

        // Assert that the test todo item is in the list
        $found = false;
        foreach ($todos as $todo) {
            if ($todo['id'] == $this->testTodoId) {
                $found = true;
                break;
            }
        }
        $this->assertTrue($found);
    }

    public function testUpdatePositions()
    {
        // Create another test todo item
        $anotherTodoId = $this->todo->create([
            'title' => 'Another Test Todo',
            'description' => 'This is another test todo item',
            'priority' => 2,
            'completed' => 0
        ]);

        // Update positions
        $positions = [
            $this->testTodoId => 2,
            $anotherTodoId => 1
        ];

        $result = $this->todo->updatePositions($positions);

        // Assert that the update was successful
        $this->assertTrue($result);

        // Get the updated todo items
        $todo1 = $this->todo->getById($this->testTodoId);
        $todo2 = $this->todo->getById($anotherTodoId);

        // Assert that the positions were updated correctly
        $this->assertEquals(2, $todo1['position']);
        $this->assertEquals(1, $todo2['position']);

        // Clean up - delete the second test todo item
        $this->todo->delete($anotherTodoId);
    }
}
