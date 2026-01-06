# The T in Vibe Coding Stands for Testing

An experiment to measure how well AI-generated tests actually verify AI-generated code.

## The Question

When you let an LLM write both code and tests, how much verification are you actually getting?

This repo answers that question with data, using mutation testing to measure test effectiveness.

## What's Inside

### Source Code (`src/`)

Four utility modules, written in typical "vibe coding" style:

- `strings.ts` - slugify, truncate, titleCase, etc.
- `arrays.ts` - chunk, unique, flatten, intersection, etc.
- `validators.ts` - email, URL, credit card, phone, password
- `dates.ts` - formatDate, diffInDays, addDays, isLeapYear, etc.

### Three Test Suites

Each suite tests the same code, but was generated under different conditions:

#### 1. Vibe Tests (`tests/vibe/`)
The AI saw the implementation before writing tests. This mirrors the standard vibe coding workflow: "write this code, now write tests for it."

#### 2. Spec Tests (`tests/spec/`)
The AI only saw function signatures and docstrings. No implementation code. Tests are derived from the contract, not the behavior.

#### 3. Property Tests (`tests/props/`)
Property-based tests using [fast-check](https://github.com/dubzzz/fast-check). Instead of specific input/output pairs, these define invariants that must hold for any input.

**Note**: 11 tests in the dates module are intentionally skipped because they find real bugs in the AI-generated implementation. See "Real Bugs Found" below.

## Running the Experiment

```bash
# Install dependencies
npm install

# Run all tests (sanity check)
npm test

# Run mutation testing for each suite
npm run mutate:vibe    # Vibe-style tests
npm run mutate:spec    # Specification-first tests
npm run mutate:props   # Property-based tests

# Or run all three
npm run mutate:all
```

## Reading the Results

After mutation testing completes, you'll find HTML reports in:

- `reports/vibe/mutation.html`
- `reports/spec/mutation.html`
- `reports/props/mutation.html`

Open these in a browser to see:

- **Mutation Score**: Percentage of mutations caught by tests
- **Surviving Mutants**: Specific code changes that went undetected
- **Killed Mutants**: Changes the tests successfully caught

## What to Look For

### High Survival = Weak Tests

If a mutant survives, it means the tests don't verify that behavior. Common patterns:

- **Boundary mutations**: `<` changed to `<=` survives because no test hits the exact boundary
- **Off-by-one**: Loop bounds changed, tests don't notice
- **Logic inversions**: `&&` to `||` survives because tests only cover one branch

### Comparing Suites

The interesting finding is how scores differ between test styles:

| Suite | Score | Notes |
|-------|-------|-------|
| Vibe | 85.1% | Baseline - AI saw implementation |
| Spec | 91.7% | +6.6% improvement from hiding implementation |
| Props | 78.8% | Lower score, but found 11 real bugs |

- **Vibe tests** score lower than spec because they encode implementation behavior, not requirements
- **Spec tests** catch more mutations because the AI doesn't know how the code works
- **Property tests** have a lower mutation score but found real bugs that neither example-based approach detected

## The Thesis

Tests written by the same system that wrote the code are circular. They confirm the code does what it does, not what it should do.

Mutation testing makes this visible. The surviving mutants are the bugs your AI-generated tests won't catch.

## Real Bugs Found

The property tests don't just catch mutants—they found actual bugs in the "working" implementation that all example-based tests missed:

| Bug | Function | What Happens |
|-----|----------|--------------|
| Extreme years | `formatDate` | Years >9999 produce 5-digit output, negative years return NaN |
| Math.floor asymmetry | `diffInDays` | `diffInDays(a,b) !== -diffInDays(b,a)` due to floor rounding |
| +0/-0 inequality | `diffInDays` | `Object.is(0, -0)` is false in JavaScript |
| DST transitions | `addDays` | 23/25 hour days break millisecond-based day math |
| Timezone handling | `startOfDay` | Extreme dates behave unexpectedly across timezones |
| Timezone inconsistency | `isSameDay` | Local time comparison vs UTC timestamps |

These tests are skipped in `tests/props/dates.test.ts` with comments explaining each bug. This demonstrates the core thesis: the AI wrote code, wrote tests, all tests passed—and real bugs remained hidden until property-based testing asked harder questions.

## Summary of Key Properties Tested

The property tests define 98 invariants across all modules. Here are the most notable ones:

### Dates (19 passing, 11 skipped)

| Function | Property | Status |
|----------|----------|--------|
| formatDate | Output matches YYYY-MM-DD format | ⚠️ SKIPPED - years >9999 break format |
| formatDate | Year/month/day preserved | ⚠️ SKIPPED - negative years return NaN |
| diffInDays | Diff with self is 0 | ✅ |
| diffInDays | Reversing dates negates diff | ⚠️ SKIPPED - Math.floor asymmetry, +0/-0 |
| diffInDays | Adding days then diffing returns original | ⚠️ SKIPPED - DST transitions |
| addDays | Adding 0 days returns equivalent | ✅ |
| addDays | Adding then subtracting returns same day | ✅ |
| addDays | Does not modify original date | ✅ |
| isWeekend | Only Saturday/Sunday are weekends | ✅ |
| startOfDay | Is idempotent | ✅ |
| isSameDay | Is reflexive and symmetric | ✅ |
| isSameDay | Time of day doesn't affect result | ⚠️ SKIPPED - timezone bugs |
| isLeapYear | Divisibility rules (4, 100, 400) | ✅ |
| daysInMonth | Result is between 28-31 | ✅ |

### Arrays (28 passing)

| Function | Property |
|----------|----------|
| chunk | Total elements preserved after chunking |
| chunk | All chunks except last are exactly size |
| chunk | Flattening chunks returns original array |
| unique | Result has no duplicates |
| unique | Is idempotent (unique(unique(x)) = unique(x)) |
| unique | Preserves first occurrence order |
| flatten | Result length equals sum of all elements |
| intersection | Result is subset of both input arrays |
| intersection | Intersection with self equals original |
| difference | Result elements not in second array |
| difference | Difference with self is empty |
| groupBy | All elements preserved across groups |
| takeLast | Result length at most n |

### Strings (22 passing)

| Function | Property |
|----------|----------|
| slugify | Output is always lowercase |
| slugify | Contains only [a-z0-9-] |
| slugify | Never starts/ends with hyphen |
| slugify | No consecutive hyphens |
| slugify | Is idempotent |
| truncate | Output never longer than maxLength |
| truncate | Short strings unchanged |
| truncate | Truncated strings end with ellipsis |
| titleCase | First letter of each word uppercase |
| reverse | Double reverse is identity |
| reverse | Preserves length |
| countOccurrences | Count is non-negative |
| pad | Result at least target length |

### Validators (29 passing)

| Function | Property |
|----------|----------|
| isValidEmail | Adding whitespace invalidates |
| isValidEmail | Removing @ invalidates |
| isValidEmail | Must have exactly one @ |
| isValidUrl | Removing protocol invalidates |
| isValidUrl | Must start with http/https |
| isValidCreditCard | Changing any digit invalidates (Luhn) |
| isValidCreditCard | Length must be 13-19 digits |
| isValidPassword | Must have uppercase, lowercase, number |
| isValidHexColor | Valid 3/6 digit hex accepted |
| isValidHexColor | Case insensitive |

See [PROPERTY-QUESTIONS.md](./PROPERTY-QUESTIONS.md) for the full list of "harder questions" these properties ask.

## Stack

- TypeScript
- Vitest (test runner)
- Stryker (mutation testing)
- fast-check (property-based testing)

## Related Blog Post

This experiment accompanies the blog post series "The T in Vibe Coding Stands for Testing":

- Part 1: The testing problem and prompt injection risks
- Part 2: What independence actually means
- Part 3: Mutation testing the vibes (this experiment)

## License

MIT
