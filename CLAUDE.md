# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a mutation testing experiment that measures how well AI-generated tests verify AI-generated code. It compares three testing approaches against the same source code to evaluate test effectiveness.

## Commands

```bash
# Install dependencies
npm install

# Run all tests
npm test

# Run specific test suites
npm run test:vibe     # Vibe-style tests (AI saw implementation)
npm run test:spec     # Specification-first tests (AI saw only signatures)
npm run test:props    # Property-based tests (fast-check)

# Run mutation testing
npm run mutate:vibe   # Mutation test against vibe tests
npm run mutate:spec   # Mutation test against spec tests
npm run mutate:props  # Mutation test against property tests
npm run mutate:all    # Run all three mutation suites
```

## Architecture

### Source Modules (`src/`)
Four utility modules being tested:
- `strings.ts` - String manipulation (slugify, truncate, titleCase, reverse, countOccurrences, pad)
- `arrays.ts` - Array utilities (chunk, unique, flatten, intersection, etc.)
- `validators.ts` - Input validation (email, URL, credit card, phone, password)
- `dates.ts` - Date operations (formatDate, diffInDays, addDays, isLeapYear, etc.)

### Test Suites (`tests/`)
Three parallel test suites, each testing the same source code differently:

- **`tests/vibe/`** - Tests written after seeing implementation (standard vibe coding)
- **`tests/spec/`** - Tests written from function signatures and docstrings only
- **`tests/props/`** - Property-based tests using fast-check that define invariants
  - Note: 11 tests in `dates.test.ts` are intentionally skipped—they find real bugs in the implementation

### Configuration
Each test suite has its own vitest config (`vitest.{vibe,spec,props}.config.ts`) and Stryker config (`stryker.{vibe,spec,props}.conf.json`).

### Reports
Mutation testing reports are generated to `reports/{vibe,spec,props}/mutation.html`.

## Key Findings

Mutation testing results (percentage of mutations caught):

| Suite | Score | Key Insight |
|-------|-------|-------------|
| Vibe | 85.1% | Validators weakest at 77.8% |
| Spec | 91.7% | +6.6% gain from hiding implementation |
| Props | 78.8% | Found 11 real bugs others missed |

## Tech Stack
- TypeScript (ES2022, ESM modules)
- Vitest (test runner)
- Stryker (mutation testing)
- fast-check (property-based testing)
