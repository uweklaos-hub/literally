#!/bin/sh
set -e
cd "$(dirname "$0")/.."
rm -rf dist-test
npx esbuild test/*.test.ts --bundle --platform=node --format=esm --outdir=dist-test --alias:@devvit/web/server=./test/mocks/server.ts --log-level=warning
node --test dist-test/*.js
