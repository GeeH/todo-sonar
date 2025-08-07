<?php

namespace App\Models;

use App\Services\Database;

class Todo
{
    private $db;
    private $table = 'todos';
    
    public function __construct()
    {
        $this->db = Database::getInstance();
    }
    
    public function getAll()
    {
        return $this->db->fetchAll("SELECT * FROM {$this->table} ORDER BY position ASC, created_at DESC");
    }
    
    public function getById($id)
    {
        return $this->db->fetch("SELECT * FROM {$this->table} WHERE id = ?", [$id]);
    }
    
    public function create($data)
    {
        // Set position to the end of the list if not specified
        if (!isset($data['position'])) {
            $maxPosition = $this->db->fetch("SELECT MAX(position) as max_pos FROM {$this->table}");
            $data['position'] = $maxPosition['max_pos'] ? $maxPosition['max_pos'] + 1 : 1;
        }
        
        return $this->db->insert($this->table, $data);
    }
    
    public function update($id, $data)
    {
        return $this->db->update($this->table, $data, "id = ?", [$id]);
    }
    
    public function delete($id)
    {
        return $this->db->delete($this->table, "id = ?", [$id]);
    }
    
    public function toggleComplete($id)
    {
        $todo = $this->getById($id);
        if (!$todo) {
            return false;
        }
        
        $newStatus = $todo['completed'] ? 0 : 1;
        return $this->update($id, ['completed' => $newStatus]);
    }
    
    public function updatePositions($positions)
    {
        $success = true;
        
        foreach ($positions as $id => $position) {
            $result = $this->update($id, ['position' => $position]);
            if (!$result) {
                $success = false;
            }
        }
        
        return $success;
    }
    
    public function getCompleted()
    {
        return $this->db->fetchAll("SELECT * FROM {$this->table} WHERE completed = 1 ORDER BY position ASC, created_at DESC");
    }
    
    public function getIncomplete()
    {
        return $this->db->fetchAll("SELECT * FROM {$this->table} WHERE completed = 0 ORDER BY position ASC, created_at DESC");
    }
    
    public function getByPriority($priority)
    {
        return $this->db->fetchAll("SELECT * FROM {$this->table} WHERE priority = ? ORDER BY position ASC, created_at DESC", [$priority]);
    }
}