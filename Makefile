# Makefile for Todo Application

# Get the directory where the Makefile is located
MAKEFILE_DIR := $(dir $(abspath $(lastword $(MAKEFILE_LIST))))

# Default port for the PHP built-in web server
PORT ?= 8000

# Start the application using PHP's built-in web server
start:
	@echo "Starting Todo application on http://localhost:$(PORT)"
	cd $(MAKEFILE_DIR) && php -S localhost:$(PORT) -t public

# Run the tests with the --testdox switch
test:
	@echo "Running tests with --testdox switch"
	cd $(MAKEFILE_DIR) && php -d error_reporting="E_ALL & ~E_DEPRECATED & ~E_USER_DEPRECATED" ./vendor/bin/phpunit --testdox

# Help command to display available make commands
help:
	@echo "Available commands:"
	@echo "  make start    - Start the application using PHP's built-in web server"
	@echo "  make test     - Run the tests with the --testdox switch"
	@echo "  make help     - Display this help message"

.PHONY: start test help
