BUN ?= bun
BUN_VERSION := 1.5.0
WORKSPACE_TMP_BASE ?= $(if $(filter-out 0 false,$(CI)),$(or $(RUNNER_TEMP),$(TMPDIR),/tmp),$(if $(wildcard /workspace/tmp),/workspace/tmp,$(or $(TMPDIR),/tmp)))
PROJECT_TMP := $(WORKSPACE_TMP_BASE)/pi-durable-tui
CHECK_STAGE := $(PROJECT_TMP)/checks/source
TEST_STAGE := $(PROJECT_TMP)/tests/source

.PHONY: install lint format typecheck test check binary clean check-bun

check-bun:
	@test "$$($(BUN) --version)" = "$(BUN_VERSION)" || { echo "Bun $(BUN_VERSION) is required" >&2; exit 1; }

install: check-bun
	BUN_INSTALL_CACHE_DIR=$(PROJECT_TMP)/cache/bun TMPDIR=$(PROJECT_TMP)/install $(BUN) install --frozen-lockfile --ignore-scripts

lint: check-bun
	$(BUN) run lint

format: check-bun
	$(BUN) run format

typecheck: check-bun
	BUN_BIN=$(BUN) ./scripts/prepare-durable-tui-stage.sh $(CHECK_STAGE)
	cd $(CHECK_STAGE) && $(BUN) run typecheck

test: check-bun
	BUN_BIN=$(BUN) ./scripts/prepare-durable-tui-stage.sh $(TEST_STAGE)
	cd $(TEST_STAGE) && $(BUN) run test

check: check-bun
	BUN_BIN=$(BUN) ./scripts/prepare-durable-tui-stage.sh $(CHECK_STAGE)
	cd $(CHECK_STAGE) && $(BUN) run check

binary: check-bun
	BUN_BIN=$(BUN) ./scripts/build-durable-tui-release.sh

clean:
	rm -rf $(PROJECT_TMP)/build $(PROJECT_TMP)/checks $(PROJECT_TMP)/tests $(PROJECT_TMP)/release $(PROJECT_TMP)/install $(PROJECT_TMP)/stage
