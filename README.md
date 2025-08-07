# Fun Todo Application

A modern and fun todo application built with PHP, SQLite, and JavaScript. This application allows you to manage your tasks with a beautiful interface and fun interactions.

## Features

- Add, edit, delete, and mark tasks as complete
- Drag and drop to reorder tasks
- Filter tasks by status (all, active, completed)
- Set priority levels for tasks
- Confetti celebration when completing tasks
- Responsive design for mobile and desktop
- Smooth animations and transitions

## Technologies Used

- **Backend**: PHP with Slim Framework
- **Database**: SQLite
- **Frontend**: HTML, CSS, JavaScript
- **Libraries**: Bootstrap, Font Awesome, SortableJS

## Installation

1. Clone the repository:
   ```
   git clone https://github.com/yourusername/todo-app.git
   cd todo-app
   ```

2. Install dependencies using Composer:
   ```
   composer install
   ```

3. Create the SQLite database:
   ```
   touch database/todo.sqlite
   ```

4. Start the PHP development server using one of the following methods:

   Using PHP directly:
   ```
   php -S localhost:8000 -t public
   ```

   Using the Makefile:
   ```
   make start
   ```

   You can also specify a different port:
   ```
   make start PORT=9000
   ```

   Note: The Makefile is designed to work from any directory, not just the project root.

5. Open your browser and navigate to `http://localhost:8000` (or the port you specified)

## Project Structure

```
todo-app/
├── database/
│   ├── schema.sql
│   └── todo.sqlite
├── public/
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   ├── app.js
│   │   └── confetti.js
│   └── index.html
│   └── index.php
├── src/
│   ├── Controllers/
│   │   └── TodoController.php
│   ├── Models/
│   │   └── Todo.php
│   └── Services/
│       └── Database.php
├── tests/
│   └── Models/
│       └── TodoTest.php
├── composer.json
├── Makefile
├── phpunit.xml
└── README.md
```

## API Endpoints

- `GET /api/todos` - Get all todos
- `GET /api/todos/{id}` - Get a specific todo
- `POST /api/todos` - Create a new todo
- `PUT /api/todos/{id}` - Update a todo
- `DELETE /api/todos/{id}` - Delete a todo
- `PATCH /api/todos/{id}/toggle` - Toggle todo completion status
- `POST /api/todos/positions` - Update todo positions
- `GET /api/todos/completed` - Get completed todos
- `GET /api/todos/incomplete` - Get incomplete todos

## Running Tests

To run the unit tests:

Using PHPUnit directly:
```
./vendor/bin/phpunit
```

Using the Makefile (with --testdox for more readable output):
```
make test
```

Note: The `make test` command suppresses PHP deprecation warnings to provide cleaner test output.

## Future Enhancements

- User authentication
- Task categories/tags
- Due dates and reminders
- Dark mode
- Task sharing
- Statistics and productivity insights

## License

This project is licensed under the MIT License - see the LICENSE file for details.
