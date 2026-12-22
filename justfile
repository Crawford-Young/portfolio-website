dev:
    pnpm dev

# The bundle check fails when framer-motion ships to the browser.
build:
    pnpm build
    node scripts/check-bundle.mjs

test:
    pnpm vitest run --coverage

typecheck:
    pnpm tsc --noEmit

lint:
    pnpm eslint . && pnpm prettier --check .

format:
    pnpm prettier --write .

e2e:
    pnpm playwright test

check: lint typecheck test build e2e
