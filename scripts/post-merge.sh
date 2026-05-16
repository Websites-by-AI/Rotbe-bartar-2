#!/bin/bash
set -e
pnpm install --frozen-lockfile
pnpm --filter @workspace/db run build
pnpm --filter @workspace/db run push
