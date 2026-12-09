# Black Sun: persistent networks and scarce resources (v8)

A single offline RU/EN integer puzzle. No bundler, runtime library or generated
game HTML. Maintain sources directly.

| Source | Responsibility |
| --- | --- |
| `game.html` | Board, explicit capacities, decision clock, settings, result |
| `js/black-sun-threads.js` | Immutable rules, pressure generation, limits, deadline resolution and teaching hints |
| `js/black-sun-challenge.js` | Difficulty score, parameter sampler and payable-witness audit |
| `js/black-sun-audio.js` | Android defaults, saved preference precedence and background music lifecycle |
| `js/black-sun-profile.js` | Local identity, 64 cosmetic ranks, rewards and platform storage |
| `js/black-sun.js` | Decision clock, optional rhythm, input, localization, canvas consequences, storage |
| `js/black-sun-world.js`, `css/black-sun-world.css` | Bounded procedural decoration, solar/orb/strand presentation, cosmetic distinctions |
| `css/black-sun.css` | Portrait/landscape layout, counters, readability and reduced-motion presentation |
| `tests/black-sun-threads.test.cjs` | Arithmetic, resource, timing, deadline, teaching and balance regressions |
| `tests/black-sun-browser.cjs` | Optional local Chrome/CDP checks |
| `js/game-entry.js`, `css/game-entry.css` | Canonical treatise Return invitation |

The old oscillator experiment, its page, menu link, styles, engine and tests have
been removed. Do not add a second playable ruleset or preserve a parallel engine.

## Vocabulary and scope

A participant is a **Jiva**; its expression has **Shakti**. **Kashaya** names the
constricting grip. A thread supplies mutual support. Thread stock pays for new
connections; support stock pays for help on one pulse. There is no edge resource,
upkeep or support refund. Svabhava is not given a numerical measure. The
numbers are ordinal game contracts, not measurements of spiritual attainment or
Agda theorems. Two linked groups add both Shakti and Kashaya; if Shakti plus direct
support is insufficient, every member of the deficient group falls together.

Game victory uses the survivor target consistently: below target means defeat,
collapse animation, and no achievement badges, even if some Jivas remain before
the terminal collapse. Only victory shows an explosion and an open passage.
This game success rule is not a formal claim about the treatise.

## Decision-first interaction

Normal circles start without selected supports. Supports are reserved by selection,
can be freely deselected before a pulse, and are consumed at resolution. Selections
clear after every pulse. A missed optional rhythm attempt still spends its token.

A new thread immediately reserves one token. It is dashed and may be undone for a
full refund until its first pulse. Surviving links then become solid/committed.
Cutting a committed link burns it without refund. Existing links have no ongoing
upkeep, but occupy concurrent link slots. Losing an endpoint also destroys a link.
Thread stock and concurrent slots are different limits; both appear on the board.
No reset action refunds committed connections.

Natural group surplus is `sum(strength - demand)`, excluding all support bonuses.
A positive singleton or group can convert each unused surplus unit into one support,
up to two supports globally per pulse. A linked component must survive two
consecutive pulses with positive natural surplus and unchanged membership/edges
before producing a thread (at most one globally per pulse). This resets its temper
counter. Cutting/rebuilding an old edge cannot inherit its temper. One surplus
unit used to mint a thread cannot also mint a support. Rescue donors generate no
income on a donation pulse.

Storage caps and separate lifetime income quotas prevent inflation. Full thread
storage counts both free tokens and active links. Repeated cancellation cannot
reset quotas, and overflow produces nothing. Lower renewal never increases starting
stocks to compensate: an unaffordable scenario must fail the generator audit.
The baseline constructive plan spends six thread tokens and six supports; it earns
two threads and six supports before the final decision, funding 8/12 (about 67%)
of its cost. Initial stock is four threads and two supports, with three concurrent
link slots and two support slots. This is a witnessed strategy, not a player solver
or a promise that every network remains recoverable.

Normal circles and lesson 5 begin in a ready state. Begin starts the decision
window: 24 seconds at baseline or 40 in lesson 5. Lessons 1–4 have no decision
deadline. Expiry applies the same pure transition as manual Pulse. Menu/Pause
freezes time and editing; No decision timer permits unlimited planning.

Optional rhythm uses one tap: +2 within ±.14s, +1 within ±.32s, otherwise zero.
Lesson 1 is more forgiving (±.28s / ±.55s). Connection/generation lessons 2–4
use direct arithmetic. Sound and vibration are optional, with Android defaults
controlled by `SunAudio.defaults` and persisted explicit choices.

