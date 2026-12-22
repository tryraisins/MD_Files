# Web Proof Bar

#### When to use this file

Use this for web applications and APIs, next to the attack-class blocks. Those say where to look. This says what has to be true before a candidate may be called `confirmed`, and which tempting observation is not enough. Send the matching rows to the hunter and to the verifier.

It changes no rule elsewhere. The execution boundary, the verdict contracts and the stop-at-first-minimum-effect rule in `SKILL.md` still apply. "Local check" means the policy for this run allows execution, against a local instance with dummy accounts and dummy data. Nothing here is a probe for a deployed system. Without execution, only the source column is available, and an unresolved runtime or deployment fact makes the record `needs_validation`.

## Access control

| Class | Source proof | Local check | Not enough |
| --- | --- | --- | --- |
| Missing authentication | The route reaches private data or a write, and no middleware, gateway rule in the repository, or handler check runs first | A request with no credential returns the dummy record or changes it | The route has no decorator, when a global guard covers it |
| Reading another user's object | The lookup uses the caller's id value and nothing compares owner or tenant before fields are returned | Dummy user A receives dummy user B's field values | Sequential ids, or a 200 with an empty or filtered body |
| Changing another user's object | The same trace for each write method. Update and delete often have separate checks | A follow-up read as B shows the change A made | A success status with no stored change |
| Privileged function | An ordinary role reaches the handler's effect | The effect happens as a normal dummy user | The page shell renders but its data calls are refused |
| Role or owner set by the client | A request field is bound into a protected column at sign-up, update or import | A follow-up read shows the raised role | The field is accepted and then ignored |

## Sessions and accounts

| Class | Source proof | Local check | Not enough |
| --- | --- | --- | --- |
| Forged token | The verifier accepts an algorithm, key or issuer the attacker controls, or decodes without verifying | An authenticated route accepts the altered dummy token | The token can be decoded. Any signed token can be |
| Session outlives revocation | Logout, password change or disablement leaves the credential valid in some store or cache | The old dummy credential still works afterwards | A long lifetime by itself |
| Reset token weakness | The token is returned to the requester, predictable, reusable, or not bound to one account | A dummy account is reset without access to its inbox | A long but random and single-use token |
| Guessing is unlimited | No limit or lockout exists on the path, in source or in configuration in the repository | A small fixed number of wrong attempts meets no delay or refusal | A limit missing from the handler, when a proxy may enforce it. Use `needs_validation` |

## Injection and files

| Class | Source proof | Local check | Not enough |
| --- | --- | --- | --- |
| SQL or NoSQL injection | Input reaches query structure without a bound parameter or an allowlist | A true and a false condition give different dummy results | A 500 after a quote character, with no trace to the query |
| Command injection | Input reaches a shell string, or an argument the program treats as an option | A harmless marker is printed by the injected part | Use of a process API with a fixed argument list |
| Path traversal | The joined path is not resolved and compared with the intended root | A dummy file outside the root is returned | `../` appears in a log or an error |
| Server-side request forgery | A user URL is fetched with no destination check that also covers redirects and name resolution | A listener on the local machine receives the server's request | The browser, not the server, makes the request |
| Unsafe upload | A stored file is served as active content on a trusted origin, or lands outside the upload root | The dummy file is served with an active content type | The extension check is weak but the file is always downloaded as an attachment |

## Browser

| Class | Source proof | Local check | Not enough |
| --- | --- | --- | --- |
| Stored or reflected script | Input reaches an HTML, attribute, URL or script context without the encoding that context needs | A harmless marker script runs in a local browser | Raw markup in a JSON response, or text the framework escapes on render |
| DOM script | A URL, message or storage value reaches a dangerous sink in client code | The marker runs from a crafted local URL | The sink exists but only ever receives constants |
| Cross-origin read | The response reflects an untrusted origin, allows credentials, and returns private data | A page on another local origin reads the dummy data | A wildcard origin on public data. Browsers refuse a wildcard with credentials |
| Cross-site request | A state change accepts an ambient cookie, and no token, origin check or effective SameSite setting stops it | The dummy state changes from another local site | A missing token on a route that needs an authorization header |
| Open redirect | The destination is not restricted, and a concrete flow gains from it, such as a login or token callback | The local response points to a host outside the allowlist | The redirect alone, with no affected flow. Record a hardening note |

## Business rules

| Class | Source proof | Local check | Not enough |
| --- | --- | --- | --- |
| Trusted client value | A price, total, quantity or discount from the request is stored or charged without recalculation | A dummy order is accepted at the altered value. Test zero, negative and changed prices separately | The form can be edited but the server recalculates |
| Single-use action used twice | A check and its write are separate, with no lock, constraint or conditional update | A small parallel burst of one dummy redemption succeeds more than once | Two requests that both return 200 but record one effect |
| Skipped step | A later step does not check that the earlier one completed | The later step succeeds out of order and leaves the invalid state | The interface hides the button |

## Exposure

| Class | Source proof | Local check | Not enough |
| --- | --- | --- | --- |
| Sensitive field in a response | The serializer includes a hash, token, secret or another person's private data for a caller who should not have it | The dummy value appears in the response body | The field name appears with an empty or masked value |
| Revealing error | Production configuration returns traces, queries or secrets | A triggered error under production settings returns them | Debug output in development mode |

## Recording it

- Put the proof in the trace and in `observed_result`, not only in prose. The `Source-established (not executed):` prefix rule is unchanged.
- One proof establishes one method on one route. Reading does not prove writing. Record sibling routes as their own ledger checks.
- When only the "Not enough" column is met, reject the candidate with that reason, or keep a hardening note. Do not lower its severity to keep it in the report.
