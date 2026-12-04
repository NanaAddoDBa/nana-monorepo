APP_DIR := $(dir $(abspath $(lastword $(MAKEFILE_LIST))))

.PHONY: install ci build dev

install:
	cd "$(APP_DIR)" && npm ci --no-audit --no-fund

ci:
	cd "$(APP_DIR)" && npm run ci

build:
	cd "$(APP_DIR)" && npm run build

dev:
	cd "$(APP_DIR)" && npm run dev
