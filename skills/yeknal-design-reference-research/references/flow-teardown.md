# Flow teardown

Use this when a design decision depends on how real products run a whole flow: onboarding, pricing to checkout, search to result, setup, or recovery. A gallery shows one still per screen. A teardown walks the live product, captures every public step in order at phone and desktop widths, and records what each step asks of the user.

This replaces account-gated screen libraries and their MCP servers for public flows. It needs no account and no payment, and the evidence is current on the day it was captured. Paid libraries still reach screens a teardown cannot, those behind a login. Label that boundary instead of crossing it.

## Choose what to walk

- Pick three to five products that share the user's job, not the aesthetic. The comparison frame in `SKILL.md` decides the set.
- Name the flow by its start and its commitment point, for example "pricing page to the first payment field" or "landing page to the first onboarding question".
- Prefer the product's own site over a gallery copy. A gallery screenshot can be years older than the live flow.

## Stop at the wall

A teardown studies what any visitor can see. Stop at, and capture, the first screen that asks for:

- a password, a one-time code, or a sign-in with a third-party identity;
- card or bank details, or any payment frame;
- a CAPTCHA, a bot check, or a "verify you are human" interstitial.

Never create an account, sign in, start a trial, submit a purchase, or send a message to reach a later step. Never type real personal data. The capture tool refuses to type into password, payment, and one-time-code fields, and stops a width at any wall it detects. Record the wall as a finding: where the product asks for commitment is itself a design decision worth comparing.

Respect the site's terms. Walk each flow once or twice at a human pace. Do not script repeated or parallel runs against someone else's product.

## Write the steps file

One JSON file per product and flow. Each step has a kebab-case `name`, at most one action, and an optional `note` saying why the step exists:

```json
{
  "url": "https://example.com/",
  "widths": ["390", "1440"],
  "steps": [
    { "name": "landing", "note": "first viewport, no action" },
    { "name": "open-menu", "only": ["390"], "click": { "role": "button", "name": "Menu" } },
    { "name": "pricing", "click": { "role": "link", "name": "Pricing" } },
    { "name": "pricing-bottom", "scroll": "bottom" },
    { "name": "choose-plan", "click": { "text": "Get started" } },
    { "name": "search-typed", "fill": { "target": "input[type=search]", "value": "invoice" } },
    { "name": "results", "press": "Enter" }
  ]
}
```

| Action | Value | Use |
| --- | --- | --- |
| *(none)* | | Capture the current screen, for the start or after a wall-free wait. |
| `goto` | URL | Enter the flow at a known address. |
| `click` | target | Follow a link or open a control. |
| `fill` | `{ target, value }` | Type a neutral test value such as a search term. Never personal data. |
| `press` | key | Submit a search or move focus, for example `Enter` or `Tab`. |
| `waitFor` | target | Wait until an element is visible before capturing. |
| `wait` | milliseconds | Last resort for animation, capped at 15 seconds. |
| `scroll` | `"bottom"` or target | Bring a section into view. |

A target is a CSS or Playwright selector string, `{ "role": "button", "name": "Continue" }`, or `{ "text": "Continue" }`. Prefer the role form, because it survives restyling and mirrors what a screen reader announces. Set `"capture": false` on a step that only prepares the next one.

The phone and desktop runs use the same steps. When the phone layout hides a link or a search box behind a menu or icon, add that click as its own step with `"only": ["390"]`, and the desktop run skips it. A step that fails at one width only is a finding about that width, not just a selector problem.

## Run it

```bash
node tools/design-eval/capture.mjs --steps runs/<slug>/<product>.flow.json --out runs/<slug>/<product>
```

The run writes `shots/<width>/<NN>-<name>.png` for each step and a `manifest.json` with each step's URL, title, headings, overflow, and unnamed-control count. The console summary reports, per width, the steps completed, any wall and its type, and any failure. A missing target fails the run with exit code 1 and keeps a `-failed` capture of the screen where it broke. Fix the selector and rerun rather than editing captures. Usage errors, including an invalid steps file, exit with 2 before any browser starts.

Keep the steps file beside the run. It is the repeatable artifact: anyone can rerun it later and see what changed.

## Read the sequence

For each product, write one row per step:

| Step | Job of the step | Asked of the user | Primary action and its verb | Escape path | Layout change phone vs desktop | States seen |
| --- | --- | --- | --- | --- | --- | --- |

Then compare across products:

- **Step count to the wall.** How many screens before the product asks for identity or money, and what proof it shows first.
- **Order.** What each product asks for before value, and what it shows before asking.
- **Commitment ladder.** Where the language moves from "see" to "try" to "pay", and whether the cost is visible before the commitment.
- **Transition type.** Page, modal, sheet, inline disclosure, or handoff to another domain. A domain handoff is often where trust breaks.
- **Phone transformation.** What collapsed, moved into a sheet, or disappeared between widths.
- **Recovery.** Whether back, cancel, and edit stay available, and what happens to entered values on return.

Classify each finding with the invariant, common option, outlier, and risk labels from `SKILL.md`. Two products that share a step order are a common option. All of them sharing it is a candidate invariant.

## Boundary

A teardown proves what the public flow looked like at capture time, at the captured widths, in a fresh browser with no history. It does not prove conversion, accessibility in practice, behavior behind the wall, regional or A/B variants, or logged-in states. Name each of these as `UNVERIFIED` in the research output when a decision depends on it.