The engine advances fixed 1/120-second ticks with a .1-second frame-gap cap. The
clock does not spend decision time during per-hit effects or final animations.
Hidden pages freeze; unfinished final animations continue on visibility return,
without repeating rewards. Hints never reset an active decision deadline.

The compact HUD shows current survivors, the permitted loss budget and turn
position. The resource magazines below the field show large used/maximum counts and
graphic occupied/empty slots; free stock sits in a separate labelled column.
A full magazine highlights the count and frame independently of spare stock.
Draft thread slots are dashed, committed slots solid; support slots use a plus. A ghost
`+1`/`+2` previews actual income after the next pulse. Sparks identify the groups
that will generate that income. The generation lesson shows first-pulse support
income and second-pulse thread tempering. Thread accessible labels distinguish a
refundable draft from a paid solid link. Below-panel text feedback is tutorial-only; short
landscape screens keep tools beside the ring. Ordinary play hides repeated prose.

Forecasts use the same pure `expire`/`pulse` transition, including spending, storage
caps, lifetime quotas, tempering, rescue donations and falls. They never mutate
history or award experience. Optional rhythm forecasts assume +1 until a tap is
known, so a missed or perfect rescue can also change the income forecast. Only
teaching groups show arithmetic badges; normal play retains signed node deltas,
fall pips and warning outlines. No decorative object intercepts a pointer target.

There is **no countdown before Begin**. After Begin the center action is Pulse,
which commits early. A draining arc around the field replaces the bottom bar;
an upper-left notch accommodates the numeric time, clear of supported Jivas. The final five seconds add an
exclamation mark and a soft pulse, with alerts only if sound/haptics are enabled.
Reduced motion disables glow/pulse animation while retaining the warning symbol.
Pause freezes the arc and appears once beside it. Buttons and nodes are at least
44 CSS pixels, including on short mobile screens. Pointer and explicit keyboard
activation both commit one step, never two.

Result cards are viewport overlays: their copy can scroll, but action buttons
remain outside that scroll area and are visible immediately. Circular labels
scale with field size.

## Adaptive challenge and two-axis progression

Experience rank remains the existing 64-step, permanent XP ladder. A separate
challenge level (1–32) tracks current difficulty, with the highest confirmed
level retained as mastery. All old profiles start at level 1 without losing XP,
identity, daily history or cosmetics; historical wins do not invent a skill rating.
Player-facing skill presentation uses the supplied `rank/` emblems, including
Uncalibrated before first confirmation. The remaining ten badges span the skill
tiers; XP titles remain unchanged. Numeric difficulty, streak thresholds and
confirmation mechanics are not displayed in the profile or result copy. The
physical scenario limits remain visible before play. The formula and progression
rules below are maintenance documentation, not player-facing instructions.

Level 1 keeps eight Jivas, strengths 1–3, 24 seconds and six pulses, with a
six-survivor goal. Pressure now changes in two-pulse regimes so a persistent
network has time to temper, while shifting donor roles still requires planning.

Only newly generated timed free-play circles affect this rating. Three consecutive
wins confirm the current level and advance one; two consecutive losses lower one.
An opposite outcome breaks the other run. The floor is 1, the ceiling 32. Failed
circles earn no XP; demotion never removes XP or confirmed mastery.
Daily circles remain the same baseline/date task for everyone and keep their
once-per-date victory reward. Daily defeats count toward mastery; tutorials, shared codes, custom tasks, untimed
practice and same-circle retries do not move the rating. Enabling untimed play at
any point permanently makes that attempt unrated. Optional rhythm is allowed in
rated play; the audit needs only automatic +1 support, never perfect reactions.

The numeric difficulty score is a **heuristic**, with baseline 100:

```
D = 100 * (N/8)^1.15 * (R/3)^0.60 * (24/T)^0.85
        * (2/S)^0.55 * (3/L)^0.30 * ((G/N)/0.75)^1.50 * (B/6)^0.45 * (65/Q)^0.70
Target(level) = 100 * 1.075^(level - 1)
```

N is population, R the strength range (1…R), T planning seconds, S support slots,
L thread slots, G required survivors, B pulses and Q renewal percentage (45–70). Demands can exceed R; R describes
strengths, not a cap on their shortages or group sums. Each axis is explicit in
`SunChallenge.score`, including target fraction rather than target count alone.
This is a tunable estimate of cognitive difficulty, not an empirically established
measure. Similar scores mix different combinations rather than just shortening
the clock. Bounds unlock in stages: up to 12 Jivas, strengths up to 9, 10–26 seconds,
1–3 supports, 1–4 threads, variable survivor fractions and 4–10 pulses.

