
.PHONY: help up down stop start restart build rebuild ps logs \
        logs-backend logs-frontend config clean

# Default command
.DEFAULT_GOAL := help

# Display available commands
help:
	@echo "AI Weather Forecast - Docker Commands"
	@echo ""
	@echo "Usage: make [command]"
	@echo ""
	@echo "  make up             Start containers"
	@echo "  make down           Stop and remove containers"
	@echo "  make start          Start existing containers"
	@echo "  make stop           Stop containers"
	@echo "  make restart        Restart containers"
	@echo "  make build          Build Docker images"
	@echo "  make rebuild        Rebuild and start containers"
	@echo "  make ps             Check container status"
	@echo "  make logs           View all container logs"
	@echo "  make logs-backend   View backend logs"
	@echo "  make logs-frontend  View frontend logs"
	@echo "  make config         Validate Docker Compose"
	@echo "  make clean          Remove containers and networks"

# Start containers
up:
	docker compose up -d

# Stop and remove containers
down:
	docker compose down

# Start existing containers
start:
	docker compose start

# Stop containers without removing them
stop:
	docker compose stop

# Restart containers
restart:
	docker compose restart

# Build Docker images
build:
	docker compose build

# Rebuild images and start containers
rebuild:
	docker compose up -d --build

# Check container status
ps:
	docker compose ps

# View all logs
logs:
	docker compose logs -f

# View backend logs
logs-backend:
	docker compose logs -f backend

# View frontend logs
logs-frontend:
	docker compose logs -f frontend

# Validate Docker Compose configuration
config:
	docker compose config

# Remove containers and networks
clean:
	docker compose down
