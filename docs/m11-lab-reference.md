# M11 – from the lab to our repo (reference for implementing and reviewing)

Friday's lab (övning 1, _Modellen föreslår, ni avgör_) was done in a separate lab repo. This file says what of it belongs in **our** repo for M11, how it must be adapted, and how to check a PR against it. Each M11 issue links to its section here.

**For a reviewing agent:** _Review PR #n against section N of `docs/m11-lab-reference.md`. Check every item in its review checklist, flag anything from "Do not bring", and report every difference from the lab that is not listed under the section's adaptations._

**Rule:** for code brought over from the lab, anything not listed as an adaptation must match the lab. For text the team writes (evaluation, rules, decision), check that it is there and complete, not what it argues.

---

## Pinned sources

Links are pinned to commits, so this file stays true if the lab repo changes.

| Source | Pinned at | What it is |
| ------ | --------- | ---------- |
| Lab repo `dogge84hotmailcom/utpost-ai-douglas.cristian-garen-daniil`, `main` | [`df47d8c`](https://github.com/dogge84hotmailcom/utpost-ai-douglas.cristian-garen-daniil/tree/df47d8c93097689086d332e2b7254a51e29156d7) | Workflow, filled-in [`labb/ai-utvardering.md`](https://github.com/dogge84hotmailcom/utpost-ai-douglas.cristian-garen-daniil/blob/df47d8c93097689086d332e2b7254a51e29156d7/labb/ai-utvardering.md) |
| Lab repo, branch `gangtid` (lab PR #3) | [`cdac645`](https://github.com/dogge84hotmailcom/utpost-ai-douglas.cristian-garen-daniil/tree/cdac6453935fdc9642fa0e8502477c988af57efd) | `duration.ts` fixed, `duration.spec.test.ts` (29 tests), `duration.ai.test.ts` (19 tests) |
| Lab repo, branch `guidesidan-computed` (lab PR #5, the duel) | [`d54cb2f`](https://github.com/dogge84hotmailcom/utpost-ai-douglas.cristian-garen-daniil/commit/d54cb2ffd30dd66847a04466c958619c5c4b35d3) | Planted fault. **Do not bring** |
| Template `jonatanhallenberg/utpost-ai-labb`, `main` | [`a5de643`](https://github.com/jonatanhallenberg/utpost-ai-labb/tree/a5de64368c56cf47ec6db9fea589215a928c6b25) | [`docs/gangtid.md`](https://github.com/jonatanhallenberg/utpost-ai-labb/blob/a5de64368c56cf47ec6db9fea589215a928c6b25/docs/gangtid.md), [`labb/genererad/PROMPT.md`](https://github.com/jonatanhallenberg/utpost-ai-labb/blob/a5de64368c56cf47ec6db9fea589215a928c6b25/labb/genererad/PROMPT.md) |

Already in our repo (#225): `scripts/lib/claude.mjs`, `scripts/ai-*.mjs`, the `ai:*` npm scripts, `@anthropic-ai/sdk` 1.12.0, `.github/workflows/ai-review.yml` (diff line with `functions/src`), and the templates `docs/ai-in-pipeline.md` and `docs/decisions/ai-granskning.md`.

## Do not bring

A reviewer flags any of these in a PR:

- **The lab patches A, B, E or their code:** a `PUT /tours/:id/notes` route, `v-html` on notes, total/sort in the tour list, `distanceMeters`. They carry planted faults and aren't part of M11.
- **The duel's fault (lab PR #5):** passing a **formatted** difficulty (`formatDifficulty(...)`) to `walkingMinutes`. It needs the raw value (`lätt`/`medel`/`svår`), or every guide counts as easy.
- **`labb/`** of any kind, including the lab's `ai-utvardering.md`. M11's evaluation must use **our own** PRs.
- **The template's `GuideFilter.vue`** (or a filter on difficulty and length) as the generated component.
- **The API key** in any file, commit, PR text or log. It only lives in the secret `ANTHROPIC_API_KEY` and in a terminal's environment.

## M11 Definition of Done (from the M11 page)

| # | Done when | Where it shows | Section |
| - | --------- | -------------- | ------- |
| 1 | The scripts, SDK and workflow in the team repo, the diff line points at our code folders | `ai-review.yml`; `package.json` | done (#225) |
| 2 | The team key as a secret, a comment on a PR with code, the job not among the required checks | the PR; branch protection | [1](#1-secret-and-first-ai-comment) |
| 3 | _Vad vi kopplade in_ and _Vad vi skickar, och till vem_, the latter with link and date | `docs/ai-in-pipeline.md` | [5](#5-what-we-connected-and-what-we-send) |
| 4 | At least three points from AI comments on our own PRs judged, at least one where the review was wrong or couldn't know | `ai-in-pipeline.md`, _Utvärderingen_; the PRs | [3](#3-m11-före), [4](#4-evaluation-and-rules) |
| 5 | The team's rules, three to five lines | `ai-in-pipeline.md`, _Våra regler_ | [4](#4-evaluation-and-rules) |
| 6 | A generated Vue component: the prompt saved, the code untouched in one commit, the adaptations as their own commits in the same PR, three changes motivated | `ai-in-pipeline.md`, _Den genererade komponenten_; the PR | [6](#6-generated-vue-component) |
| 7 | The decision on one page | `docs/decisions/ai-granskning.md` | [7](#7-decision-ai-granskningmd) |
| 8 | Tag `M11` on a green `main`, all eight jobs | Actions | `TODO.md` step 6 |

Section 2 (walking time) is not a DoD row: it brings the lab's tested code over and gives us a real PR with code for rows 2 and 4.

---

## 1. Secret and first AI comment

**M11 requirement:** DoD 2. _"Teamets nyckel som secret, en kommentar på en PR med kod, jobbet inte bland kraven i branch protection."_

**What we did in the lab:** `gh secret set ANTHROPIC_API_KEY` in the lab repo. Every lab PR then got a comment headed _🤖 AI-granskning (förslag, inte beslut)_.

**Bring over:** nothing but the secret itself (a new value in our repo, the same team key).

**Adaptations for our repo:**

| Lab | Ours |
| --- | ---- |
| `gh secret set … --repo $REPO` | `gh secret set ANTHROPIC_API_KEY` (gh finds the repo) |
| "branch protection" | Ruleset **_main guard_** (Settings → Rules → Rulesets). Required today: Kvalitet, Bygg, Image, Säkerhet, Prestanda |
| Lab cleanup: none | Close #226 (the plan to run the lab in our repo) and delete branch `226-m11-lab` |

**Review checklist:**

- [ ] `gh secret list` shows `ANTHROPIC_API_KEY` (the value is never shown)
- [ ] `gh api repos/DaniilGurski/utpost/rulesets/23994248 --jq '.rules[]|select(.type=="required_status_checks")|.parameters.required_status_checks[].context'` does **not** list `AI-granskning (förslag)`
- [ ] A PR touching `client/src`, `api/src` or `functions/src` has the comment _🤖 AI-granskning (förslag, inte beslut)_ with real points (not _Hoppades över_)
- [ ] #226 closed, `git ls-remote --heads origin 226-m11-lab` is empty

---

## 2. Walking time

**M11 requirement:** none directly. It supports DoD 2 and 4 (a real PR with code that gets reviewed). It also brings over what lab step 2 proved: the tests written from the spec found two bugs that the tests written from the code had locked in.

**What we did in the lab:**

- [`client/src/lib/duration.ts`](https://github.com/dogge84hotmailcom/utpost-ai-douglas.cristian-garen-daniil/blob/cdac6453935fdc9642fa0e8502477c988af57efd/client/src/lib/duration.ts), fixed after `docs/gangtid.md`:
  - `lengthKm >= LONG_TOUR_KM` instead of `>`: the break applies from **15 km or more**
  - `Math.ceil(minutes / 15) * 15` instead of `Math.round`: always round **up** to the quarter hour
- [`duration.spec.test.ts`](https://github.com/dogge84hotmailcom/utpost-ai-douglas.cristian-garen-daniil/blob/cdac6453935fdc9642fa0e8502477c988af57efd/client/src/lib/duration.spec.test.ts): 29 tests from the spec, every example in `gangtid.md` included
- [`duration.ai.test.ts`](https://github.com/dogge84hotmailcom/utpost-ai-douglas.cristian-garen-daniil/blob/cdac6453935fdc9642fa0e8502477c988af57efd/client/src/lib/duration.ai.test.ts): 19 tests from the code. Three of them had described the bugs as correct and were rewritten
- The lab's guide page already showed `ca <walking time>`. Ours doesn't

**Bring over:**

| File | From |
| ---- | ---- |
| `client/src/lib/duration.ts` | lab `gangtid` (`cdac645`) |
| `client/src/lib/duration.spec.test.ts` | lab `gangtid` (`cdac645`) |
| `client/src/lib/duration.ai.test.ts` | lab `gangtid`, **optional**: keep it only if the PR description says why (it's the "from the code" half of the comparison) |
| `docs/gangtid.md` | template (`a5de643`) |

```bash
git fetch https://github.com/dogge84hotmailcom/utpost-ai-douglas.cristian-garen-daniil.git gangtid
git checkout FETCH_HEAD -- client/src/lib/duration.ts client/src/lib/duration.spec.test.ts
git fetch https://github.com/jonatanhallenberg/utpost-ai-labb.git main
git checkout FETCH_HEAD -- docs/gangtid.md
npm run format:write
```

**Adaptations for our repo:**

| Lab | Ours |
| --- | ---- |
| Single quotes, no semicolons | Our Prettier: double quotes, semicolons. `npm run format:write`, nothing else changed in the files |
| `npm run test --workspace=client -- src/lib/duration` | `npm run test --workspace=client -- --run src/lib/duration` (our client runs Vitest in watch mode) |
| Guide page already shows the walking time (template) | Add it to **our** `client/src/views/GuideDetailView.vue`: the line `{{ guide.region }} · {{ guide.difficulty }} · {{ guide.lengthKm }} km` gets ` · ca {{ formatDuration(walkingMinutes(guide.lengthKm, guide.difficulty)) }}`, with `import { formatDuration, walkingMinutes } from "../lib/duration";` |
| Template's `formatDifficulty` | We don't have one, and we show `guide.difficulty` raw. Pass the **raw** value to `walkingMinutes` (see "Do not bring") |
| — | `client/src/views/GuideDetailView.test.ts`: the expected `"Lappland · medel · 12 km"` becomes `"Lappland · medel · 12 km · ca 3 h 45 min"` (12 × 15 × 1.25 = 225 min, under 15 km so no break) |

Our `difficulty` values are already `lätt`, `medel`, `svår` (`api/src/db/seed.js`), and `lengthKm` is a `Float!` in the schema, so the data matches.

Commits: `feat: #<issue> walking time per docs/gangtid.md` (the lib, the spec, the guide page), `test: #<issue> walking time tests from the spec`.

**Review checklist:**

- [ ] `duration.ts` has `>=` for the break and `Math.ceil` for rounding, and otherwise matches the lab (formatting aside)
- [ ] `npm run test --workspace=client -- --run src/lib/duration` is green, and every example in the table in `docs/gangtid.md` is a test
- [ ] `GuideDetailView.vue` calls `walkingMinutes(guide.lengthKm, guide.difficulty)` with the **raw** difficulty
- [ ] `GuideDetailView.test.ts` expects the walking time, and `npm test -- --run` is green
- [ ] If `duration.ai.test.ts` is included, the PR description says why
- [ ] `npm run lint`, `npm run format:check`, `npm run typecheck` green. Kvalitet green on the PR
- [ ] The PR has an AI comment (section 1), and someone posted their own points in the "M11: före" issue **before** reading it (section 3)

---

## 3. M11: före

**M11 requirement:** feeds DoD 4. The M11 page: _"Läs diffen först och skriv ner era egna anmärkningar. Annars bedömer ni modellens lista i stället för koden. Listan i ert issue M11: före är den första."_

**What we did in the lab:** for lab PR B, we wrote our own points before reading the AI comment. That's how we found the summary bug the model missed (`formatKm` takes meters; it's defined outside the diff).

**Bring over:** nothing. This is a working method.

**Adaptations for our repo:**

| Lab | Ours |
| --- | ---- |
| Our points in `labb/ai-utvardering.md` | One comment per PR in the issue _M11: före_, written **before** anyone opens the AI comment |
| One PR (B) | Every PR this week that gets an AI comment and that we want in the evaluation |

**Review checklist:**

- [ ] Each comment names the PR, lists our own points, and was posted before the AI comment was read (its timestamp is earlier than our first reaction to the AI comment)
- [ ] The person who wrote the comment didn't write the PR

---

## 4. Evaluation and rules

**M11 requirement:** DoD 4 and 5. At least three points from AI comments on **our own** PRs, each judged, at least one where the review was wrong or couldn't know. _Våra regler_: three to five lines.

**What we did in the lab:** the [lab evaluation](https://github.com/dogge84hotmailcom/utpost-ai-douglas.cristian-garen-daniil/blob/df47d8c93097689086d332e2b7254a51e29156d7/labb/ai-utvardering.md) judged eight points on lab PRs A and B. The lessons carry over **as background for the rules, not as rows**:

- The model sees only the diff. It missed that `formatKm` takes meters (defined outside the diff), and overstated a risk the `express.json` limit in `app.js` already stopped.
- It followed the diff's local logic well: the missing owner check, `v-html`, and sorting urql's data in place were all hits.
- Tests generated from the code describe the bugs as correct. Only tests from the spec went red.
- The error analysis got the symptom right and offered three causes as equally likely. The cause was in the PR's own diff, which the log doesn't show.

**Bring over:** nothing. The rows come from our PRs.

**Adaptations for our repo:**

| Lab | Ours |
| --- | ---- |
| `labb/ai-utvardering.md`, columns PR / point / verdict / why | `docs/ai-in-pipeline.md`, _Utvärderingen_, columns PR / point / träff·miss·oavgjord / why / **what we did** |
| Lab PRs A and B | Our own PRs (section 2, section 6, any other PR this week) |
| — | The M11 questions answered in the doc: which point was the review wrong about and what couldn't it see; what we do when we disagree and who decides; the cost from the `Tokens:` line in the job log, and whether it's worth it on a text-only PR |

The words: **träff** = right and worth fixing · **miss** = wrong, or right but unimportant · **oavgjord** = needs something the model can't see, a human must decide.

**Review checklist:**

- [ ] At least three rows, each linking to one of **our** PRs (not the lab repo)
- [ ] Each row has a verdict, a why and what we did
- [ ] At least one row is a miss or oavgjord, saying what the model couldn't see
- [ ] _Våra regler_ has three to five lines: when we read the comment, who answers it, what happens when we disagree, what the model never decides
- [ ] The three M11 questions are answered somewhere in the doc, with a real `Tokens:` number

---

## 5. What we connected and what we send

**M11 requirement:** DoD 3. _Vad vi kopplade in_ and _Vad vi skickar, och till vem_, the latter with a link and a date (the week's documentation reading).

**What we did in the lab:** the same workflow. Facts to describe, from `ai-review.yml` and `scripts/lib/claude.mjs`:

- **When:** on `pull_request` `opened` and `synchronize` (every push gives a new comment). `concurrency` cancels the review of an old diff. Forks are excluded (`if: …head.repo.full_name == github.repository`).
- **What it sees:** `git diff origin/main...HEAD` under `client/src`, `api/src`, `functions/src`, without `client/src/gql`. Nothing else. Diffs over 1,500 lines are skipped, and those over 60,000 characters are cut.
- **What it may do:** `contents: read`, `pull-requests: write`, so comment only. The script always exits 0 and the step has `continue-on-error`, so the job never goes red because of the model.
- **Model and cost:** `claude-opus-5-5`, `EFFORT = 'medium'`, `MAX_TOKENS = 16000`. Price in `claude.mjs`: $4 per million tokens in, $20 per million out (thinking counts as out). The `Tokens:` line goes to the job log.

**Bring over:** nothing. Text in our doc.

**Adaptations for our repo:**

| Lab | Ours |
| --- | ---- |
| Diff under `client/src`, `api/src` | Also `functions/src` (our image functions) |
| — | A cost per review computed from a real `Tokens:` line in one of **our** jobs |
| — | _Vad vi skickar, och till vem_: from Anthropic's **own** documentation on how API data is stored and used. Is it stored, for how long, is it used for training? **Link and date** for each claim |

**Review checklist:**

- [ ] _Vad vi kopplade in_: 2–3 sentences covering step, trigger, what it sees, what it may do and the cost, with the number taken from our log
- [ ] _Vad vi skickar, och till vem_: what code leaves the repo, and for each answer (stored? how long? training?) a link to Anthropic's documentation **and the date it was read**
- [ ] No claim without a source

---

## 6. Generated Vue component

**M11 requirement:** DoD 6. _"En genererad Vue-komponent: prompten sparad, koden orörd i en commit, anpassningarna som egna commits i samma PR, tre ändringar motiverade."_

**What we did in the lab:** we read the template's `GuideFilter.vue`, generated from one sentence with no access to the repo, against [the five questions in `PROMPT.md`](https://github.com/jonatanhallenberg/utpost-ai-labb/blob/a5de64368c56cf47ec6db9fea589215a928c6b25/labb/genererad/PROMPT.md): data, form, states, security, keyboard. What the model didn't see, it guessed (API address, field names, difficulty values, router paths), and the guesses looked as sure as the rest.

**Bring over:** nothing, apart from the five questions as the review menu. The component is new: one our Utpost **lacks**, chosen by the team, **not** the lab's filter.

**Adaptations for our repo:**

| Lab / template | Ours |
| -------------- | ---- |
| REST guesses (`fetch('/api/guides')`) | Data via urql: `useQuery` with `graphql()` from `../gql`, then `npm run codegen` |
| "types from `@utpost/shared`" | Same, plus the generated GraphQL types in `client/src/gql` |
| Form | `<script setup lang="ts">`, Pinia for shared state (`client/src/stores`), our Prettier (double quotes) |
| States | Like our views: `error` → message, `fetching` → `Laddar...`, empty → an explicit message (see `GuideDetailView.vue`) |
| Router paths | Ours: `/guides`, `/guide/<slug>`, `/tour/<id>` (`client/src/router/index.ts`) |

**The PR's commits, in order:**

1. The model's output **untouched** (it may fail lint or the build, and that's fine), e.g. `feat: #<issue> generated <Component>, untouched`
2. One commit per adaptation, each naming the question it answers (data/form/states/security/keyboard)

Squash merge: link the untouched commit from the PR description. The diff to point at: `git diff <untouched commit> HEAD -- <file>`.

**In `docs/ai-in-pipeline.md`, _Den genererade komponenten_** (this PR fills only that section): the prompt **verbatim** plus what the model got to see of our repo, the untouched commit, the PR, three changes and why, and what the model guessed wrong.

**Review checklist:**

- [ ] The component is new to our app and isn't a guide filter on difficulty and length
- [ ] The first commit in the PR is the model's code, untouched; every later commit is one adaptation
- [ ] At least three changes are motivated, each tied to one of the five questions
- [ ] The prompt is verbatim in the doc, with what the model saw
- [ ] Final code: urql + `graphql()`, `<script setup lang="ts">`, loading/error/empty states, no `v-html` on user text, usable by keyboard. Kvalitet green
- [ ] The PR has an AI comment (it's also evaluation material, section 4)

---

## 7. Decision: `ai-granskning.md`

**M11 requirement:** DoD 7. The decision on one page. The course's position (a suggestion outside branch protection) argued against the alternative, a check that can stop a merge, across the template's four rows for both, supported by our evaluation.

**What we did in the lab:** nothing written. The lab's lessons (section 4) and the workflow's guarantees (section 5) are the material.

**Bring over:** nothing. The template is already at `docs/decisions/ai-granskning.md`.

**Adaptations for our repo:**

| Template | Ours |
| -------- | ---- |
| "branch protection" | Ruleset _main guard_. Required: Kvalitet, Bygg, Image, Säkerhet, Prestanda. The AI job is not |
| _Bakgrund_: what the pipeline already catches | Ours: lint, format, tests, typecheck (Kvalitet), integration, npm audit + Trivy + ZAP (Säkerhet), Lighthouse budget (Prestanda) |
| _Motivering_: "use your own evaluation" | Numbers from section 4 (how many hits, misses, undecided on **our** PRs) |

**Review checklist:**

- [ ] **Datum** and **Beslut** filled in; no heading left empty
- [ ] The table's four rows filled in for **both** columns
- [ ] _Motivering_ cites our evaluation in `docs/ai-in-pipeline.md` (not the lab's)
- [ ] _Vad som hade fått oss att byta_ names something concrete
- [ ] Fits on one page
