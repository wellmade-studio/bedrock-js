# Guidance for AI agents using @wellmade/bedrock

This file is for AI agents writing code that consumes `@wellmade/bedrock`. Read it before reaching for a native API the toolbox wraps.

## When to use the toolbox vs natives

| Task                                                         | Use bedrock                                                               | Not native                                                 |
| ------------------------------------------------------------ | ------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Parse a number / int / boolean / enum / bigint from a string | `parseNumber`, `parseInteger`, `parseBoolean`, `parseEnum`, `parseBigInt` | `Number()`, `parseInt()`, `Boolean()`                      |
| Parse an ISO date / instant / local date-time                | `parseIsoDate`, `parseIsoInstant`, `parseIsoLocalDateTime`                | `new Date(string)`                                         |
| Parse JSON                                                   | `parseJson` or `parseJson.withSchema`                                     | `JSON.parse` (only if you immediately validate the result) |
| Fetch JSON over HTTP                                         | `fetchJson`                                                               | raw `fetch` (only for streaming, custom content types)     |
| Run a fallible op with retries                               | `retry`                                                                   | hand-rolled `for` + `try/catch` + `setTimeout`             |
| Race a promise against a timeout                             | `withTimeout`                                                             | `Promise.race` + `setTimeout`                              |
| Sleep with cancellation                                      | `sleep(ms, signal)`                                                       | `setTimeout`                                               |
| Combine abort signals                                        | `combineAbortSignals`                                                     | hand-rolled controller                                     |
| Lazy-init a value                                            | `lazy` / `lazyAsync`                                                      | module-level `let` + manual cache                          |
| Build a dictionary from untrusted keys                       | `pojo()`                                                                  | `{}` (only safe for trusted, known keys)                   |
| Brand a primitive type                                       | `Brand<T, Tag>` + `createIdFactory`                                       | bare `type UserId = string`                                |
| Express failable returns visibly                             | `Result<T, E>` + `ok`/`err`                                               | throwing for expected outcomes                             |
| Validate environment variables                               | `envSchema`                                                               | reading `process.env.X` directly                           |
| Log                                                          | accept a `Logger` parameter                                               | `console.log` in library code                              |

## Conventions to follow

1. **Every async function accepts `signal?: AbortSignal`.** Pass it through to bedrock APIs (`fetchJson({ signal })`, `sleep(ms, signal)`, `retry({ signal })`).

2. **Fallible parsers expose a dual API.** Use the null-returning default when the failure reason is uninteresting; use `.result` when you log or branch on the reason; use `.orThrow` for trusted inputs (config files, tests, one-off scripts).

   ```ts
   const port = parseInteger(input) ?? 3000; // ergonomic
   const r = parseInteger.result(input); // when the reason matters
   const verified = parseInteger.orThrow(trustedInput); // trusted source
   ```

3. **Validators implement `Validator<T>`.** Anything with a `parse(input: unknown): Result<T, ValidationError>` method works. Bedrock does not depend on Zod; you can plug Zod in via a four-line adapter.

   ```ts
   const zodAdapter = <T>(schema: z.ZodType<T>): Validator<T> => ({
     parse(input) {
       const r = schema.safeParse(input);
       return r.success
         ? { ok: true, value: r.data }
         : {
             ok: false,
             error: {
               message: r.error.message,
               issues: r.error.errors.map((i) => ({ path: i.path, message: i.message })),
             },
           };
     },
   });
   ```

4. **Use `BaseError` for new error classes.** It sets `name` automatically and supports native `cause`. Use `ExpectedError` (a `BaseError` subclass) for _recoverable_ outcomes that error boundaries can show to users.

5. **Use `assertNever` in exhaustive switches.** A new case added later to a discriminated union becomes a compile error in the `default` branch.

6. **Brand IDs at parsers, trust them inside.** If a function takes a `UserId`, the type system has already validated that the caller produced it through the right constructor — do not re-validate.

## Anti-patterns to avoid

- Wrapping every `{}` literal in `pojo()`. Use `pojo()` only when keys come from outside the program (JSON, query strings, form data).
- Wrapping every fallible call in `Result`. Use it when the error reason is logged or branched on; otherwise null-checks are fine.
- Catching errors only to log and re-throw. Either handle them (return `Result.err`) or let them bubble.
- Using `console.log` inside library code. Accept a `Logger` parameter or default to `noopLogger`.
- Calling `new Date(string)` on user input. Use `parseIsoDate` / `parseIsoInstant` / `parseIsoLocalDateTime` depending on the input shape.
- Using `parseInt` without a radix. Use `parseInteger(input, { min, max })`.
- Catching `unknown` without `wrapError`. Catch blocks receive `unknown`; coerce with `wrapError(e)` before logging or rethrowing.

## When to break these rules

These are defaults, not laws. Break them when:

- You are in performance-critical code where the wrapper's cost matters (measure first).
- You are writing scaffolding/tests where the safety machinery is in the way.
- You have a specific reason documented in a code comment.

Otherwise: use the toolbox. The defaults are there because the wrong path is the one that ships bugs.