For each seed and level the generator samples 1024 bounded parameter combinations,
sorts their logarithmic distance from the target and checks up to 24 closest
candidates. Every returned circle, including baseline, is audited by replaying an
internal constructive witness through the real engine. The witness is never sent
to the input controller and does not enable auto-play or normal-circle hints.
Audit failure never silently relabels an easy fallback as a hard task.

Pressure schedules reserve a seed-dependent witness set of G participants. Donor
roles and recipients change every two pulses; a linked donor pair generates
resources while another donor offsets a shortage and one Jiva uses direct support.
The bank has to be reconfigured as roles change. Shared shortages exceed a single
ordinary support bonus. The audit uses actual `toggle` calls for edits, preserves
unchanged links, burns removed committed links, consumes supports and checks all
stocks, survival and the final target. It never directly overwrites a network to
bypass resource costs. Other strategies can trade casualties, savings and timing.

Share codes are version 8. Old v6/v7 parameters normalize to this one current
ruleset; they do not run a separate legacy economy. Imported tasks remain practice.
The next free circle waits for any pending award transaction before reading its
level. Duplicate receipts and stale parallel rounds cannot advance a new level.
The profile skill record is small and uses the same browser cookie/private Android
storage as XP; name changes preserve it. Rating applies only to its starting level.

Tests sample 24 seeds at each of 32 levels (768 complete witnesses), assert target
score tolerance and parameter diversity, and cover migration, caps, stale outcomes,
replays, consecutive runs, engine-enforced limits and round-trip codes. Browser
checks exercise genuine promotion/demotion, practice exclusions and 12-Jiva layouts.

## Living-world presentation

Normal play does not repeat the HUD target in a heading and permanent paragraph;
that prose remains available to assistive reading, and teaching copy stays visible.
Ordinary play hides and clears the below-panel feedback region so support messages
cannot shift input targets.
The separate world stylesheet owns decorative atmosphere. Fixed SVG stars, tick
marks and beat lights, CSS core light and sparse flowing strand dashes add depth
without a second simulation clock or remote assets. A radial SVG floor catches
warm solar light and fades toward the rim. Two small dust groups (28 particles
total), broken accretion arcs and an inlaid outer band rotate slowly with CSS
transforms. These decorative groups stop on pause and become static for reduced
motion; state-coloured light pools under orbs never change their touch geometry. The normal node orbit is 220
view units; the deadline is at 292, outside selected-orb halos. At narrow sizes
orbs retain a 44-pixel target rather than scaling below touch size. Normal delta
labels use `min(57px, 12cqw)` radial spacing and a quiet backing so they stay clear
of the sun on smaller fields. Short fields add a bounded tangential offset
so deltas curve around the sun while remaining clear of their own strength digit. Raw tutorial demand
spacing remains unchanged.
Browser regressions measure text clearance from the sun and primary strength
digits before/after falls, across 8/12-Jiva and portrait/landscape layouts.

The solar disc has a draining corona and a gradually changing rank palette. Orb
size/light reflect strength; a partial shell reflects supplied strength/demand.
The first fall cracks and dims the core. Mergers stream particles into the sun in
the committed impact scene. Curved strands have shared constellation tints,
bounded sag, broad geometric touch targets, magnetic endpoints and connect/cut/
invalid feedback. None of these visual movements moves an input target. Heavy
impacts shake only the noninteractive scene canvas. Reduced motion retains static
depth, cracks, shells and readable state, without decorative rotation or particle
motion. Sound is opt-in: held notes use a pentatonic palette and losses a low tone.
Optional rhythm adds a Perfect glyph and a cosmetic chain ring; no XP multiplier.

Completed baseline circles of at least six contractions, or full adaptive
circles (4–10 pulses), can earn three cosmetic
distinctions: everyone retained, target retained, and paid threads always giving
support. The last requires actual paid threads, safe linked groups and no broken
unfunded network; unrelated unsafe singletons do not invalidate useful support.
`SunWorld.distinctions` is pure and tested. First attainment unlocks a short RU/EN
account in the existing journal. Stars never add XP or change powers. Tutorials
and short sandbox tasks do not unlock these accounts.

Profiles retain one optional `streak` field alongside the last daily completion.
Consecutive daily victories increment it; repeat
claims do not. A gap begins a new run at one. Existing dated profiles migrate to
one known completion, without inventing older history. Consecutive days are
labelled explicitly in the menu, not appended as a bare number beside the rank.
The compact rank line retains its experience title and the skill emblem stays
beside the player name. The series has no reward multiplier or missed-day warning; prior XP and unlocked accounts
are retained. Rank palettes, 64-step advancement and daily XP payouts are unchanged.

