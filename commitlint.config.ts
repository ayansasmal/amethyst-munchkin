/**
 * @fileoverview Commitlint configuration.
 * Enforces conventional commit format on all commits via Husky commit-msg hook.
 *
 * @see https://www.conventionalcommits.org
 * @module commitlint.config
 */

import type { UserConfig } from "@commitlint/types";

/**
 * Commitlint configuration extending conventional commits.
 * Enforced types: feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert
 */
const config: UserConfig = {
  extends: ["@commitlint/config-conventional"],
};

export default config;
