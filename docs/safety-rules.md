# bedrock — safety rules

A short, opinionated guide for humans and AI agents writing code with `@wellmade/bedrock`. Every rule has a *why* so you can break it deliberately when the reason no longer applies.

## 1. Prefer bedrock parsers over native coercion

```ts
// ❌
const port = Number(process.env.PORT);          // NaN if unset, silently coerces
const enabled = Boolean(process.env.FEATURE);    // 'false' is truthy

// ✅
const port = parseInteger(process.env.PORT, { min: 1, max: 65535 }) ?? 3000;
const enabled = parseBoolean(process.env.FEATURE) ?? false;
```

**Why:** native `Number`/`Boolean` produce silent wrongness. bedrock returns `null` and lets you decide what to do, instead of inventing a value.

## 2. Use `Result` only when the reason for failure matters

```ts
// ❌  Wrapping every null-check in Result.
const n = parseNumber.result(input);
if (!n.ok) return defaultValue;
const value = n.value;

// ✅  Use the ergonomic default when reason is uninteresting.
const value = parseNumber(input) ?? defaultValue;

// ✅  Use Result when the caller actually does something with the error.
const n = parseInteger.result(input);
if (!n.ok) return logger.warn('bad port', { reason: n.error.message });
```

**Why:** `Result` is for *visible* error paths. Wrapping uninteresting null-checks in `Result.ok`/`Result.err` adds noise without value. Reach for it when the failure reason ends up in a log, a user message, or a typed error union.

## 3. Thread `AbortSignal` through every async operation

```ts
// ❌
async function fetchUser(id: string) {
  return fetchJson(`/api/users/${id}`);
}

// ✅
async function fetchUser(id: UserId, signal?: AbortSignal) {
  return fetchJson(`/api/users/${id}`, { signal, timeout: 5_000 });
}
```

**Why:** zombie async work is the most common source of memory leaks and stale state in modern UIs. Once the entry-point function accepts a signal, every layer below it gets cancellation for free.

## 4. Brand identifiers at the boundary; trust them inside

```ts
// At the parser boundary:
export type UserId = Brand<string, 'UserId'>;
export const asUserId = (s: string): UserId | null =>
  /^u_[0-9a-z]{20}$/.test(s) ? brand<UserId>(s) : null;

// Inside the codebase, only accept the branded type:
function load(id: UserId) { /* ... */ }
```

**Why:** the type system catches mixed-up IDs (`UserId` vs `OrgId`) only if the codebase actually uses the branded type. If everyone falls back to `string`, you get no protection. Brand at parsers, db-row constructors, and route handlers; trust the type inside.

## 5. Validate untrusted JSON

```ts
// ❌
const user = JSON.parse(response);              // any
return user.email.toLowerCase();                // crashes at runtime

// ✅
const user = parseJson.withSchema(userSchema, response);
if (!user.ok) return logger.warn('bad payload', { error: user.error });
return user.value.email.toLowerCase();
```

**Why:** every web boundary lies eventually — wrong shape, missing field, unexpected type. Validate at the boundary so the rest of the code reads typed objects.

## 6. Throw for impossible states, return for expected failures

```ts
// ❌  ExpectedError used for a programming bug:
if (!isLoggedIn()) throw new ExpectedError('not logged in');

// ✅
if (!isLoggedIn()) throw new BaseError('reached login-gated path while logged out');

// ✅  ExpectedError for a recoverable, user-visible outcome:
if (!user) return err(new ExpectedError('user not found', { code: 'NOT_FOUND' }));
```

**Why:** ExpectedError tells the rest of the stack "this is fine to show the user." Reserving `Error` (or other `BaseError` subclasses) for bugs lets monitoring page on real problems instead of routine outcomes.

## 7. Use `invariant` for "this can't happen", `assert` for input checks

```ts
function dispatch(event: KnownEvent) {
  switch (event.kind) {
    case 'a': return handleA(event);
    case 'b': return handleB(event);
    default: return assertNever(event);   // "this can't happen"
  }
}

function withdraw(account: Account, amount: number) {
  assert(amount > 0, 'amount must be positive');   // input check
  invariant(account.balance >= amount, 'overdraft');  // internal invariant
  // ...
}
```

**Why:** the semantics are identical; the names communicate intent. A reviewer (or an LLM) reading `invariant(x)` knows the failure means a bug, not bad input.

## 8. Use `pojo()` for untrusted dictionaries, not for every literal

```ts
// ❌
const config = pojo({ port: 3000 });        // pointless ritual

// ✅
const config = { port: 3000 };               // trusted literal — plain {} is fine
const fromQuery = pojo<string, string>();    // untrusted keys — null-proto helps
for (const [k, v] of params) fromQuery[k] = v;
```

**Why:** `pojo()` exists to defeat prototype pollution and inherited-method confusion when keys come from outside the program. Wrapping every literal in `pojo()` is cargo-culting; LLMs will mimic the dominant pattern, so make the dominant pattern the *correct* one.

## 9. Log structurally with the `Logger` interface

```ts
// ❌
console.log(`User ${user.id} signed in via ${source}`);

// ✅
logger.info('user signed in', { userId: user.id, source });
```

**Why:** structured logs are queryable. Log aggregators index attributes; they cannot reliably parse interpolated strings. The `Logger` interface in bedrock is intentionally minimal — plug in any backend.

## 10. `fetchJson` is the default; raw `fetch` is the escape hatch

```ts
// Default: fetchJson handles timeout, JSON decoding, schema validation, and typed errors.
const r = await fetchJson<User>(url, { schema, timeout: 5_000, signal });

// Use raw fetch only when you need streaming, custom content types, or a non-Response result.
const r = await fetch(url, { signal });
```

**Why:** raw `fetch` never times out by default and decodes nothing for you. Most bugs from raw `fetch` are hung requests and unhandled non-JSON responses.

---

**Meta-rule:** these rules describe defaults, not laws. Each has a documented reason; when the reason does not apply, do the right thing for the situation. The point is that the *defaults* steer toward correctness without thinking.