## Sound and background music

Fresh/unset Android-app preferences enable sound and vibration; web preferences
remain opt-in. An explicit stored boolean always takes precedence, including older
saved off settings. Effective defaults and later setting changes use the existing
`iqj-sun-decisions-v5` preferences, separate from profile/rating storage. Rhythm,
untimed mode and the other options keep their existing persistence.

The Sound & music switch controls both pulse effects and the quiet, looping
`audio/lunar.mp3` track. It uses `preload=none` and starts only after a deliberate
normal-game gesture. Every tutorial is music-free, even when entered from a
playing circle. Menus/profile, pause, hidden/blurred pages, native `iqj:save` and
navigation stop background playback. Resume requires the normal game gesture;
blocked playback is handled without a retry loop. The Android activity already
pauses HTML audio on lifecycle transitions; no new native permission/bridge is
needed. The track is copied with the audio directory on the next explicit APK
build, not during an ordinary web update.

## Consequences before results

Per-hit canvas feedback shows a pressure wave, light from direct support, and
which Jivas held or fell. A short impact scene precedes the next decision window.
At the final result, a distinct **collapse** draws forms inward and darkens the
center; an **explosion** compresses, then opens into rays, particles and an expanding
shock front. The result card remains hidden until the scene ends. An opening does
not visually force already merged Jivas to return: the common passage and each
personal path remain distinct.

Rendering uses one native 2D canvas, capped at device pixel ratio 2, with no added
assets or libraries. It is hidden outside scenes. OS reduced-motion preference
uses a brief static dark/light scene instead of motion. Scene duration does not
change the numerical outcome or reserve cost.

## Teaching, tasks and persistence

The first lesson presents two Jivas and one support slot, initially empty. One
Jiva holds itself (Shakti 3, Kashaya 1); the other needs help (Shakti 1, Kashaya 2).
The player must choose the latter. Choosing the already safe Jiva fails; leaving
the choice empty cannot execute. The lesson is a radio choice, so tapping the
other Jiva changes the selection directly. Threads are disabled in this lesson.
Its optional demonstration does not grant progress or experience. A failed first
lesson shows the deficient Jiva falling while the other remains, not a false
claim that every participant collapsed.

Lessons 2–3 introduce refundable drafts and exact group arithmetic. Lesson 4
begins with a committed, harmful link: cutting burns it, but losing one Jiva rather
than two meets its explicit 2/3 goal. Lesson 5 combines resource management with a decision clock. Hints propose one next edit, never make it automatically.
`teachingPlan` is restricted to at most five Jivas. Math completion requires safe
groups; resource generation is covered in the rules rather than a separate lesson.

Saved progress uses `economyTutorial:2`; the removed generation lesson maps to progress through lesson four, while a
completed old sixth lesson remains completed as lesson five. Names, XP, options
and daily claims are retained.

Daily uses the local calendar and eight Jivas, independent of progress. Another
free circle varies its seed and configuration according to the challenge rating.
Codes are validated UTF-8 base64url JSON. Current v8 codes include adaptive
renewal when applicable; v6/v7 inputs normalize to current rules. Earlier
incompatible codes are rejected.

`iqj-sun-decisions-v5` stores options, lesson progress and accounts, not an ongoing
session. It can migrate lesson/progress data from `iqj-sun-tap-v4`, but never maps
the former reaction setting into an enabled rhythm option. The latter is false
unless explicitly saved as true. Old namespaces are not erased.

Only canonical treatise Return unlocks the eclipse invitation. Story Return does
not; direct game URLs work. The treatise loads no game engine. Android packages
only `game.html` and its current local assets on the next explicit build. Never
build an APK during an ordinary site rebuild. An asset preview may use
`./android/update.sh --prepare-only --offline --output-dir /tmp/...`.

## Local identity and slow experience

A profile has a random local identifier, an optional name (24 Unicode code points),
experience, completed circles, a daily completion date and recent award receipts.
No account, network call, ranking service or gameplay stat bonus is introduced.

There are **64 ranks**: eight image families with eight Roman-numbered steps.
Siddha and Emperor are not rank rewards. To advance from zero-based rank `i`, the
next step costs `100 + 20*i + 2*i*i` experience. The first promotion costs 100;
the last rank begins at 208110. Rank names record game experience, not spiritual
certification, and do not change Jiva strength or puzzle generation.

A standard six-hit victory gives 7 experience; retaining everyone gives 8.
Defeats give zero XP while still updating applicable mastery loss sequences. Short shared tasks give proportionally
less (at least 1). A first successful teaching lesson gives 1 once, never on failed
attempts or repeat practice. Every new attempt has a random receipt ID; repeated
finish callbacks cannot award it again. Only the last 16 receipt IDs are retained,
so the record stays well below the cookie size limit.

