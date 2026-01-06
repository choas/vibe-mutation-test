# The Harder Questions: What Property-Based Testing Asks

Property-based testing asks fundamentally different questions than example-based testing. Instead of "does this specific input produce this specific output?", it asks "does this invariant hold for ALL inputs?"

This document catalogs the questions our property tests ask—and highlights where those questions revealed bugs that example tests missed.

## The Difference in Questioning

### Example-based testing asks:
```
formatDate(new Date(2024, 0, 15)) → "2024-01-15" ✓
```

### Property-based testing asks:
```
For ANY date d: formatDate(d) matches /^\d{4}-\d{2}-\d{2}$/
```

The property immediately generates counterexamples like year 10000 or negative years—inputs no human would think to test.

---

## Dates: The Hardest Questions

These questions found real bugs in the implementation:

### 1. Format Consistency
> **Question**: Does `formatDate` ALWAYS produce exactly YYYY-MM-DD format?
>
> **What it found**: Years outside 0-9999 produce invalid output. `formatDate(new Date("9999-12-31T23:00:00.000Z"))` returns "10000-01-01" (5 digits). Negative years return NaN.
>
> **Why examples missed it**: No one tests year 10000 or year -1.

### 2. Symmetry of Differences
> **Question**: Is `diffInDays(a, b)` always equal to `-diffInDays(b, a)`?
>
> **What it found**: No. `Math.floor` rounds toward negative infinity, not toward zero. For dates not exactly day-aligned, the relationship breaks. Also: JavaScript has both +0 and -0, and `Object.is(0, -0)` is false.
>
> **Why examples missed it**: Examples use clean dates like "Jan 1" and "Jan 5", never partial days.

### 3. Round-trip Consistency
> **Question**: If I add N days then calculate the diff, do I get N back?
>
> **What it found**: Not during DST transitions. Adding 86,400,000ms doesn't always equal one calendar day when days are 23 or 25 hours long.
>
> **Why examples missed it**: Examples avoid March/November dates in timezone-aware contexts.

### 4. Time Independence
> **Question**: Does `isSameDay(d1, d2)` depend ONLY on the calendar date, not the time?
>
> **What it found**: For dates near midnight in certain timezones, two timestamps on the "same day" can compare as different due to UTC vs local time handling.
>
> **Why examples missed it**: Examples use noon, not 23:59:59.

### 5. Idempotence of Normalization
> **Question**: Is `startOfDay(startOfDay(d))` always equal to `startOfDay(d)`?
>
> **What it found**: For extreme dates, timezone edge cases cause unexpected behavior.
>
> **Why examples missed it**: Examples use recent dates in common timezones.

---

## Arrays: Structural Invariants

These questions verify that operations preserve data integrity:

### 6. Chunking Preserves Elements
> **Question**: After chunking an array, does flattening the chunks give back the original?
>
> **The invariant**: `flatten(chunk(arr, n)) === arr` for all arrays and positive n.

### 7. Uniqueness is Idempotent
> **Question**: Is `unique(unique(arr))` always equal to `unique(arr)`?
>
> **The invariant**: Removing duplicates twice should be the same as removing them once.

### 8. Set Operation Correctness
> **Question**: Is every element in `intersection(a, b)` present in BOTH a AND b?
> **Question**: Is every element in `difference(a, b)` present in a but NOT in b?
>
> **The invariant**: Set operations must satisfy their mathematical definitions for ALL inputs.

### 9. Order Preservation
> **Question**: Does `unique` preserve the order of first occurrences?
>
> **The invariant**: If element X appears before element Y in the input, and both survive deduplication, X must appear before Y in the output.

---

## Strings: Format Guarantees

### 10. Slug Safety
> **Question**: Does `slugify` ALWAYS produce URL-safe output?
>
> **The invariants**:
> - Output contains only `[a-z0-9-]`
> - Never starts or ends with hyphen
> - No consecutive hyphens
> - Always lowercase

### 11. Truncation Bounds
> **Question**: Is the output of `truncate(s, n)` ALWAYS ≤ n characters?
>
> **The invariant**: The contract says "at most n characters"—this must hold for ALL strings, including edge cases like empty strings or n=0.

### 12. Reversibility
> **Question**: Is `reverse(reverse(s))` always equal to `s`?
>
> **The invariant**: Reversal must be its own inverse. This catches bugs in Unicode handling, surrogate pairs, etc.

---

## Validators: Adversarial Probing

### 13. Whitespace Sensitivity
> **Question**: Does adding ANY whitespace to a valid email make it invalid?
>
> **The invariant**: `isValidEmail(valid + " ")` must be false. Tests spaces, tabs, newlines at any position.

### 14. Structural Requirements
> **Question**: Is ANY string without exactly one `@` invalid as an email?
>
> **The invariant**: Zero `@` symbols = invalid. Two or more = invalid. This is tested for RANDOM strings, not just obvious examples.

### 15. Checksum Integrity
> **Question**: Does changing ANY digit in a valid credit card make it invalid?
>
> **The invariant**: The Luhn checksum should catch single-digit errors 100% of the time. Property tests verify this across thousands of random modifications.

### 16. Case Insensitivity
> **Question**: Is `isValidHexColor` truly case-insensitive?
>
> **The invariant**: `isValidHexColor(s.toLowerCase()) === isValidHexColor(s.toUpperCase())` for all inputs.

---

## Why These Questions Matter

Example-based tests answer: **"Does my code work for the cases I thought of?"**

Property-based tests answer: **"Does my code work for cases I DIDN'T think of?"**

The 11 skipped tests in this project each represent a question that revealed the answer was "no"—bugs that were invisible to example-based testing because no human thought to ask about year 10000, or DST transitions, or the difference between +0 and -0.

Property-based testing doesn't just find more bugs. It asks better questions.

---

## Running the Property Tests

```bash
# Run all property tests
npm run test:props

# Run with verbose output to see generated inputs
npm run test:props -- --reporter=verbose
```

The skipped tests in `tests/props/dates.test.ts` can be unskipped to see the failures they produce against the current implementation.
