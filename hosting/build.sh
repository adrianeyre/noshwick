#!/usr/bin/env bash
# Vercel runs this to build the site. The finished site is larger than Vercel lets anybody upload, so CI uploads only this
# folder, and Vercel fetches the commit that CI names from the public repository and builds it there (ADR-0021).
set -euo pipefail

REPOSITORY=https://github.com/adrianeyre/noshwick.git
here=$PWD
commit=$(cat release/commit)
[[ $commit =~ ^[0-9a-f]{40}$ ]] || { echo "release/commit does not hold a commit"; exit 1; }

git init --quiet site
cd site
git fetch --quiet --depth=1 "$REPOSITORY" "$commit"
git checkout --quiet --detach FETCH_HEAD
# These have the version and the notes of the release that this commit becomes.
cp "$here/release/package.json" apps/web/package.json
cp "$here/release/CHANGELOG.md" CHANGELOG.md

# Vercel offers only the newest Node of each major version that it knows, and not always the one that the tests used.
node="node-v$(cat .nvmrc)-linux-x64"
from="https://nodejs.org/dist/v$(cat .nvmrc)"
curl --fail --silent --show-error --location --retry 3 --output "$here/$node.tar.xz" "$from/$node.tar.xz"
curl --fail --silent --show-error --location --retry 3 "$from/SHASUMS256.txt" | grep " $node.tar.xz\$" | (cd "$here" && sha256sum --check --quiet)
tar --extract --xz --file "$here/$node.tar.xz" --directory "$here"
export PATH="$here/$node/bin:$PATH"
npm install --global --silent "$(node --print 'require("./package.json").packageManager.split("+")[0]')"

pnpm install --frozen-lockfile
GITHUB_SHA=$commit pnpm --filter @noshwick/web build