The **daily circle pays exactly 50 XP for the first victory on a local date**.
Defeats pay zero daily XP and leave the same seeded task available for unlimited
retries. Each distinct daily defeat updates the mastery loss sequence, even in
untimed mode or at a different current difficulty level. Two losses lower current
difficulty as usual; confirmed mastery and existing XP remain. Daily victories do
not promote mastery through repeated baseline play. A claimed victory locks the
date atomically, including across tabs; duplicate callbacks do not count as new
losses or grant another reward. The defeat result offers Retry daily circle.
An unfinished task may be restarted before completion. Shared codes loaded through
the sandbox remain normal tasks, even with a `daily:` seed. Earlier dates cannot
be reclaimed by moving the clock backwards. This is local-device policy, not a
server-verified anti-cheat or cross-device identity system.

Award and name updates reread the latest record within a transaction. Web Locks
serialize same-origin tabs when available; the per-page queue also serializes
local operations. Daily reward and its claimed date are one write. A later tab
that finishes the same day receives no second reward. Refreshing after a claimed
daily opens a normal circle rather than leaving an uninitialised field.

On the public site the profile is one first-party cookie, `iqj_jiva_profile`, with
Path=/, SameSite=Lax, Secure on HTTPS and a rolling one-year lifetime. On the exact
Android app origin it uses `iqj-jiva-profile-v1` in the existing private WebView
DOM storage. `ReaderActivity` already enables this storage at a stable packaged
HTTPS origin, so no JavaScript bridge, external-file access or permission is added.
Both survive a normal reload; Android app updates preserve that origin and package.
Removing browser/site data or app data removes this local profile. There is no
cloud synchronization. When persistence is blocked the game remains playable and
the profile dialog reports that only session memory is available.

The storage/rule adapter and pure reward functions live in
`js/black-sun-profile.js`; source references:
[Android DOM storage](https://developer.android.com/reference/android/webkit/WebSettings#setDomStorageEnabled(boolean)),
[cookie API](https://developer.mozilla.org/en-US/docs/Web/API/Document/cookie),
[Web Locks](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API).

## Validation

```
node tests/black-sun-threads.test.cjs
node tests/black-sun-profile.test.cjs
node tests/black-sun-challenge.test.cjs
node tests/black-sun-world.test.cjs
node tests/black-sun-audio.test.cjs
node --check js/black-sun.js
python3 tools/check_web.py
# Optional: Node global WebSocket and local Chrome (CHROME_BIN override)
node tests/black-sun-browser.cjs
```

Check removal of the retired page; Jiva/Shakti/Kashaya wording in RU/EN; rhythm off
on a clean profile and v4 migration; capacities and third-support rejection;
24/40-second policy; actual expiry, early commit, pause and untimed planning;
no lost decision time during feedback; optional rhythm; hidden result cards until
opening/closure completes; reduced motion; phone portrait/landscape field bounds;
full normal-circle resource accounting and offline packaging.

## Difficult returns from the center

Normal circles continue below the puzzle target while a return is still
possible. An optimistic bound ends a lost circle once even two-turn returns
cannot recover the missing count before the deadline, or fewer than two donors
remain. An active first donation counts toward the bound; it is not an exact
solver and never rejects a position merely because its plan is hard. The HUD then exposes a return action with a paused, keyboard-accessible
target dialog. Tutorials never offer it. Arming requires a merged target, two
living Jivas and at least two remaining turns. Canceling or changing target clears
progress; reselecting the same target preserves it.

Two consecutive pulses must each have a connected donor component of at least
two living Jivas, containing every supported Jiva and using every available
support slot. Its surplus must reach `2 * supportSlots + floor(target.strength / 3)
+ priorReturns`. The donating component can change between pulses; donations spend the full
configured support-slot count from stock and suppress income from that component. Failure resets
progress to zero. Ordinary failures elsewhere still resolve: a rescue cannot
shield the rest of the circle. A successful target returns with one fall already
recorded; one more deficient pulse absorbs it again. Further returns cost more,
no turns are added, and the return adds no separate XP or rating reward.

`requestReturn`, `rescueCost` and pulse resolution are pure. Forecasts include
returns, while the counterfactual ghost never arms one. A legal baseline example
(`return-new:0`, two unsupported pulses with its initial witness links) starts below goal with five outside
and can reach six again after two full donations. This establishes a real chance,
not a guarantee that every lost position remains solvable.
