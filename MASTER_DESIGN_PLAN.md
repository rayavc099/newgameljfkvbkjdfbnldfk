# SlotBrawl — Master Design Plan

**Document status:** Product and production design plan; not a claim that the described online game is implemented.
**Evidence snapshot:** 2026-12-01.
**Repository:** `rayavc099/newgameljfkvbkjdfbnldfk`; the browser prototype and this product plan are separate scopes.
**Primary mechanical reference:** Slotbound, used to study a slot-driven unit-generation and absorption/evolution loop, not as a template for its entire game.
**Source ledger:** [`research/17-competitive-source-audit.md`](research/17-competitive-source-audit.md), reconciled at 102 complete, relevant, canonical-deduplicated URLs.
**Validated word count:** see the final validation block and `python tools/count_plan_words.py`. The lexical body count includes visible prose, table content, and headings while excluding code fences, URL destinations, source citation IDs, standalone numeric tokens, and Markdown formatting. The **40,000-word minimum is met** without repeated boilerplate.

> **Truth boundary.** “Product target” means the brief for the game the team intends to make. “Prototype” means behavior visible in repository code or a specifically cited local test. A proposal in this document is not an implementation, a validated design, a market fact, a promise about an Android build, or a human-research result. Every unresolved value remains **TBD** until it is decided and tested. Historical numbers in `DESIGN.md` and the research notes are not silently promoted into requirements.

---

## 0. How to use this document

This is the long-form design authority for turning the current SlotBrawl prototype into a credible product proposal and, later, a buildable game. It is intentionally written as a decision framework, not as a fictional feature list. A reader should be able to tell what has been requested, what the repository currently does, what the evidence supports, what is merely a hypothesis, what must be tested, and what cannot responsibly be promised yet.

The document is organized from product intent through experience, rules, fairness, progression, technology, validation, operations, and release gates. It is not a replacement for the source ledger, code, test reports, legal review, security review, or a production task tracker. The smaller research files under `research/` retain methods and details that would otherwise be duplicated here. When a statement is more specific in a cited evidence file, that file is the place to inspect the procedure and limitations.

### 0.1 Status vocabulary

Use the following terms consistently in planning, reviews, issue trackers, and future release notes.

- **Brief requirement:** a product-level request explicitly present in the project brief. For this game, the central requirements are an online one-versus-one duel, simultaneous hidden planning, a slot-driven mechanic with controllable luck, permanent progression, Level-informed matchmaking with a bot fallback, a cartoon visual direction, and an Android target. The brief does not define the final ruleset, screen design, economy, rating ladder, payment model, or implementation architecture.
- **Repository fact:** something verified in tracked source or a reproducible local test. It is scoped to the checkout and build tested; it does not imply deployment to production or player acceptance.
- **Source observation:** something stated by a first-party page, observed in a fetched source, or recorded in a complete URL entry. The source's limitations remain attached to the observation.
- **Research finding:** a result from a distinct empirical publication. A publication can be complete at the URL level while only its abstract is available; that distinction must be retained. Research about another game or population does not validate SlotBrawl.
- **Design hypothesis:** a plausible proposal that needs comparison or testing. A hypothesis is not a product requirement until the owner decides it and its dependencies are satisfied.
- **Decision:** a recorded choice made by the product owner after scope, evidence, trade-offs, and implementation implications have been considered. No decision should be inferred merely because a draft contains a table or a number.
- **TBD:** a material design or engineering question that has not been answered. A TBD should have a next action or a reason it is intentionally deferred; it is not permission to make an untracked guess.
- **Acceptance criterion:** an observable pass/fail condition for a specific test or release gate. “Feels polished,” “is fair,” and “runs smoothly” are not adequate acceptance criteria until translated into an evaluation method and threshold.

### 0.2 Evidence and citation conventions

`[S#]` refers to a numbered source record in `research/SOURCES.md`. `[M#]` refers to a local measurement or engineering observation in that file. `[C#]` refers to a limited visual observation. `research/17-competitive-source-audit.md` is the controlling audit for the exact hard-count set, evidence class, completion status, canonical deduplication, and limits. A citation shows where an assertion came from; it does not make the assertion stronger than the source itself.

The audit contains 102 complete, relevant, unique URL records as of the 2026-12-01 snapshot. Within the research subset there are 20 distinct primary empirical publications, two evidence reviews (one systematic review/meta-analysis), and one simulation/method preprint. Those are separate quantities. Accessibility standards, vendor guides, product pages, patch notes, reviews, and simulation papers are not silently counted as participant studies. There are **zero direct human studies of the SlotBrawl prototype**. The source-count gate is met; product validation is not.

Claims based on publisher abstracts are labelled as abstract-level. WAI Understanding pages are technical guidance, not an audit of our interface. Product-store copy is evidence of what a publisher says it offers, not evidence that players prefer it. Patch notes are evidence of a reported change, not proof of impact. Simulator output is evidence about the simulator's implementation and assumptions, not observed player behavior.

### 0.3 Document change control

When this plan changes, record the date, the section changed, whether the change affects the brief or only a hypothesis, and which evidence or decision caused it. Keep these classes distinguishable:

1. **Editorial correction:** wording, citation, or organization changes without changing the game.
2. **Clarification:** a current requirement is made less ambiguous without expanding scope.
3. **Design decision:** an open mechanic, UX, or policy question is closed.
4. **Scope change:** a new product capability, platform, audience, payment model, or competitive mode is added or removed.
5. **Implementation change:** repository behavior changes and should be verified against code and tests.
6. **Evidence change:** new or corrected source observations, research synthesis, or local measurements are registered.

Any change to hidden planning, RNG, player power, matchmaking, or rewards should trigger a fairness review. Any change to data collection, account identity, payments, chat, or user-generated content should trigger a privacy, safety, and legal review before implementation. A change to the product brief requires explicit approval; it must not be smuggled in as a technical detail.

---

## 1. Executive summary

SlotBrawl is intended to be a competitive, short-session, online one-versus-one game in which each player makes consequential decisions during a shared planning phase without seeing the opponent's plan. A three-by-three slot-like generator produces tactical outputs. The player should be able to convert randomness into choices rather than merely watch a random result: for example, a result may create a unit, a duplicate may be consumed to improve another unit, a resource may support a later decision, or a limited control action may modify a result. The exact available options, their costs, the role of the board, the number of rounds, the win condition, and the probability table are not yet locked.

After both players lock their plans, the intended product reveals and resolves the duel in a legible way. The dramatic event is not just that one side wins; the player should be able to understand how the plan, generated outputs, placement, unit roles, and interactions led to that outcome. Permanent progression and Level-informed matchmaking are part of the product brief. A bot is intended as a fallback when an appropriate human opponent cannot be found, but the bot must be disclosed honestly and must not secretly receive different odds or resources. The long-term target platform includes Android. The present implementation is browser-first and local; it is not an online service or an Android release.

The closest mechanical reference is Slotbound. Its official pages and an independent editorial source describe a single-player loop involving a three-by-three slot machine, line outcomes, unit summoning, absorption/evolution, and layered synergies [S11][S12][S201]. It is a reference for the conversion of random symbols into tactical units and for the relationship between a slot interface and a battlefield. It is not evidence that its solo PvE structure, economy, probability table, visual art, pricing, or progression should be copied. Other games in the audit illuminate one bounded subsystem at a time; they do not replace the user's brief.

The most important design risk is the balance between uncertainty and agency. If the slot outcome decides too much, players may feel that the duel was arbitrary. If controls erase uncertainty, the slot becomes decorative or a deterministic puzzle with a random animation. The plan therefore treats “controllable luck” as a measurable design problem: identify what each player can know before choosing, what choices are available after a result, what changes are symmetric, what information is hidden until lock, and how the resulting decision affects match outcomes. Fairness is not one number. Competitive integrity, perceived fairness, outcome balance, skill expression, queue time, clarity, and retention must be evaluated separately.

The current prototype is a useful local test bed, but it also contains important known limitations. Its slot code defines a three-by-three grid, ten symbols, raw weights totaling 105, and eight paths. The generator retries up to forty times to obtain a winning line and then falls back; the distribution of accepted grids therefore differs from a simple independent sample from the raw weights. `tools/slotsim.mjs` uses a fixed seed and 200,000 generated grids to inspect line outcomes, not full duel outcomes or a complete economy. The prototype uses local randomness, has incomplete Nudge and RISK action-state behavior, permits spell actions in resolve, and has two between-round upgrades whose effects are reset before the next planning phase. These are not small balance details; they affect whether a prototype result is meaningful. They must be resolved before the code is used to claim fairness or to serve as an online ruleset [research/02-math-model.md].

The planning baseline is therefore:

- preserve the product brief while keeping all unapproved details open;
- audit and repair the local ruleset before treating its output as a design baseline;
- build a full-grid and full-duel simulator that reports uncertainty and seat effects;
- prototype alternatives for meaningful use of random outputs and hidden simultaneous planning;
- observe human play before making usability, fairness, retention, or enjoyment claims;
- design the online service around an authoritative, versioned ruleset only after the local resolution model is deterministic and replayable;
- keep paid advantage out of ranked competitive power unless the owner explicitly changes the fairness brief and the resulting risks are reviewed;
- target Android without claiming a package, device matrix, or performance budget that has not been built and tested.

The source audit's 102 complete URL records meet the minimum source-volume gate for this document. That does not complete the plan itself. The document remains a design proposal until decisions are made, code is built, tests pass, human studies are run, and release claims are supported by current evidence.

### 1.1 Product statement

**Working product statement:** SlotBrawl is an online one-versus-one strategy duel where two players privately shape a slot-generated battle plan, then watch those plans resolve and learn why the outcome happened. Skill should come from reading state, allocating limited opportunities, turning inconvenient results into useful alternatives, building a coherent tactical formation, and adapting to a changing opponent—not from clicking faster than the other player.

This sentence is a statement of intent, not evidence that the current prototype delivers those properties. The phrases “privately,” “skill,” “coherent,” and “learn why” each require explicit rules and tests. The word “online” refers to the product target; the repository presently supports local browser play against a bot. “Slot-generated” identifies the central mechanic; it does not imply wagering, cash-out, casino RTP, or paid loot boxes.

### 1.2 The core product tension

A traditional slot machine presents a random output and asks the player to accept it. A competitive strategy game invites the player to make choices, anticipate an opponent, and attribute results to decisions. SlotBrawl deliberately sits between those models. The planning problem is not simply “which unit is strongest?” It is how to take a noisy generated output and allocate a limited tactical budget under uncertainty, with an opponent doing the same thing unseen.

The design must avoid two opposite failure modes. In the first, the randomizer overwhelms skill: players cannot tell which choices mattered, and a victory is attributed to luck alone. In the second, mitigation is so strong that outcomes become predetermined: players solve a static resource puzzle, and the slot is only spectacle. A successful middle ground cannot be chosen by slogan. It must be specified as a set of rules, measured by simulation, and tested with players who are not already familiar with the prototype.

### 1.3 Product success is not a single KPI

A successful product would need acceptable performance across several dimensions: players can learn what actions do; matches are explainable; both sides have a credible chance under comparable skill and rules; planning creates meaningful decisions; queues do not make the intended online experience unusable; crashes and desynchronization are controlled; progression does not undermine competitive integrity; and players choose to return. No evidence in this repository currently proves any of those user outcomes. Market benchmarks in the source files are contextual references, not goals for SlotBrawl. Retention, session length, conversion, monetization, average queue time, win-rate thresholds, and audience size remain TBD until definitions, cohorts, and tests exist [research/01-benchmarks.md][research/03-matchmaking.md].

---

## 2. Product brief, scope, and boundaries

### 2.1 The brief as received

The product brief asks for a game with the following characteristics:

1. **Online 1v1 competition.** The target experience is a duel between two actual players, not a solo campaign or a local-only match.
2. **Simultaneous, hidden planning.** Both players make plans during the same phase without seeing each other's private actions. Their plans are then locked and revealed according to a clear rule.
3. **A slot-like randomizer with controllable luck.** A three-by-three slot concept is the central mechanical reference. Random output should feed strategic action, and the player should have some meaningful ability to influence or use outcomes. Exact odds, number of lines, symbols, and mitigation tools are not specified by the brief.
4. **Permanent progression.** An account-level or out-of-match progression system is part of the requested product direction. The scope, reward cadence, power effects, reset policy, and relationship to competitive modes are not yet specified.
5. **Level-informed matchmaking with bot fallback.** Player Level must inform matching in some way. If a suitable human opponent is unavailable, a bot can serve as a fallback. “Level-based” does not yet say whether Level is a strict gate, a soft preference, or one component of a wider model. The bot timing, opt-in behavior, and disclosure still need decisions.
6. **A cartoon visual direction.** The desired product should not be mistaken for the current code's temporary art direction or for Slotbound's pixel art. Specific character silhouettes, palette, animation language, and technical budgets are not yet approved.
7. **Android as a target platform.** A native or packaged Android experience is wanted. This does not mean an Android build exists or that portrait, landscape, controls, compatibility, or store requirements are settled.

This brief is the source of product direction. Competitive pages, vendor docs, and research papers can inform how to explore it, but they cannot override it. Where a requirement remains broad, the plan records alternatives and tests rather than inventing a final design.

### 2.2 Product target versus repository prototype

| Dimension | Product target from the brief | What the current repository demonstrates | What must not be claimed |
|---|---|---|---|
| Opponent | Online human 1v1, with an explicitly disclosed bot fallback when appropriate | Local browser play against a local bot; a client transport boundary and UI hooks exist, but there is no matchmaking or authoritative server | “Live PvP,” production queue, account service, skill model, bot queue policy, or reliable online match persistence |
| Planning | Simultaneous and hidden until lock/reveal | A local planning phase with local bot behavior; no proof that two clients have synchronized hidden plans | Server-enforced secrecy, simultaneous lock guarantees, anti-cheat, or network fairness |
| Randomizer | Slot-like three-by-three system in which luck can be influenced or converted into decisions | A local 3×3 generator with 10 symbol types, eight paths, raw weights totaling 105, retries/fallback, local randomness, Nudge/RISK/spell actions | A final product probability table, independent reel model, disclosed odds, full-economy balance, or fair online RNG |
| Match structure | 1v1 game; exact length and victory conditions not stated in brief | Three local rounds, planning timer of 35 seconds and resolve cap of 16 seconds; local end conditions in code | That three rounds, these timers, or the local victory condition are approved product requirements |
| Battlefield | A tactical contest whose final rules are TBD | Each side has a 4×5 placement board in the current prototype and local auto-combat | That this board geometry, unit roster, combat formula, or action timing is final |
| Progression | Permanent progression is requested | Local account-like upgrades, heroes, cosmetic choices, and `localStorage` persistence exist in the browser experience | A persistent account backend, cloud saves, seasonal ladder, economy balance, or a production progression service |
| Matchmaking | Level must inform matching; bot fallback is requested | The repository contains an online UI/transport seam and local bot behavior; no functioning production queue | A deployed matchmaking service, MMR, Level band, wait-time SLA, or bot skill calibration |
| Platform | Android is a target | A browser-first Three.js/Vite application builds to static files in `docs/`; headless tests have exercised selected web flows | An APK/AAB, Play Store submission, physical-device compatibility, Android performance, or accessibility conformance |
| Commerce | No monetization model is specified by the brief | A mock store UI and checkout event boundary exist; no payment provider or server-side wallet is connected | A real purchase, price point, conversion rate, revenue forecast, or secure currency issuance |
| Research | Design should be grounded in a source-led process | The audit has 102 complete, relevant URL records and local engineering checks; no human playtest of SlotBrawl has occurred | That 20 external publications validate the product or that headless tests are a player study |

The repository README, `DESIGN.md`, and research files record additional detail about the implementation. Their values should be checked against source code and tests whenever code changes. This table is the governing boundary for this plan; if the product evolves, revise the brief and table together.

### 2.3 Product scope: included, deferred, excluded, and undecided

**Included in product intent:** the hidden simultaneous-planning duel; slot-driven tactical generation; meaningful mitigation or conversion of random results; permanent progression; Level-informed opponent search; bot fallback; cartoon art; Android target. These are the reason the game exists.

**Required enabling work but not yet part of the validated product:** a deterministic battle ruleset; a server-authoritative result model; a complete simulator; account identity and persistence; a queue policy; bot decision rules; a secure reward model; privacy and analytics design; Android packaging and physical-device testing. These are necessary if the online and Android brief is to become a reliable product, but they have not been built merely because they appear here.

**Deferred until the base duel is proven:** ranked seasons, clans, guilds, chat, friend invites, live tournaments, battle passes, daily missions, broad social systems, user-generated content, cross-platform play, esports modes, and an ongoing content schedule. Some may be attractive later; none is established as necessary by the brief or current evidence. Each introduces additional design, engineering, safety, moderation, privacy, and operational costs.

**Out of scope unless the owner changes the brief:** copying Slotbound's full PvE campaign; real-money gambling, cash-out, or wagering; selling competitive odds or combat power; making the primary duel depend on reaction-time input during a locked resolve; and representing a bot as a human. These are explicit planning boundaries rather than claims that every jurisdiction or store policy has been legally analyzed.

### 2.4 Important non-decisions

The following choices are not yet made: match length; number of rounds; whether the planning phase is timer-based in the final product; whether the player can act during resolve; slot weights; line geometry; symbol roster; number and cost of nudges; whether duplicate outputs can be saved, absorbed, sold, or converted; unit roster and roles; combat pathing; rank/ladder; exact use of Level; whether an internal skill rating is needed; bot timeout; revenue model; final game orientation; account and privacy design; and which network stack or hosting service to use.

A proposal can be explored without being approved. A mock-up can communicate an alternative without constituting a decision. A code constant can describe the prototype without becoming a product rule. This plan labels these distinctions repeatedly because several historical design drafts used concrete values such as damage, cost, cooldown, timer, frame budget, retention goal, or season cadence that were never supported by tests. Those values are not silently carried forward.

### 2.5 Product principles and decision precedence

When product, reference material, implementation, and a research paper appear to disagree, use this precedence:

1. the explicit product brief determines the intended identity;
2. the current ruleset decision log, once approved, determines game behavior;
3. repository code and tests determine what the prototype presently does;
4. primary sources establish only the facts they directly report;
5. empirical research informs hypotheses within its sampled population and game context;
6. secondary competitor pages, reviews, and vendor guides provide bounded analogies;
7. unverified catalog rows, images, marketing claims, and historical drafts do not establish requirements.

This precedence does not mean that a brief is immune to design critique. It means a researcher cannot replace the requested game with the game they happen to know best. If an explicit requirement seems infeasible or harmful, present the risk and alternatives to the owner, then record an approved scope change.

---

## 3. Player promise, audience hypotheses, and research posture

### 3.1 Player promise

The player-facing promise should be simple enough to understand before entering a match: make a hidden plan, use the slot's outputs intelligently, reveal both plans, and watch the outcome. The game should reward preparation and interpretation without disguising chance. The experience should make a player feel that they had choices even when an individual roll was unfavorable, and it should let them see how those choices mattered.

That promise is not the same as promising that skill always beats luck, that two opponents always have equal power, that every result is predictable, or that every loss has one obvious cause. Those claims require a ruleset and empirical validation. The intended experience should communicate the actual degree of uncertainty rather than use marketing words such as “skill-based” as a substitute for probability disclosure or outcome analysis.

The player's basic mental model should be learnable: the slot creates specific resources or units; the player has a limited set of ways to react; the chosen formation influences the automated contest; the opponent cannot see the plan until the agreed reveal point; the battle report uses actual events, not an invented explanation. If a system breaks that model, the UI must explain it before it changes a result.

### 3.2 Audience is an open research question

The likely audience may include players who enjoy auto-battlers, tactical planning, slot-like symbol systems, collection/progression, or short competitive matches. These are audience hypotheses, not researched segments. The current source corpus does not estimate the size of a market for SlotBrawl, the players' willingness to play on Android, the effect of the “slot” name on acquisition, or the preference between synchronous hidden planning and asynchronous play. The game should not be positioned by combining several adjacent genre labels and treating that as a validated audience definition.

The product should be tested with people whose experience differs meaningfully. A first-time player who has never played an auto-battler may need different explanations than a competitive strategy player. A mobile-first player may interpret touch targets, timing, and session interruption differently from a desktop player. A player who associates slot mechanics with gambling may have concerns distinct from someone who sees a purely tactical randomizer. A person who uses keyboard or assistive technology may interact with the same planning loop differently. These differences are reasons to stratify research, not assumptions about what a particular demographic wants.

No target age, country, language, monetization audience, or device class is established in the repository. Those decisions should be made with product, platform, safety, legal, and distribution constraints in view. The plan does not invent a market size, acquisition cost, buyer persona, average session, or willingness-to-pay estimate.

### 3.3 Personas as test lenses, not demographic claims

For early usability sessions, use task lenses rather than stereotyped persona biographies. A participant may be tested as a “new player” when given no prior instructions, as a “systems reader” when asked to compare two outputs, as a “mobile operator” when using touch in landscape and portrait, or as a “competitive observer” when asked to explain an outcome from a battle report. These labels describe the test task; they do not claim to represent a validated market segment.

Each session should record prior familiarity with strategy games, auto-battlers, slot-like games, online duels, and mobile controls where participants consent to that information. Researchers should not overinterpret a small convenience sample. A few sessions can expose unclear copy, missed feedback, or severe task blockers. They cannot estimate retention, fairness across a population, monetization, or rank distribution.

### 3.4 Evidence synthesis: what the source corpus can and cannot do

The research audit is intentionally mixed. It contains first-party game pages and patches, independent editorial material, technical standards, vendor documentation, empirical publications, reviews, a simulation paper, and local QA records. The total of 102 URLs is an auditable source-volume measure. It is not an effect size, a count of competitors, a count of independent studies, or proof of user acceptance.

The 20 distinct primary empirical publications include studies that ask different questions and use different designs. They cover random rewards and perceived fairness, player beliefs about luck, preferences expressed in online posts, match balancing, perceived versus behavioral effects of draws, visual embellishment, agency, tutorials, and retention in other games. Some are abstract-only at the publisher page. Some are observational, small-sample, genre-specific, or use games unrelated to PvP. The two evidence reviews synthesize other work rather than add two new primary experiments. The simulation preprint is not human research. Consequently, synthesis should prioritize transferable questions and methods, not claim an averaged “truth” about all video games.

Useful research guardrails include:

- distinguish a perception outcome from observed behavior, match outcome, or retention;
- distinguish a survey about randomness from a causal RNG intervention;
- distinguish a small interview study about agency from a broad player-population estimate;
- distinguish a tutorial's immediate fatigue or usefulness from learning, return behavior, or long-term retention;
- distinguish paid loot-box findings from free in-match tactical randomness;
- distinguish a review/meta-analysis from a new independent participant sample;
- treat product pages and patch notes as descriptions of a game, not evidence that its feature caused success;
- keep all external-game conclusions separate from claims about the SlotBrawl prototype.

The Swap Game study indicates that manipulated opportunities can influence perceived fairness in a deliberately low-skill setting; it should inspire fairness questions, not a PvP rule [S270]. A survey of 128 PUBG players concerns perceived randomness and luck, not causal match behavior, and its sample and an internal numerical inconsistency constrain use [S271]. The CRPG preference analysis examines 546 posts, not a representative trial of live versus turn-based SlotBrawl [S272]. The one-versus-one FPS balancing experiment is a bounded example rather than a universal matching policy [S273]. The preregistered N=309 study distinguishes perceived balance from behavior [S274]. Studies of visual embellishment, game agency, and tutorial formats can help formulate UI and onboarding experiments but cannot forecast retention [S275][S276][S277][S278][S281]. The audio meta-analysis reports a context-dependent effect with a prediction interval that includes zero; it does not imply that music will increase return rate [S280]. The gesture-game review documents heterogeneous evaluation methods, not one threshold to adopt [S279].

### 3.5 Research plan before claims

The first human study should not try to answer every product question at once. Begin with moderated task-based sessions that assess whether participants can describe the phases, identify their own side, understand the slot output, use a mitigation option, lock a plan, and explain a result. The protocol should separate what the participant did from what they said. Researchers should record task success, visible hesitation, errors, recovery, questions, and a short explanation of confidence or perceived control. The number of participants and stopping rule are TBD based on the specific question and research capacity; a small formative study is not a statistically representative survey.

A subsequent comparison can test alternative mitigation models or explanations. The design must specify the exact variant, randomization, inclusion criteria, counterbalancing, outcome measures, and analysis before collecting confirmatory evidence. A result should report sample size, exclusions, task version, uncertainty, and null findings. Do not select only the metric that supports a preferred mechanic.

Fairness research should include both behavioral and perceptual outcomes. A player can lose often while still considering the system fair; a near-even win rate can feel manipulative if hidden rules alter outcomes. Ask participants to describe why the result occurred before showing an explanation, then compare their mental model with the event log. Do not use “fairness score” as a single number without a validated instrument and documented context. The studies in the source register give examples of separating perceptions, actions, and match conditions; they do not validate any SlotBrawl instrument [S270][S274][S276].

Research consent, data minimization, secure storage, retention periods, participant compensation, accessibility accommodations, and publication intent must be resolved before studies begin. This plan is not a consent form or ethics review. No human playtest of the current prototype is recorded at this snapshot date.

---

## 4. Design pillars, non-goals, and quality attributes

### 4.1 Pillar A — randomness creates a decision, not just an animation

The randomizer must be central to the game, but its role is to create a state that players interpret and act on. The design should ensure that every accepted output has an understandable tactical or economic meaning. “Every result is useful” should not mean every result is equally strong, nor should it guarantee a win. It means an output should not silently disappear, behave differently from its description, or create a dead end without a rule the player could know.

A player should be able to state what a spin can produce, which resources or constraints make it valuable, what they can do when they receive an awkward result, and what trade-off the mitigation imposes. The design can preserve uncertainty while exposing categories, costs, and relevant probabilities. If full odds are complex, the interface can explain them progressively, but it must not make a false claim of independent outcomes, uniform symbols, or a natural spin when the generator retries or applies a fallback.

**Design test:** present the same outcome in two contextual states that differ in board capacity or duplicate value. Ask what the player would do and why. If the correct answer is always obvious, the system may lack meaningful choice; if participants cannot identify any legal action, the output loop may be unclear; if a single option dominates across contexts, the choice may be illusory. The test should inspect both strategy and comprehension.

### 4.2 Pillar B — simultaneous planning protects the duel's core tension

The brief explicitly calls for simultaneous, hidden planning. The opponent's action should not leak through animations, public counters, network messages, or the ordering of reveal events before the lock condition is met. Each player needs a clear confirmation that their own plan is saved and a clear indication that the phase is waiting, without revealing the opponent's private information. At reveal, both plans should become visible according to one consistent rule.

The interface must make hidden information understandable. “Hidden” should not become “unexplained.” Before a player locks, they should know which actions are irrevocable, which may still be changed, whether the opponent can infer a choice from public state, and how timeout behaves. The result should be replayable from the authoritative match record. A disconnect must not silently turn a hidden plan into an opponent-visible advantage.

**Design test:** inspect network event logs and UI state while one client changes a plan and the other waits. Verify that the waiting player cannot see the change before the agreed reveal. Then verify both clients receive the same revealed plan and the same server-generated resolution. This is a future online test, not a property of the current local prototype.

### 4.3 Pillar C — the match explains itself

Players should see the connection between a generated symbol, a decision, a unit or resource, a placement, and a combat result. Explanation does not mean a wall of numbers. The primary feedback should answer “what happened?” and “what caused it?”; an optional detail panel can expose modifiers and event order. A result report must be derived from the same simulation log that produced the result, not reconstructed from UI state or a loosely synchronized client animation.

The plan does not assume that every player wants a complete combat log during play. Information should be layered: immediate combat cues, concise end-of-round summary, expandable detail, and an accessible text alternative. The interface should avoid implying a counter was available if it was locked, unaffordable, hidden, or not legal under the rules.

**Design test:** after a match, ask a participant to explain one important damage event and one important slot decision without coaching. Compare the explanation to the event log. The metric is not “players liked the animation”; the question is whether the visible explanation is sufficiently accurate for the task.

### 4.4 Pillar D — progression supports identity without selling the winner

Permanent progression is in the brief, but its exact role is not. Progression can unlock cosmetics, profile identity, collection records, alternate sidegrades, or new choices. If it grants direct power, the matchmaking and ranked model must account for that power or normalize it. A higher Account Level cannot be treated as proof of equivalent combat strength. A store mock-up is not a payment design or a justification for pay-to-win.

The progression system should make the difference between “more things to choose from” and “a stronger account” visible. If a new unlock creates a strategic option, players should understand it before entering a competitive match. If the option is excluded or normalized in ranked, the product should explain that too. The plan prefers competitive power parity as a design guardrail until an owner-approved alternative is justified.

### 4.5 Pillar E — mobile-first clarity without reflex dependence

Android is a target platform, while the prototype is browser-first and currently has a landscape gate. The product should be comfortable to use on a phone, readable on a small screen, respectful of system interruptions, and compatible with more than one input mechanism where feasible. Mobile-first does not mean making every control a tiny tap target, forcing a device orientation without a validated reason, or replacing strategy with reaction speed.

The planning timer may create urgency, but it should not require millisecond precision. Tap, keyboard, pointer, controller, and assistive input paths should have consistent state transitions. Touch-specific gestures should have alternatives unless they are essential. The WAI sources provide guidance for focus, target size, keyboard operation, dragging alternatives, pointer gestures, hover content, status messages, labels, error suggestions, and input mechanisms; they are references for QA, not proof of current compliance [S240][S261][S266][S269][S282][S283][S284][S285][S287][S293].

### 4.6 Explicit non-goals for the first validation slice

The first validation slice should not attempt to ship every feature in old design drafts. It is not a campaign, a giant hero roster, a 48-ability library, a season pass, a guild game, a creator platform, or an esports ladder. It does not need monetization in order to test whether the core duel makes sense. It should not use paid randomness, cash-out, or the language of financial gambling. It should not require players to click during the opponent's hidden plan. It should not claim an authoritative server before one exists.

The exact content required to make a valid test is TBD. A small coherent ruleset may be better than many placeholder units; this is a hypothesis to validate with playtests and simulator coverage, not a fixed content count. Every feature added to the first slice should have a question it answers or a critical dependency it unlocks.

---

## 5. Product experience map

### 5.1 High-level journey

The intended journey is: launch; understand the game; identify a hero or loadout if that choice remains in the final design; enter a Level-informed matchmaking flow; choose whether to continue waiting, accept a clearly identified bot fallback, or cancel; plan privately; spin and act within a shared planning window; lock; reveal; watch an explainable resolution; review result and progression; choose whether to rematch, adjust a build, or leave. Each step is a design target, not a confirmed implementation.

A player should never be surprised by a hidden transition that invalidates a plan. The system should tell the player when an action is pending, when it is committed, when a phase timer is nearing completion, and what will happen if they do nothing. The plan does not choose a timer duration. A countdown must not imply that an action can still be changed after the server has accepted a lock. If timeout auto-locks a partial plan, that rule must be communicated in onboarding and tested; if timeout forfeits, it must be communicated before queue entry and reviewed for disconnect fairness.

The experience is a loop rather than a menu tree. A player who loses should be able to understand the result and return to a meaningful next action without being forced into a purchase. A player who leaves a match should see the consequence of that action. A new player should not be pushed into competitive matchmaking before the control model is learnable. A returning player should be able to inspect what changed in a ruleset version or event without relying on a social media post.

### 5.2 Screen inventory as a working hypothesis

The existing research notes describe a conceptual 14-screen structure. That is an information-architecture hypothesis, not a locked scope. Candidate screens include Splash, Home, Characters, Upgrades, Shop (only if commerce is approved), Missions (only if the product needs them), Level/Progress, Matchmaking, Battle, Collection, Settings, Result, Tutorial, and an optional orientation prompt. The number should shrink or change if testing shows some screens are unnecessary or confusing [research/05-menu-ui.md].

A Home screen should make the primary action obvious and avoid burying competitive status among unrelated offers. A Character or Loadout screen should communicate the consequence of a choice and the difference between cosmetics and power. An Upgrades screen should show cost, before/after effect, prerequisites, permanence, and whether the effect applies in the chosen mode. A Shop must not appear as a live commerce surface until the payment flow, receipt verification, refund treatment, and currency ledger are designed and secured. A Matchmaking screen must show queue state, cancellation, bot disclosure, and any relevant search constraints. A Battle screen must keep the planning phase, slot, own resources, board, opponent-visible public information, timer, and lock status legible. A Result screen must be based on server-authenticated outcomes when online play exists.

Settings should expose audio, text, motion, input, language, and account controls appropriate to the feature scope. A tutorial should be reachable later, not only once at initial launch. A Collection page should exist only if there is a collection system worth browsing. A Missions page should exist only if missions are designed and have a clear relationship to the core loop. Optional screens should not be added merely to make the navigation look like a larger live-service game.

### 5.3 States are part of the interface

Every key screen needs normal, loading, empty, error, offline, retrying, disabled, pending, success, and confirmation states where applicable. A button that cannot be used should explain why when the explanation can be known. A network retry must not duplicate an action. A modal should return focus to its invoking control when closed. A modal with a mandatory choice should explain why dismissal is unavailable and retain an accessible path through the choices. Status changes that do not move focus should be announced programmatically; the WAI Status Messages guidance is a relevant checklist [S263].

The prototype's headless accessibility tests exercise a number of dialogs, keyboard paths, modal labels, focus trapping, and `aria` state. Those checks are useful evidence about a browser build, but they are not a screen-reader study, an Android TalkBack test, or a conformance declaration [M13][M14]. Future design must preserve that distinction.

## 6. Core loop and match structure

### 6.1 The loop as a player-facing contract

The high-level flow is a contract between the player and the game. The player chooses to enter an online duel. The game applies the stated Level-informed search and either presents a human opponent or offers the configured fallback. Both players enter a planning state with the information and actions that the ruleset allows. The slot produces an outcome under a versioned set of rules. Players make the legal choices available to them, arrange or otherwise commit their tactical plan, and lock it. Once the lock condition is satisfied, the game reveals the plans and resolves the contest. A concise result and a trustworthy progression update follow. The player may inspect the outcome, rematch, change an allowed loadout, or leave.

The product brief requires hidden simultaneous planning, but does not settle every detail of the sequence. In particular, it does not say whether a player may see their own random result before spending a mitigation, whether the opponent's public board is visible throughout planning, whether both players must finish before either resolves, whether a plan can be amended after a ready signal, or whether some outputs are generated before or after lock. Each choice affects fairness and latency. They must be recorded in the ruleset and UI, not left to implementation accident.

A player-facing contract should answer five questions at every transition:

1. **What state am I in?** The phase name and its purpose should be visible, not inferred from animation color alone.
2. **What information is public?** The player should know whether they can see their own draft, the opponent's public state, or any opponent action.
3. **What can I still change?** A locked action should look committed; a pending action should look pending.
4. **What happens if I wait?** Timeout behavior must be stated in advance and be consistent for both sides.
5. **What will happen next?** The UI should preview the next phase without revealing secret information.

The main game loop should be short enough to sustain attention but long enough for meaningful choices. We do not know its final duration. Market session-length statistics do not define match length; one generally reported session is not a target duration for a competitive duel [S5]. The prototype's 35-second plan phase and 16-second resolve cap are facts about current code, not approved product values. Any final timing should come from usability tests, latency simulation, content density, and interruption behavior, not from historical mockups.

### 6.2 Candidate match states

The state model below is a design scaffold. It describes boundaries that an eventual ruleset and server can implement; it does not assert that the current client has these states or guarantees.

| State | Player-visible purpose | Entry condition | Exit condition | Key invariant |
|---|---|---|---|---|
| `home` | Orient the player and expose the primary duel action | App is ready or a match ends | Player starts queue or opens another screen | No live match action is accepted from this state |
| `queue_search` | Find a suitable opponent using the approved Level policy | Valid queue request accepted | Match found, bot offer, cancellation, timeout, or error | The server reports the current queue status; repeated requests do not create duplicate tickets |
| `opponent_offer` | Let the player accept a clearly identified human/bot offer if the design uses an offer step | Human match candidate or bot fallback available | Accept, decline, continue search, or cancel | Bot identity and relevant constraints are not hidden |
| `pregame` | Confirm match identity, mode, loadout, ruleset, and readiness | Both sides have accepted the match | Both ready or pregame timeout policy fires | Neither client can edit a field the server has already committed |
| `planning` | Generate outputs and make hidden tactical choices | Round begins | Both lock or phase timeout policy fires | Opponent's private actions are not observable before reveal |
| `locked_wait` | Confirm that this player has committed while the other side finishes | This player locks | Both lock or the match takes the timeout path | Locked plan cannot be silently mutated by a stale UI or reconnect |
| `reveal` | Display both committed plans at the defined moment | Lock condition is satisfied | Reveal complete and deterministic resolution starts | The server reveals only what the ruleset says is revealable |
| `resolve` | Animate and explain the authoritative battle result | Revealed state is accepted by the resolver | Round end or match end | Presentation timing cannot alter combat outcomes |
| `intermission` | Show a round summary and any approved choice | Round ends and the match continues | Choice committed or timeout policy fires | Rewards and upgrade choices derive from the same server state |
| `match_result` | Explain final result and persist result/rewards | Match ends | Player navigates, rematches, or disconnects | Duplicate requests do not duplicate the result or currency |
| `recovering` | Rejoin or resolve a network interruption | A transient disconnect is detected | Resume, forfeit, bot takeover, or final error according to policy | The recovery policy is shared, versioned, and disclosed |
| `error` | Explain a nonrecoverable failure and offer safe next steps | Validation, server, or content error | Retry, return home, or support flow | A failure is not misreported as a competitive loss unless that policy is explicit |

The implementation must use explicit state names and legal transitions. A single `phase` string may be sufficient for a local prototype, but an online service needs to distinguish phase from connection state and from match result status. For example, a client can be in `planning` while its socket is `reconnecting`; those are not the same state. The server must reject actions that arrive outside their legal window, and the client should display that rejection without corrupting its local board.

### 6.3 Round phases and their unresolved semantics

A possible round has preparation, planning, lock, reveal, resolution, and intermission phases. The product owner must decide whether there is an explicit pregame phase each round, whether slot output is generated at the beginning or when an individual spin is requested, whether planning actions are sequential within one player's hidden plan, and what state persists between rounds. The current prototype's local plan and resolve flow is one implementation baseline, not a complete product ruleset.

**Preparation** should load the authoritative board state, current resources, remaining charges, legal action list, and rule version. Any random seed or outcome generation must be controlled by the server or by a trusted deterministic system selected after security review. The client may render a speculative animation, but it must not decide a competitive outcome that the server later accepts without validation.

**Planning** should expose the player's own options and whatever public opponent state the ruleset allows. The same action budget, phase deadline, and visibility rules apply to both sides. A player must be able to identify which actions are reversible, which consume a resource, and which commit a decision. If a slot result can be inspected before deciding whether to reroll or nudge, the UI should show the current outcome and remaining opportunities. If the rules instead require a choice before the spin, the interface should make that order clear.

**Lock** is a canonical moment, not merely a button animation. The server should receive an action identifier and phase version, validate the complete plan or the permitted partial plan, and return an acknowledgement that can safely be retried. A lock response should identify the plan version that was accepted. If a player edits an uncommitted action while an old request is in flight, the UI must not show one plan while the server simulates another.

**Reveal** needs a stable policy. Both plans might be shown at the same time, or their tactical effects might be revealed in a fixed sequence. The product brief favors simultaneous hidden planning but does not require one specific animation order. Whatever is selected, the ordering must not let the second-revealed player react to the first plan unless that reaction is an explicit ruleset feature. The source study distinguishing perception and behavior in balancing is a reminder that a visually symmetrical reveal is not by itself a fairness proof [S274].

**Resolve** should compute from the exact locked state. No client action should change the result after lock unless the ruleset intentionally includes a response window. The current prototype allows spells in both `plan` and `resolve`; this must be treated as a known prototype behavior, not as a fully automated product rule. If a response window is later approved, it needs a stated action budget and enough time for both sides; it must not depend on reaction speed.

**Intermission** can support a between-round choice if the final match includes rounds. It should show the relevant result before asking the player to commit a permanent or temporary upgrade. If an upgrade resets before the next round, that is a bug or a design choice that must be explicit; it cannot silently appear to be granted and then vanish. Current code has two upgrade choices that are reset before the next planning phase, so the rule and implementation need correction before that feature is used as evidence [research/02-math-model.md].

### 6.4 Timeout policy is a game rule

A timer is not just UI polish. It determines whether a player with limited dexterity, a slow connection, an interrupted phone, or a complex board gets to make a decision. Product-level timing is TBD. The owner should choose a timeout policy only after usability and queue tests. Candidate policies include automatic lock of the last valid plan, automatic lock of a conservative default, a reduced action set, or a loss/forfeit. Each has different fairness and interruption consequences. A default should not take an action the player did not understand, spend a currency without consent, or create a hidden strategic advantage.

Any auto-lock must be auditable. The result record should say whether the player manually locked or timed out. The client should warn before a deadline without making motion or color the only carrier of urgency. A server clock is authoritative; client clock drift and frame drops cannot extend one side's period relative to the other. If a device suspends the app, the player should recover into a clear state or face a previously disclosed consequence. “No response” should not be conflated with a deliberate strategic choice in analytics.

A simultaneous timer should be visible to both players and should be driven by the same server deadline. The product may choose a planning timer plus an additional grace period for network delivery, but neither duration is selected here. Testing should include fast, slow, and interrupted actions, screen rotation if supported, app backgrounding, and a player who does nothing. The acceptance criteria should verify that both players receive a consistent deadline and that the documented timeout path is followed.

### 6.5 Match end conditions and result semantics

The prototype currently ends after a local three-round structure or a crystal reaching zero; the README records an end condition based on the surviving crystal and a tie if HP is equal. These are implementation facts for that local flow, not product decisions. The product brief does not state whether the final match should end on destruction, rounds, a score, a draw, a concede, or a time limit. The ruleset must define all end conditions before a simulator can measure win rates.

A result should distinguish a competitive win, loss, draw, forfeit, timeout, disconnect, cancellation before match start, server abort, and invalid match. These categories should not be collapsed into a generic “loss” in the rating system. A cancelled queue should not affect match rating. An invalid result should have a controlled path for recovery or review. A bot match may be excluded from a competitive rating, included in a separate practice progression, or handled in another approved way; this is TBD.

The summary should explain the outcome using authoritative facts. It can show final objective health, important unit survival, decisive interactions, unused resources, and the selected action that influenced the result—only if those facts are recorded. It should not invent “you lost because you had too few defenders” unless the simulation can support that statement. The result may offer an expandable timeline for advanced players and an accessible concise summary for everyone. The source material on battle reports in Slotbound shows that developers can expose damage and shield provenance in their own product, but it does not prove which report format users prefer [S206].

### 6.6 Matchmaking entry is part of the loop

Because the brief requires Level to influence matching, matchmaking is a visible product system, not an invisible backend detail. Before queue entry, communicate the mode, expected opponent type if known, any search range that matters, and whether a bot can be offered. During queue, show the current state and preserve a simple cancellation path. After a bot offer, do not disguise the bot as a live human. The player should be able to choose whether to accept the fallback or continue looking, unless a later decision establishes a different policy and explains it.

Level is progression, not necessarily skill. It can correlate with familiarity, unlocked content, play history, or simply account age. The product must not assume those are identical. A hidden skill rating can be evaluated as a separate input if the owner approves it, but its introduction should be justified by a queue simulation and fairness review. Technical model descriptions such as Elo, Glicko, and TrueSkill are possible reference points, not selected algorithms [S223][S224].

The queue should not promise an exact wait time before the population data exists. A simulation should model online population by time zone, region, Level, player activity, and disconnect rates. It should compare search policies and bot offers. The design should separately report queue wait, outcome balance, player-reported fairness, rating calibration, match quality, and bot acceptance. One objective cannot silently substitute for another. Research using commercial game logs or a dynamic matchmaking model has substantial context and policy assumptions; it does not validate one policy for SlotBrawl [S253][S254].

### 6.7 Disconnect and recovery behaviors

A phone game must plan for interruption. Incoming calls, app suspension, Wi-Fi changes, battery-saving behavior, and transport failures can occur in any phase. The server should persist enough information to identify the match state and the accepted plan. The client should reauthenticate or resume through a safe token mechanism, fetch the authoritative state, and rebuild presentation from that state. It should not replay a purchase, duplicate a spin, or reapply a reward because a request was retried.

The product must choose what happens if only one player disconnects during planning, after lock, during reveal, during resolve, or after a result is committed. Bot takeover is one possible policy but should not give the connected player a surprise opponent strategy change. A disconnect grace period, default action, loss, cancellation, or server abort each has tradeoffs. No exact grace period or penalty is approved. The policy should be tested with paired clients, network interruption, duplicate messages, and reconnect from a cold app restart.

The player-facing copy should distinguish “your network is reconnecting,” “the server is resolving the match,” “the opponent disconnected,” and “the match could not be completed.” These messages require different support and rating outcomes. The system should preserve a match identifier and diagnostic code for support without exposing secrets or unnecessary personal data.

---

## 7. Slot system and random-output design

### 7.1 Why the slot is the core, not a theme skin

The slot system must affect strategy. If the slot is only a decorative random animation before a deterministic unit pick, it does not meet the product identity. If the player has no post-result option, the slot may dominate agency. If every roll can be replaced at negligible cost, the slot ceases to create meaningful uncertainty. The system therefore needs a defined relationship between generated symbols, valid lines, tactical yields, player resources, board capacity, and opponent state.

Slotbound is useful because its official and editorial descriptions support a three-by-three machine feeding a summoning and absorption/evolution loop, with additional synergy layers [S11][S12][S201]. Its public achievement records confirm that multiple lines and a Nudge/Shift action can occur, but they do not reveal all line geometry or probabilities [S202]. The product should not copy unknown rules from screenshots. The prototype's eight paths are known only as local implementation, not as the intended final design.

The slot design spec should be a versioned data structure rather than hidden arithmetic scattered through rendering code. At minimum it needs:

- a symbol registry with an ID, display name, role, rarity/class if used, output type, and legal states;
- a weight or reel-strip definition for each position, plus the random source and sampling method;
- a line or pattern registry defining every candidate path and any orientation constraints;
- matching and wildcard rules, including ambiguity resolution;
- result mapping from matched symbols to units, resources, status effects, or choices;
- capacity, overflow, and duplicate rules;
- mitigation actions with cost, timing, and eligibility;
- a ruleset version and test fixture set;
- an explanation string or structured description suitable for the UI and replay log.

The table itself is TBD. Ten symbol types and a total raw weight of 105 describe the prototype, not the product. Product design should choose the smallest set of symbols that can express distinct decisions, then validate whether players can recognize and compare those decisions. The final number of symbols, reels, lines, wildcards, and symbol categories must be stated explicitly. A symbol can have a strong visual identity while still being ambiguous in a small mobile display; color, shape, text, and animation should reinforce rather than contradict it.

### 7.2 Reels, grid, and outcome generation

The product must choose whether each reel is a weighted distribution, a strip of stops, an independently sampled cell, or a server-generated whole-grid outcome. These are not equivalent. A weighted distribution can create independent or conditional samples; reel strips can introduce adjacency and stop-position structure; whole-grid generation can enforce constraints such as at least one line. If constraints are applied after sampling, the final distribution changes. The UI must not describe one model while the code implements another.

The prototype samples symbols from a shared weighted pool and retries up to 40 times if it fails to find a winning line; if retrying does not produce one, it uses a fallback. The effective output is therefore not the raw independent distribution implied by the weights. If retries were unlimited, output would be conditioned on having at least one line; the finite retry cap plus fallback makes a different distribution. The raw per-cell weight `w/105` is not the probability of a symbol in the accepted final grid. That is a critical distinction for future odds communication, balancing, and unit tests [research/02-math-model.md].

The product should not adopt a guaranteed-line rule just because a prototype does. Two legitimate alternatives can be explored. One is natural sampling with a meaningful fallback choice when no line appears. Another is a guarantee that is openly disclosed and whose final distribution is measured. A third possibility is to allow no-line outcomes but convert them into another resource or choice. The design must specify whether the player sees the unmodified grid, whether the guarantee occurs before or after a visible animation, and how the server records it. A hidden retry that changes outcome statistics while the UI implies a natural roll risks trust even when no money is involved.

If the randomizer uses separate reels, testing should examine the joint distribution of complete grids and line intersections, not just individual symbol frequencies. If it uses a whole-grid generator, tests should inspect how often constraints activate and whether the generator becomes biased toward certain outcomes. Any fallback must be represented in simulation and analytics. The event log should include the ruleset version and the source of the final grid without revealing future random data before it is safe to disclose.

### 7.3 Line matching and overlapping patterns

Lines may overlap at cells. Their outcomes are therefore not necessarily independent. A single wildcard can complete more than one pattern, a single symbol can participate in several lines, and two different symbol interpretations can compete. The product must define whether all matching lines pay, whether a line is consumed after one match, whether a wildcard chooses the most valuable or first-listed interpretation, and whether multi-line outcomes are limited. These choices materially alter both the distribution and the player's incentive to nudge.

The prototype includes eight paths: three straight rows, two diagonals, and three stepped paths. It treats line outcomes using the local symbol rules and a tie-break based on object iteration order in one ambiguity case. That implicit iteration order is not an acceptable product rule. The final ruleset should state the tie-break directly, with deterministic tests for every ambiguous layout. If the rules intentionally allow multiple interpretations, the player should see the resolution chosen and understand the reason.

A payline is not necessarily a tactical unit. The prototype groups unit outcomes by type and may combine several line results into one bench entry with a star level; the simulator's “unit” label can therefore differ from the actual number of units settled into the board. Tests and dashboards should use separate names for: raw line count, line outcomes by symbol, tactical yield by type, unit entity count, and final board placements. Confusing these quantities leads to false claims about output rate and economy.

### 7.4 From symbol to tactical yield

Each completed grid should resolve into a structured tactical-yield vector. A useful starting model is:

```text
Y(g, s) = {
  units_by_role,
  duplicate_material,
  coins_or_generic_resources,
  temporary_buffs,
  board_slots_consumed,
  overflow_or_unusable_outputs,
  available_actions,
  estimated_power_delta
}
```

`g` is the grid and `s` is the pre-spin state. The same grid can have a different value in two states. A unit may be useful when there is an open slot and less useful when the board is full. A duplicate can be valuable if an evolution target exists. A resource may be valuable just before a choice but not at the end of a match. A temporary effect might counter the current opponent but be weak in a different matchup. The design should not equate identical symbol counts with identical tactical value.

Every outcome should have a clear fate. If a bench or board capacity is exceeded, the game should specify whether the player chooses an output to discard, converts it automatically, stores it, or receives no benefit. Automatic discard is easy to implement but can feel arbitrary if the order is hidden. Choice-based overflow adds agency but may increase cognitive load and phase time. Resource conversion is simple only if the conversion value is meaningful and transparent. These are variants to test.

The strategic value of a spin can be studied using expected value and variance, but expected value alone is not enough. Players may care about the worst-case outcome, streaks, the ability to recover, and whether an opponent can punish a particular result. A result with higher average strength can still feel worse if it creates a frequent no-choice state. Report means, quantiles, tail probability, and outcome availability, not only one average.

### 7.5 Agency tools and their costs

“Controllable luck” needs a written model of agency. Candidate tools include: choosing which reel or column to shift; locking one or more symbols; rerolling a result at a cost; deciding when to consume a duplicate; converting an unused result into a resource; holding an outcome for a later phase; or choosing between two generated tactical outcomes. These are design candidates, not approved mechanics. Each changes the probability distribution and may introduce new decision complexity.

An agency tool should have four documented properties: **when** it can be used; **what information** the player has when deciding; **what it costs** in time, currency, charge, future opportunity, or risk; and **what distribution** it induces. For example, a Nudge that rotates a visible column is not statistically equivalent to a reroll. A hold action preserves information but may affect future turns. A paid reroll changes resource balance. A limited free nudge can reduce frustration while also creating a dominant default. The tool must be tested against the complete outcome distribution and match state.

The source audit supports that luck, choice, perceived merit, and fairness are related questions but not interchangeable outcomes. Studies of manipulations in a skill-minimized game, survey beliefs about PUBG, and small agency studies can guide research instruments, but they cannot specify the correct number of nudges [S270][S271][S276]. The right choice is a product decision informed by simulation and human sessions.

### 7.6 Duplicate and low-value outcomes

Duplicates should create a visible decision rather than a hidden penalty. Possible uses include immediate summon, absorption into an existing unit, conversion to a resource, storage for a later choice, or a limited reroll. The player should understand what is lost by selecting one route. A duplicate should not be “useful” only because the design document says it is useful; simulation and playtests must show that multiple options are actually chosen in relevant states.

The product should define whether duplicates are interchangeable across role, rarity, element, or class. If only exact duplicates evolve a unit, the player needs a clear progress indicator. If any unit can be sacrificed to any other, the system may become generic. If certain combinations are required, the UI should show prerequisites before a player invests. The interface should preview before/after attributes and abilities using the same authoritative calculation as combat. Slotbound's absorption/evolution loop is a reference for the design question, not a rule we can infer for every class [S12][S202].

### 7.7 Odds communication and trust

The final product should provide an accessible explanation of the randomizer. Depending on the selected ruleset, this may include symbol frequencies, line rules, the effect of guarantees, the role of wildcards, the cost and effect of mitigation, and when the outcome becomes final. The interface should avoid presenting a raw weight as a final probability if retries, constraints, modifiers, or conditional selection change it.

For a simple independent cell model, probability can sometimes be calculated directly. For a line system with overlapping patterns and conditional retry, exact probabilities may require enumeration or simulation. If the resulting odds are too complex to explain, that is a design signal to simplify the system or disclose the relevant distribution more carefully. A player does not need to see every internal statistic in the main battle view, but must not be misled by a presentation that claims uniform chance where it does not exist.

Use plain language and examples. “This result is guaranteed after up to N attempts” is more honest than “random spin” if that is what the generator does. “This symbol appears with a different effective chance because of the current upgrade” should be visible before the upgrade is purchased. If the product later changes odds through a balance patch, version the rules and notify players before their next competitive match. A post-match audit record can show the exact ruleset and action history without exposing private data or future random seeds.

## 8. Probability, competitive fairness, and simulation

### 8.1 Fairness is a vector of questions

The word “fair” is too broad to serve as a rule or a test. The team should evaluate at least six distinct dimensions:

1. **Procedural parity:** both players face the same public rules, action budget, timing, and available choices for a given mode and ruleset.
2. **Outcome balance:** under controlled skill and state, neither seat receives an unexplained structural advantage. A near-even aggregate win rate is informative but does not by itself establish fair experience.
3. **Perceived fairness:** players can understand why an outcome occurred and do not believe the system secretly favors one side. Perception can diverge from actual outcome balance.
4. **Agency:** players have choices that meaningfully affect the plan. A larger action list does not necessarily create more agency if one action is always dominant or the interface conceals the consequences.
5. **Competitive integrity:** clients cannot change authoritative outcomes; the random source and action validation resist manipulation; ruleset versions are known.
6. **Access fairness:** controls, phase time, text, and recovery paths do not exclude a player for reasons unrelated to strategy without a clear product decision.

These dimensions can conflict. Extending the planning timer may improve accessibility but also increase match duration. Concealing a mechanic may preserve surprise but reduce comprehension. Increasing a mitigation option can raise agency and reduce variance while also making a particular resource more valuable. A matchmaking policy that reduces queue time can increase skill or Level disparity. The plan should show these trade-offs rather than compress them into “balance.”

Research in the audit supports the need to separate perceptions from behavior. A preregistered experiment with 309 participants reported a more balanced perception in a draw condition while objective balance changes did not change behavior in that test [S274]. Studies on game fairness, chance perception, and agency are bounded by their games and samples [S270][S271][S276]. They justify measuring both subjective and behavioral outcomes; they do not prescribe SlotBrawl's exact rule.

### 8.2 Useful probability quantities

The simulation should treat a complete grid and current game state as the unit of analysis. Let `g` be a grid, `s` be the state before the spin, `r` the ruleset version, and `Y(g, s, r)` a structured outcome. Then:

```text
E[Y_k | s, r] = Σ_g P(g | s, r) × Y_k(g, s, r)
Var[Y_k | s, r] = Σ_g P(g | s, r) × (Y_k(g, s, r) − E[Y_k | s, r])²
P(no_choice | s, r) = Σ_g P(g | s, r) × I(no legal or meaningful action follows g)
P(win | skill, seat, loadout, level, r) = match outcome probability under controlled inputs
```

The indicators and outputs must be defined precisely. A “no-choice” result should not mean merely that one preferred action is unavailable. It should distinguish: no legal action; only a forced discard; a meaningful but low-value action; or an action the player failed to discover. Simulator output cannot measure perceived agency or confusion, so those require human observation.

Report at least the following for each ruleset and relevant starting state: symbol frequency by position; accepted-grid distribution; line count; outcome count by type; number of unit entities; probability of unused/overflow output; resources gained and spent; mitigation use; value distribution; streak lengths; match win probability by seat and skill condition; draw, timeout, disconnect, and invalid-match frequencies in service simulations. If the model cannot estimate one of these, label it unavailable rather than substituting another measure.

Line count and unit count must remain distinct. A grid with three lines may create one unit that evolves, three separate units, or a cap-limited result, depending on the rules. The current simulator's “units per spin” label counts unit-producing lines and does not reproduce all `settle()` behavior. Its 200,000 samples from seed 4242 are a repeatable engineering observation, not a confidence claim about a future ruleset [research/02-math-model.md].

### 8.3 Sampling, enumeration, and uncertainty

When the state space is small enough, exact enumeration or dynamic programming should be preferred for the probability of a grid property. For larger combat spaces, Monte Carlo simulation can be appropriate if it uses independent seeds, an explicit stopping rule, and uncertainty intervals. A fixed seed is valuable for regression tests but cannot alone demonstrate robustness. A large sample can estimate a biased or incorrect model very precisely; first verify the ruleset implementation with hand-authored fixtures and event-level invariants.

For each simulation report, record the executable version, ruleset hash, parameter source, random generator, seed policy, sample size, number of invalid runs, confidence method, and date. Preserve raw or reproducible aggregate output according to the repository's artifact policy. Make different seeds available to the analysis; do not cherry-pick a seed that produces a desired result. If a probability threshold influences a competitive release, pre-register the comparison and decision rule before inspecting the outcomes where practical.

A confidence interval describes sampling uncertainty under the model. It does not account for model misspecification, real players learning a strategy, changing meta, exploit behavior, a different device clock, or unmodeled server failures. Report these separately. A sample size should be selected to answer a concrete decision. The older drafts' counts such as a fixed 10,000 duels or 100,000 spins are not approved merely because they sound large. The desired precision and the consequence of a false decision should determine the run count.

### 8.4 Self-play and seat-mirror protocol

A first duel simulator should create controlled pairs: identical policy agents, different policy agents, player skill bands, and different legal loadouts. It should replay the same starting state with player seats swapped. If a win-rate gap follows the seat rather than the agent or plan, investigate board geometry, reveal ordering, pathing, target priority, and any hidden side-specific code. The agent should use only information that a real player could access at that moment.

The test matrix should include:

- same strategy on both sides, to reveal structural seat bias;
- mirrored strategies with identical resource states, to reveal implementation asymmetry;
- deliberate counter-pairs, to inspect whether the counter works as described;
- low-resource and full-board states, to inspect overflow and salvage rules;
- high-roll and low-roll samples, to inspect whether a single outcome overwhelms all choices;
- new, intermediate, and highly practiced policy agents, to see whether skill has a consistent effect;
- bot policies that obey the same action budget and information limits as a human;
- one ruleset change at a time, where possible, to identify which intervention moved the result.

A self-play simulator can identify potential balance issues but cannot prove that human players will find a strategy, understand a counter, or experience the same fairness. A bot might fail to discover a strong strategy. A player might exploit a mechanic that the bot ignores. Human testing remains a separate gate.

### 8.5 Operational RNG design questions

The online product should generate or validate competitive random outcomes in a trusted server environment. The current browser's `Math.random()` is not a competitive-integrity mechanism. A production choice requires a threat model, approved random-source implementation, operational key/secrets handling, audit retention, and a policy for what players can inspect after a match. NIST SP 800-90A describes deterministic random bit generator constructions, but its existence does not certify a particular game implementation or imply that every casual game needs a specific certification [S221].

If a commitment scheme or delayed seed disclosure is considered, specify exactly what is committed, who can verify it, how the server prevents selective aborts, what happens on disconnect, and when information becomes public. A commitment does not automatically prove that the game is fair or that the operator did not choose among outcomes. Security review should cover client tampering, replay, request ordering, stale state, duplicate actions, seed leakage, and privileged account access. No cryptographic protocol is selected in this plan.

### 8.6 Fairness test design

A fairness study should first define a narrow question. Examples include: “Do players understand that this mode retries a grid until at least one line exists?”; “Do players attribute an outcome to their own decision or the roll?”; “Does a particular mitigation change reported agency without dominating the outcome?”; or “Do players notice a seat effect?” A generic survey that asks “does the game feel fair?” may be useful as one measure but should not replace observation or comparison.

Use neutral wording and avoid revealing the hypothesis before the task. Capture the exact ruleset, match state, outcome, participant familiarity, and the explanation shown. After a match, ask for a free response about the cause of the outcome before presenting a detailed report. Then ask the player to interpret the report. Separate confidence, comprehension, perceived control, enjoyment, and intent to return. A participant's statement should not be converted into a retention prediction.

When a controlled comparison is used, keep the changes small enough to interpret. A/B variants should differ in a specified mechanic or explanation, not simultaneously in probability, animation, cost, tutorial, and result copy. Counterbalance order where learning could affect later sessions. Report null results and withdrawals. If the sample is too small to establish population-level effects, describe the work as formative. A fairness intervention must be checked for strategic and economic effects in the simulator as well as its perception in human sessions.

### 8.7 Acceptance gate for the randomizer

Do not approve the online slot system until all of the following are true:

- the symbol table, probability model, line definitions, wildcard rules, retry/fallback behavior, and result mapping are versioned and reviewed;
- all grid fixtures produce the documented result, including ambiguous lines and edge cases;
- exact probabilities or clearly scoped estimates are computed for important outcomes;
- the simulator reproduces the server resolver on shared fixtures;
- the output distribution and no-choice/overflow cases are reported by relevant state;
- both player seats have been mirrored in self-play and any remaining differences are explained;
- the UI describes the rule before the player commits to a probability-affecting purchase or action;
- a human study has tested comprehension and perceived fairness for the selected design;
- a security review has inspected the authoritative random pipeline and action validation.

The release thresholds for these checks remain TBD. The owner should choose them after learning the intended competitive tolerance and expected population. Passing tests means the implementation matches its rules; it does not automatically mean the rules are enjoyable.

---

## 9. Battlefield, units, and tactical planning

### 9.1 Board status and design questions

The current prototype uses a four-column-by-five-row board on each side, with 20 cells per side. Local headless tests have exercised placement, keyboard navigation, touch emulation, and some resolve transitions [M8][M9][M10][M11][M12]. The final product brief does not specify a 4×5 board; that geometry is a prototype fact. A board proposal must be evaluated for phone readability, number of viable formations, pathing complexity, simultaneous planning, and resolution duration.

The battlefield should show a readable relationship between the player's decisions and automated results. A player must know which side they control, which cells are legal, what is occupying a cell, how units move or attack, and which objective determines match progress. If movement is automatic, the board must not imply that the player can directly control an action they cannot change. If placement matters, the result report should explain how placement changed a target or interaction.

Three broad board models can be explored: fixed lanes with a small number of placement slots; a grid with row/column constraints; or a larger tactical board with pathing and terrain. Each changes the depth/clarity trade-off. A fixed lane may be easier to read but make formation decisions shallow. A dense grid may support more combinations but shrink touch targets and make combat hard to follow. Terrain may create tactical identity but also create hidden exceptions. None is selected here. Prototypes should use the smallest board that can answer whether placement meaningfully changes resolve.

### 9.2 Unit roles are a framework, not a locked roster

The repository's current prototype has a local hero selection and several unit types used in local combat. Older design drafts contain multiple conflicting roster sizes and ability lists. Those names and statistics are not a final product roster. The plan therefore defines a role framework instead of committing to a launch count.

A unit role specification should include:

- a battlefield purpose in one sentence;
- primary target or behavior;
- what information the opponent can observe during planning;
- how the unit contributes when alone and when paired with another role;
- at least one understandable counter or limitation;
- the conditions under which it is summoned or evolved;
- combat events it can trigger and whether triggers occur once per attack, target, or effect;
- readable silhouette, team identification, and status cues;
- accessibility alternatives to any color-only or animation-only cue;
- tuning knobs that can be changed without altering unrelated outcomes.

Potential role families include front-line durability, ranged pressure, area denial, support, single-target burst, control, and economy conversion. These are categories for exploring a minimal roster, not a promise that the game will ship exactly those roles. A roster should avoid near-duplicates whose only difference is hidden statistical tuning. If units are differentiated by a counter relationship, the UI should make the interaction learnable and the result report should show it.

### 9.3 Placement as a consequential choice

The player should have a reason to place an entity in one legal cell rather than another. A placement system can affect target access, protection, adjacency synergy, range, lane pressure, or objective defense. If all cells produce the same combat result, placement is busywork. If a placement has an obvious universally correct answer, the apparent choice is shallow. If a placement consequence is invisible until combat, it may feel arbitrary.

The design should specify whether a player can move a unit after placing it, whether a cell can contain more than one entity, whether there are front/back rows, how the opponent sees the board, how ties are broken when two units reach a target, and what happens when a board is full. If drag-and-drop is used, a single-pointer select-then-place alternative should remain available; WCAG 2.2 includes specific guidance on dragging movements [S284]. Keyboard and touch emulation tests in the repository are helpful starting points but do not establish device or assistive-technology usability [M10][M11][M12].

During planning, the interface should expose valid cells, preserve focus/selection, and provide an undo path before lock if the rules allow it. The grid should not overload color as the only indication of a valid target. A cell's accessible name can combine coordinates, occupancy, unit identity, and valid/invalid state where useful. Movement and selection feedback should not trigger an unexpected context change merely because focus moved [S289].

### 9.4 Evolution and unit state

Absorption/evolution is a core reference question because Slotbound descriptions and achievements support consuming or absorbing units and developing star states [S12][S202]. SlotBrawl should decide whether evolution increases raw attributes, changes role, unlocks a trait, modifies a trigger, or changes visual identity. These alternatives create different player mental models. An evolution should not silently remove the only counter or invalidate a planned formation without showing the consequence.

A unit state model should be explicit. Possible fields include unit identity, owner, role, tier, current health, shield, status effects, board position, source outcome, evolution history, and active trigger state. The authoritative combat model should distinguish persistent base attributes from temporary modifiers. If evolution changes the role, the result report should show the before/after state. If an absorbed unit is removed from the board, the cost of losing its immediate presence should be visible.

The design should prevent a single mandatory evolution route. Some outcomes could support a wide formation, others a stronger individual unit, and others a flexible resource path. This is a hypothesis to test. If one route dominates across all plausible states, reconsider the underlying economy or the opportunity cost. A balanced roster does not mean every role has the same win rate in every matchup; it means each has a clear purpose and the total system does not create unanswerable or uncommunicated states.

### 9.5 Board information and opponent visibility

A simultaneous hidden-planning game needs a strict information map. For each field, classify it as public at all times, private to the owner before lock, revealed after lock, hidden for the entire match, or visible only in a result. The map should include: current board, stored units, slot results, remaining spins, resources, charges, selected unit, queued action, timer, lock status, evolution preview, any randomized stat, and any bot indicator.

If the opponent sees a public board but not the current plan, the UI should distinguish “current committed board” from “private draft.” A stale public state must not look current after reconnect. If both players can modify their formation during planning, the opponent should not receive incremental board updates before reveal. If some information is intentionally public—such as a stable hero identity or account Level—record the reason and analyze whether it enables counter-picking or violates the hidden-plan promise.

A visibility table should be included in the ruleset. Example:

| Information | Owner during planning | Opponent during planning | Both after reveal | Persistence |
|---|---|---|---|---|
| Current resources | Visible | Public or hidden by explicit rule | Visible if relevant | Match record |
| Slot outcome | Visible to owner when generated | Hidden until the reveal point | Visible according to ruleset | Match record |
| Pending placement | Editable/private until lock, if the rule says so | Hidden | Revealed | Match record |
| Final board | Visible | Public after reveal | Visible | Match record |
| Hidden RNG seed | Not exposed in client | Not exposed | Audit/verification policy TBD | Secure server policy |

This table is illustrative. The owner must approve the final visibility policy and the server must enforce it.

### 9.6 Roster growth and content readiness

Before expanding the roster, define the content schema, art pipeline, ability test harness, localization fields, and balance telemetry. A character's name, portrait, color, and animation must not be the only source of mechanical identity. The roster view should support search/filter only if the number of choices makes those controls useful. The prototype currently has three local hero choices and cosmetic customization; that does not establish the desired launch roster or a collection economy. Headless roster testing found that decorative SVG path data had contaminated accessible names and fixed it by hiding the decoration from assistive output [M13]. This is a concrete example of visual content affecting accessibility, not a validation of the final roster.

A content gate should require a full design card, playable implementation, legal asset provenance, clear UI description, counter or weakness, simulator support, localization review, and regression coverage. Assets from image-search folders are exploratory and generally have unknown provenance; they must not be reused, traced, or treated as licensed. Use original art or assets with a verified license and record the exact file-level provenance [research/17-competitive-source-audit.md].

---

## 10. Combat resolution and result explanation

### 10.1 Resolve should be a deterministic rules process

The duel's automated resolve is where players see their plans interact. The simulation must be deterministic given an authoritative starting state, a ruleset version, random inputs, and the accepted actions. Rendering can be adaptive: lower-quality devices may show fewer particles or simpler lighting. Rendering must not decide attack cadence, damage, target selection, or match result.

The repository's prototype currently uses a frame-driven local loop; deterministic fixed-tick replay has not been established. Slotbound patch notes include a report that high-attack-speed units attacked less often at low frame rates and later fixes for multi-target trigger behavior [S207][S208]. These are examples of failure modes in another game, not evidence of the same defect in SlotBrawl. They support a design requirement to separate simulation events from presentation and to test replay across display rates.

### 10.2 Canonical event pipeline

A future resolver should have an explicit event model. A candidate ordering is:

1. validate the locked input and state hash;
2. apply deterministic start-of-phase effects;
3. create or update units from slot outcomes and choices;
4. apply persistent, temporary, and formation modifiers in a documented order;
5. select eligible actions/targets according to fixed priority;
6. emit attack events with unique IDs and ordered sources;
7. resolve hit, shield, damage, status, chained effects, death, summon, and objective changes according to a canonical rule;
8. check end conditions after the complete event or at a documented checkpoint;
9. write the authoritative match log and resulting state;
10. publish a presentation packet that can be rendered and replayed.

The precise order is not selected. For example, a shield might be applied before damage reduction or after it; a death trigger might fire before a chain target is selected; a summoned unit might act immediately or wait until the next tick. These are rules, not implementation details. Each ability must say whether its trigger fires once per attack, once per target, once per damage instance, once per turn, or once per unit. Multi-target and nested-trigger cases need tests [S208].

### 10.3 Combat model and open values

The final combat formula must define health, shield, damage, armor or mitigation, critical effects, range, movement, target priority, area effects, status duration, death, summon timing, objective damage, and tie conditions. None of the historical numeric values in `DESIGN.md` or `10-abilities.md` is an approved product stat. The current code has local values that may support a prototype but must not be copied into a production specification without an explicit decision and tests.

Start with a small set of interactions that can be explained. A direct attack against a single target is easier to validate than a long chain of simultaneous triggers. Add multi-target, area, shield, over-time, summon, and displacement effects only when the event log and replay model can represent them. A status effect must say when it begins, when it expires, whether multiple applications stack, and what happens when the target is removed. A damage preview should use the same calculation path as the simulation.

### 10.4 Resolve timing and fast-forward

The client may stage a short anticipation, reveal, impact, and aftermath. The exact animation durations are TBD. The server's match resolution should complete independently of the client frame rate and should not wait for a device to finish a particle effect. A player who uses a reduced-motion setting should receive the same outcome and understandable cause with simplified presentation. If a player reconnects after the result is computed, the client should reconstruct the result state and offer a replay or summary rather than rerun the match with new randomness.

Fast-forward can be considered if the resolve is long, but it must not skip essential cause-and-effect information or create an unfair advantage. If both sides can skip, the server should have one clear policy; if one player skips and the other watches, neither should change the match result. A fast-forward control should be accessible and should not hide a required decision. The test should compare event sequence and final state across normal, fast-forward, and reduced-motion presentation.

### 10.5 Damage attribution and result report

The result report should be generated from event logs. Candidate summary fields include final objective state, surviving units, total damage and shield, key event sources, significant resource use, and whether a timeout or disconnect affected the match. Only include fields that are accurate, understood, and relevant. A “why you lost” explanation should name one or more documented events and show the action or system rule that contributed. It should not claim a single cause when multiple factors interacted.

Reports should preserve the distinction between cause and correlation. If a player spent a resource and then lost, the resource spend may not have caused the loss. If a unit received a large damage event, it may not have been the decisive one. An explanation can say “This attack removed your last unit before the objective was exposed” if the event log confirms it. It should avoid language like “You should have used Nudge” unless the alternative was legal, affordable, and plausibly effective under the rules.

The Slotbound patch that added a damage/shield breakdown is a first-party product example of exposing additional result information [S206]. It does not prove that the same report will improve SlotBrawl comprehension. A usability task should ask participants to explain a result with the report, compare their explanation to the exact log, and report confidence. If they misunderstand a visual cue, revise the UI or rules rather than simply adding more text.

### 10.6 Resolver tests

Test rules at multiple levels:

- pure function tests for a single damage, shield, status, target selection, and trigger;
- fixture tests for each ability's expected event log;
- property tests for conservation rules, such as nonnegative resources and valid ownership;
- replay tests that compare state hash and events from the same inputs;
- mirrored-seat tests for side-specific behavior;
- load tests for maximum expected event counts, after scope is defined;
- cross-client tests verifying that both clients render the same authoritative result;
- refresh-rate tests proving that 30, 60, and 120Hz presentation does not change the result;
- reconnect tests at every resolve boundary;
- reduced-motion tests verifying equal rules and legible information;
- version migration tests for matches completed under older rulesets.

A passing unit test is evidence that the tested implementation behaves as written. It does not prove that the rule is fair, that the event is visually understandable, or that the opponent experience is acceptable. Those are separate validation stages.

## 11. Permanent progression, in-match upgrades, and economy

### 11.1 Two progression systems must not be conflated

The brief requests permanent progression. The prototype also has local between-round upgrade cards. Those are separate systems. Permanent progression occurs across matches and should provide identity, collection, mastery, or approved unlocks. A temporary in-match upgrade changes the state of a specific duel and should be scoped to that match or round according to a written rule. An account Level may represent long-term progression and inform matchmaking, but it should not be used as a synonym for skill rating, win rate, combat power, or account value.

A player-facing progression system should answer: what changed; why it changed; whether it is permanent; whether it affects a future competitive match; what can be equipped; whether the option is available in every mode; and whether the player can undo or change it. If permanent progression increases power, the product must define how it interacts with ranked fairness, bot fallback, and Level matching before launch. “Match by Level” alone does not guarantee equal power, because two players at the same Level can have different unlocks, purchase histories, choices, or loadouts.

The product has not approved a ranked ladder, season, progression reset, experience curve, currency set, missions, account level cap, or purchase model. Do not present the old three-branch upgrade mockup, 18 nodes, cost curve, or historical stat values as a final system. The mockup's permanent RNG upgrades are especially sensitive: if one account receives better symbols or more spins, account progression can create a competitive advantage. The repository notes explicitly flag that such upgrades should be excluded, sidegraded, or normalized in ranked until a decision and fairness evaluation exist [research/05-menu-ui.md].

### 11.2 Progression value categories

Before designing an unlock tree, classify every reward by what it changes:

| Reward class | Example of possible value | Competitive risk | Decision status |
|---|---|---|---|
| Cosmetic identity | appearance, profile frame, entrance animation | Low for outcome if it reveals no hidden information or confuses teams | A possible safe path; exact cosmetics and license pipeline TBD |
| Collection/record | catalog entry, achievement, history | Low direct power; may reveal strategy or create privacy considerations | Scope TBD |
| Access to a new tactical option | alternate unit, core, item, or ability | Can alter matchup power and counter access | Requires ranked policy, simulator, tutorial, and clear disclosure |
| Direct numeric upgrade | health, damage, extra action, improved odds | High risk of unequal competitive power | Not approved; exclude or normalize unless owner changes the fairness direction |
| Convenience | loadout slots, presets, faster navigation | Can affect planning time or information access | Must be assessed for competitive advantage |
| Resource reward | coins or currency | Depends on what it buys and whether it impacts ranked | Sources, sinks, caps, and mode rules TBD |

A progression roadmap should be based on a player problem, not a desire to fill a large tree. For example, a cosmetic collection may support personalization, while a tactical unlock may broaden strategic choice. The latter adds balance cost and onboarding burden. Each unlock should have an explanation, a preview, an ownership state, and a mode eligibility rule.

### 11.3 Experience and Account Level

If Account Level is retained, specify how experience is earned, whether losses grant progression, whether the amount depends on match duration or actions, whether bot matches count, and how anti-abuse rules work. Rewards should not require a player to grind through losses for an essential competitive tool. The game should not punish a new player for having a lower account Level if the matchmaking policy is meant to provide an approachable first experience.

A Level curve is not a retention strategy by itself. It should support a clear product purpose, such as gradual introduction of mechanics or expression of time invested. If the Level unlocks mechanics, a player should be taught before entering a competitive match that includes those mechanics. If the Level only reflects account tenure, it should not be presented as a skill badge. Research on matchmaking and churn in another commercial game is observational and context-specific, not a mandate to tune Level for engagement [S254].

A progression evaluation should include: clarity of reward, time to unlock, completion distribution, power impact, return intent, and player sentiment. These are distinct measures. Do not interpret a high claim rate as evidence that a reward improves retention, or a long progression path as proof of depth.

### 11.4 In-match upgrades and choices

If the final match has multiple rounds, an intermission choice can create adaptation and agency. It also introduces a risk that early outcomes snowball into a stronger state. The product must specify whether the upgrade is offered to both sides equally, whether the choice is random or curated, whether one player sees the other's choice, how it interacts with a full board, and how it resets. A choice should communicate immediate and future impact, cost, duration, and any limits.

The prototype's three-card intermission selection is local code. It is not validated as a preferred design. Existing evidence from tutorial and balance studies suggests that perceived usefulness, objective behavior, and retention may move differently; the system should measure the choice itself and its effects separately [S274][S277][S278]. An intermission should not be added simply to lengthen a match. It should answer a tactical question and fit the final match duration.

### 11.5 Currency, sources, sinks, and debt

The economy is unapproved. Before a currency is added, document every source, sink, cap, transfer rule, expiry, display, and failure state. Identify whether it is earned in a match, across matches, through an event, through a purchase, or through a reward. The simulation should compute inflow/outflow by mode, but human testing should verify that players understand the value and feel able to make an informed choice.

A currency ledger should be server-authoritative if it can be spent or purchased. The client can request a transaction; it must not mint value. Store UI in the repo contains sample coin packages and a checkout event boundary, but there is no real payment processor or server wallet. The README states that no currency is issued by the frontend and that a purchase must be confirmed by a server. This is an integration seam, not a commerce implementation.

An economy model should test edge cases such as zero balance, a full inventory, failed request, repeated purchase callback, refund, disconnected purchase, currency cap, multiple devices, and ruleset changes. The user should see a clear error and recover safely. Every transaction should be idempotent. Do not put a price in the plan or product mockup as if it were a financial recommendation.

### 11.6 Progression fairness policy

A competitive mode should have an explicit power policy. Possible options are:

- **Normalized competitive mode:** all players use standardized combat values or temporary equivalents; permanent progression changes cosmetics or choice breadth but not expected advantage.
- **Sidegrade competitive mode:** unlocks offer different tactical profiles with comparable opportunity costs; each option still needs extensive balance validation.
- **Power-aware matchmaking:** queue policy considers effective battle power in addition to Level and skill, with transparency about the added search constraint.
- **Separate casual and competitive rules:** power differences are allowed in one mode but normalized in another.

These options are not equivalent, and none is selected. A high account Level can be used to inform matchmaking, but adding power-aware matching may increase wait time and require estimating build strength. A sidegrade may still be stronger in a specific matchup. Normalization can reduce identity if it removes persistent choices. The decision should follow a simulator study, an accessibility and onboarding review, and human playtests with both new and experienced participants.

The user should never discover only after losing that a ranked opponent had a hidden probability bonus or extra resource because of a purchase. The project should avoid monetizing competitive odds and combat power as a default integrity rule. If the owner wants to reconsider that boundary, it requires an explicit brief change, legal review, fairness analysis, and clear disclosure; it cannot be introduced by a developer patch.

---

## 12. Level-informed matchmaking and bot fallback

### 12.1 What Level matchmaking means—and does not mean

The brief requires Level to influence matchmaking. It does not state a strict Level gate, maximum Level difference, matching window, rating algorithm, queue timeout, region policy, cross-platform pool, or ranked ladder. Those are open decisions. A Level can be an input to a search policy, a visible cohort constraint, a soft preference, or a progression indicator that is used only for early matchmaking. The product owner must decide which before implementation.

Level, skill, combat power, experience, and availability should remain separate variables:

- **Account Level** can represent progression or unlock state.
- **Skill estimate** attempts to predict results under comparable conditions; if needed, it requires calibration and uncertainty handling.
- **Battle Power** describes the active combat configuration and any permitted upgrades.
- **Experience** describes familiarity with controls or rules; it may not match Level.
- **Queue availability** reflects who is searching in a region, mode, and time window.

A matchmaker should not use one variable as a proxy for all the others without evidence. Research on TrueSkill and Glicko describes candidate rating models; it does not establish which model is right for this product [S223][S224]. The INFORMS paper's model/case assumptions do not make its reported effects a forecast for our queue [S253].

### 12.2 Objectives to report separately

A matchmaking experiment should report at least:

1. queue wait-time distribution, including the long tail;
2. match completion and disconnect rates;
3. predicted versus observed result calibration;
4. Level difference and any power difference;
5. seat or side bias;
6. bot offer rate and bot acceptance;
7. player-reported fairness and confidence;
8. cancellation and timeout rates;
9. new-player experience and repeat queue behavior;
10. server load and operational cost.

Optimizing one can harm another. A very narrow Level band can improve perceived similarity but leave players waiting. A broad search can reduce wait but create a stomp. Bot fallback can preserve flow but disappoint players who explicitly want human opponents. Skill-based matching can make outcomes closer but does not guarantee that players perceive the match as fair. The design goal is not “always make win rate 50%”; it is to trade off wait, integrity, skill expression, and experience under an explicit policy.

### 12.3 Candidate queue policy

The system can test a staged search in which Level is used as a starting preference and the search expands under a policy the user can understand. This is an option, not an approved algorithm. A simulation should vary population size, time-of-day activity, region, Level distribution, bot availability, disconnects, mode, and player return rate. It should compare strict gate, soft expansion, and bot-offer variants. The simulation should use plausible input ranges and label them as scenario assumptions until real queue data exists.

A queue service needs one stable ticket ID, an idempotent join operation, cancellation semantics, expiry, and a status response. If the client retries after a network failure, it should not enqueue a second ticket. If a user cancels while a match is being formed, the server needs a deterministic transaction boundary: either the match was accepted or the ticket was cancelled. The UI should not report “cancelled” if the server has already locked the player into a match.

The app should communicate only what it knows. It can show “Searching” and a wait estimate only after estimates are calibrated. It should not promise “finding a fair match” if fairness is unmeasured. If a search expansion changes relevant constraints, tell the player. If the player can opt into broader matching or a bot, expose the trade-off in understandable terms.

### 12.4 Bot fallback as an honest product feature

A local bot exists in the prototype, and the product brief asks for a bot fallback. Those facts are distinct. A local bot is not a production matchmaking service. A production fallback requires queue policy, skill calibration, content parity, disclosure, telemetry, and a reliable way to ensure the bot sees only allowed information.

The player should know when an opponent is a bot before or at the point of accepting the match. A bot should not be named, styled, or described in a way that intentionally misleads the player into believing it is human. If the bot is designed to imitate human behavior, the product must still disclose its nature. A clear label can appear on the offer and match screen; the result report can reiterate whether the match was against a bot.

The bot should follow the same ruleset and resource limits as the human opponent. It should not receive hidden extra spins, better odds, more time, or knowledge of private decisions. If the product later uses a teaching bot that intentionally makes mistakes, those mistakes should be described as part of practice, not secretly mixed into ranked play. Bot difficulty should not change the slot result after the player spins. The bot's action policy can use only the information available to a human at the corresponding time.

### 12.5 Bot profiles and difficulty

A single bot may be sufficient for a first validation slice; additional profiles should be added only if they answer a learning or queue question. Candidate profiles include a tutorial bot that demonstrates one mechanic, a cautious bot that preserves resources, an aggressive bot that commits to pressure, or a mixed policy. These are examples to investigate, not names or promised features.

Bot quality must be measured on more than win rate. Evaluate whether the bot makes legal decisions, follows the same action budget, produces varied but understandable plans, reveals no hidden information, respects timeouts, and has a calibrated difficulty for its intended use. A very predictable bot may be useful for learning but not for queue fallback. An adaptive bot can feel manipulative if it changes strategy or difficulty without disclosure. No target bot win rate is set here; the 45–55% range in an earlier draft was not supported by a defined population or test.

The source study of matching and churn in a commercial game is observational and has an internal discrepancy between two match counts on the PubMed page; its associations should not be translated into a bot policy [S254]. The matching strategy paper is model- and case-based, not a SlotBrawl validation [S253]. These sources support careful measurement, not engagement-maximizing manipulation.

### 12.6 Rating model selection

If the product needs a skill rating, compare a simple baseline with models that represent uncertainty. Elo is easy to explain but has a point estimate; Glicko-2 incorporates a rating deviation and volatility; TrueSkill uses a Bayesian representation of skill and can model draws and team settings [S223][S224]. These are candidate methods only. The implementation must be selected based on data and operational needs.

Compare models on a time-ordered dataset or simulation with declared assumptions. Possible diagnostics include log loss, calibration, stability for low-activity players, new-account placement, sensitivity to win streaks, recovery after long inactivity, and ability to avoid large mismatches. A rating that predicts outcomes well may still create uncomfortable queue times. A ranking system should have an appeal/support process for obvious account abuse or technical invalidation, if that falls in scope.

Do not use engagement as the only rating objective. A model that intentionally maximizes session return or churn reduction can conflict with fairness or competitive integrity. Separate predictive fit, wait, outcome quality, perceived fairness, and player retention. The correct objective and constraints require product-owner approval.

### 12.7 Matchmaking test gates

Before inviting external players into the online queue, the team should:

- define whether Level is hard or soft and what the expansion policy is;
- define the bot offer, acceptance, decline, and continue-search flows;
- simulate queue populations and compare policies under uncertainty;
- implement a single authoritative result and match lifecycle;
- test duplicate join, cancellation race, disconnect, reconnect, and server restart;
- ensure the bot uses no hidden information or extra resources;
- disclose bot matches and any relevant search widening;
- separate bot results from human-rated outcomes unless a validated policy says otherwise;
- document how Level, skill, and Battle Power interact;
- test perceived fairness and wait experience with human participants.

The product has not passed any of these production queue gates at this snapshot.

---

## 13. Onboarding and first-time experience

### 13.1 Onboarding goal

The first-time experience should teach enough for a player to make an intentional plan, while preserving the distinctive uncertainty and simultaneous structure. It should teach controls and causal relationships without implying that a tutorial reward or guaranteed outcome exists in the live ruleset if it does not. The player should be able to complete the core loop, understand the opponent's role, and interpret the result before entering a competitive queue.

The source corpus includes large-scale tutorial studies, a small mobile-game first-time experience experiment, and a pilot game-based training study. Their findings are mixed and context-specific. A field experiment across multiple games found tutorial effects differed by game complexity; a single numeric gain should not become a forecast for SlotBrawl [S250]. A 40-person mobile-game lab experiment reported tutorial effects on perceived flow for non-experts in one game, but the physiological findings and transfer are limited [S251]. A 47-person pilot found an implicit tutorial less tiring but also less useful than a more explicit approach, with most broad measures not significantly different [S277]. Together these sources argue for testing tutorial format and outcome separately, not for choosing “implicit” or “explicit” by slogan.

### 13.2 Candidate teaching sequence

A candidate onboarding sequence can introduce the game in layers:

1. **Orientation:** identify the player's side, the opponent, the planning phase, and the goal. Explain that both plans are hidden until reveal.
2. **One basic spin:** show symbols entering, then connect a line or other valid output to a tactical result. Do not teach every symbol at once.
3. **One choice:** ask the player to choose between using an output immediately and converting or holding it, if the selected ruleset supports those choices.
4. **One placement:** indicate legal cells and explain one placement consequence. Provide a tap/select alternative to dragging.
5. **One lock:** demonstrate what lock means, what can no longer be changed, and what happens at timeout.
6. **One resolve:** show an outcome and a concise reason. Let the player open more detail on request.
7. **One recovery:** demonstrate how to inspect a rule or undo a permitted pre-lock choice.
8. **Transition:** explain what permanent progression changes and whether it changes competitive power.

The sequence is illustrative. The actual number of steps should be based on the ruleset. If the tutorial has to explain ten kinds of symbol, multiple currencies, a full hero roster, four active abilities, and several progression systems before a first match, reconsider whether the slice is too broad.

### 13.3 Teaching format variants

Possible formats include contextual prompts during a practice match, a short explicit step-by-step scenario, an interactive practice with a bot, a compact reference guide, or layered tooltips that can be reopened. Each has benefits and risks. An interactive tutorial can teach the relationship between action and result but may constrain player choice. A passive guide can be revisited but may not prove that the player understands the procedure. An implicit tutorial may reduce interruption but leave the rule undiscovered. A forced tutorial can burden players who already understand the genre.

Test the format rather than presuming a universal preference. A useful comparison can track step completion, incorrect actions, time to first correct plan, requests for help, later recall, confidence, perceived usefulness, fatigue, and voluntary return to practice. Do not merge these outcomes into “tutorial success.” In particular, a participant finishing a tutorial does not prove they understood the mechanic or will return.

### 13.4 Accessibility in learning

Tutorial information should not be conveyed only by audio, color, animation timing, or a gesture. Captions or text descriptions should accompany key audio cues if they communicate rules. A static or reduced-motion alternative should preserve the causal information. Tooltips should work with keyboard focus and touch, and any hover/focus content should be dismissible, hoverable, and persistent under the applicable WCAG criterion [S285]. Required input should have labels or instructions [S292]. Errors should identify the problem and, where safe, suggest a correction [S291].

A player should be able to replay or review a tutorial after an update. If the rules change, show a concise change summary and let the player access a full explanation. The interface should not reset settings or move the player unexpectedly when a tutorial step changes a control value [S289][S290]. Help should appear in a predictable relative order across repeated screens [S288].

### 13.5 Tutorial completion and competitive entry

The product must decide whether a player can skip the tutorial, whether a practice match is required before queueing, and whether tutorial completion changes any reward. These are open. A required tutorial can reduce preventable mistakes but also delay access; a free skip can help experienced players but create a rough first competitive match. A safe test should compare comprehension and match experience, not only click-through.

If a player skips, the game should still expose a compact rules reference and clearly indicate what they have not practiced. A practice bot should be identified as such. Tutorial rewards should not create a combat advantage in ranked. If a tutorial is version-specific, the ruleset ID should be stored so returning players can be directed to the changed part rather than forced through the same flow.

### 13.6 Onboarding acceptance criteria

Before the first external beta, define tasks and thresholds for: identifying the phases; explaining the hidden-plan promise; completing a legal spin/action; distinguishing a locked choice from an editable choice; using a mitigation correctly; placing a unit through an accessible path; understanding a result summary; finding the full rules help; recognizing a bot offer; and knowing whether progression affects power. The pass threshold is TBD until the team sets the participant population and risk tolerance. Report task failures and errors, not just a completion percentage. Use follow-up interviews to identify why confusion occurred, while remembering that self-report is not behavioral proof.

## 14. UX, information architecture, and interaction requirements

### 14.1 UX objectives

The interface has to make a complex contest legible within a small display without concealing meaningful state. It should prioritize the battlefield and the planning decision, establish a clear hierarchy between the slot, the player's plan, public opponent information, resources, and secondary controls, and use consistent language across the lobby, match, and result. Decoration and camera movement should support that hierarchy rather than compete with it.

The desired art direction is a professional cartoon game rather than a generic web page. That is a product direction, not a license to add more layers, glows, motion, or labels than the game can support. A “game-like” interface can still have accessible focus order, readable type, high contrast, safe touch controls, and predictable navigation. Design reviews should test a reduced-motion presentation and a low-spec display as well as a high-quality screenshot.

The battle screen has two simultaneous jobs: present tactical state and create an emotional reveal. During planning, clarity and control take priority. During reveal and resolve, spectacle can rise as long as it does not hide the event source, health state, target, or result. The player should be able to pause or fast-forward only if the rules permit it, and the game should never turn a competitive outcome into a reaction test by requiring a timed tap in the middle of an automated resolve.

### 14.2 Information architecture as a hypothesis

The research file sketches 14 candidate screens: Splash, Home, Characters, Upgrades, Shop, Missions, Level/Progress, Matchmaking, Battle, Collection, Settings, Result, Tutorial, and an optional orientation prompt. Keep this as a planning inventory only. Each screen needs a product purpose and an owner-approved scope. Shop and Missions may disappear if commerce and tasks are not selected. A separate Level/Progress screen may be unnecessary if its content is small. Collection may be a tab rather than a full screen. An orientation gate should be used only if testing supports the chosen orientation [research/05-menu-ui.md].

Navigation should make the primary duel action easy to find and avoid unrelated systems appearing more important than the game. The user should be able to return from any non-match subpage by a consistent path. A modal should trap focus only while it is genuinely modal, communicate its name and purpose, and restore focus to the invoking control when closed. A required selection should explain why it cannot be dismissed and provide a clear route to complete the choice.

### 14.3 Candidate screen specifications

**Home.** The main action should be the duel or the next explicitly approved onboarding task. Show the account identity and Level only if those data exist and are useful. Do not place a mock currency balance in a position that implies it is purchasable or already backed by a wallet. If the queue can use a bot fallback, disclose the current option here or at queue entry. Seasonal promotion, social, mission, and store modules should not be added by default.

**Character or loadout selection.** Show distinct character identity, role, and any known power difference. If heroes are cosmetic only, state that. If choosing a hero changes competitive capability, show the rules and ensure it is selected before matchmaking constraints are evaluated. The current prototype's three hero choices and local customization are repository features, but the final count and stat model are TBD. The roster QA demonstrates a browser keyboard dialog path and accessible card labels; physical device, screen-reader, and human validation remain absent [M13].

**Upgrades.** Show permanent and temporary upgrades in separate visual groups. An upgrade card should state its effect, scope, duration, cost, prerequisite, and whether it is normalized in competitive play. Before purchase, show a before/after preview generated by the same calculation path that the match uses. Avoid a “luck” branch that secretly changes ranked probability. If a choice cannot be undone, say so before confirmation.

**Matchmaking.** Show mode, queue state, cancellation, and whether the search is looking for a human. If search widens or a bot can be offered, describe the offer and allow the user to understand the trade-off. An estimate should be shown only after data supports it. Error, reconnect, and cancellation states must not leave a ghost ticket.

**Battle.** Prioritize current phase, own side, board, slot, legal action, lock status, and relevant resources. Opponent hidden actions must remain hidden. Public information should be visually distinct from private planning. A touch target should remain easy to distinguish from adjacent controls. The board should not rely on tiny text or color alone. If the slot animation has a reduced-motion alternative, the result must remain equally clear.

**Result.** Show outcome, concise event-based explanation, rewards, and next steps. Distinguish human from bot matches and ordinary result from timeout, disconnect, forfeit, cancellation, or server abort. Do not show a cause statement unsupported by the authoritative event log. The “rematch” action should not silently re-enter a queue with new policy settings.

**Settings.** Expose sound, music, motion, language, text scaling if supported, input choices, and privacy or account controls that the product actually provides. A setting change should not unexpectedly navigate or trigger a match action [S290]. Persistent preference changes should be saved safely and confirmed where the player expects persistence.

**Tutorial and Help.** Allow reference material to be revisited. Put help in a consistent location across repeated pages [S288]. A tooltip or hover card should also work on keyboard and touch, be dismissible, and remain visible while the pointer or focus is on it [S285]. The help page should not claim a ruleset is universal if the current mode or version differs.

### 14.4 Battle layout and hierarchy

Slotbound images show the slot mechanism alongside a larger battlefield, a status region, and lower access to units or items [C3]. This is a bounded composition reference. It does not tell us the final screen proportions or prove that the same layout works on Android. The SlotBrawl interface should retain a clear relationship between generator and outcome, but it must use original art, names, effects, and UI structure.

The product should test landscape and portrait layouts rather than assume the local prototype's landscape gate is correct. Landscape may give room for a slot and a wide battlefield; portrait may better fit one-handed phone use but compress side-by-side views. A responsive layout might use different arrangements, but a competitive hidden-plan game must ensure that both players' states remain comparable. Any forced orientation gate should have an accessible and reversible alternative where feasible. The final orientation is TBD.

Use a visual hierarchy test in screenshots and in motion. At a glance, a player should be able to locate: phase, their side, opponent's side, objective health, planning timer, spin control, current result, available tactical actions, and lock. That does not mean all must occupy the same row. The interface should not put a decorative effect over a health bar or cover an active focus indicator with a toast. If a screen is too dense, reduce low-priority detail or use a progressive disclosure panel rather than shrink every target.

### 14.5 Action feedback and errors

Every action should have an immediate and final state. A tap can show pressed feedback, then a pending state while the request is sent, then success or a recoverable error. The success state must correspond to the server's acceptance, not merely the local click. A repeated tap during a pending request should not duplicate an action. A failure should state whether the action was rejected, is still being retried, or is unknown because the connection dropped.

If the player selects an occupied or invalid cell, preserve the previous valid selection and announce the reason. The repository's keyboard battlefield QA has tested invalid placement behavior and a live announcement in headless Chromium [M12]; that is a local engineering result, not proof of usability. The product should avoid punitive errors for ordinary exploration. If a player is about to spend a scarce resource or lock an irreversible plan, the interface may need a confirmation or undo path, based on test findings.

Error messages should name the field or action and offer a safe correction when the correct correction is known [S265][S291]. Avoid “Something went wrong” when the client can distinguish a timeout, invalid plan, insufficient resource, expired match, or unsupported state. Do not expose security-sensitive details. An error that leaves the UI state ambiguous is a competitive-integrity risk because the player may submit a different action believing the first failed.

### 14.6 Interaction consistency

The same action should have the same name, icon, and effect across the home, tutorial, battle, and result. The same icon should not mean “select” on one screen and “confirm” on another. Color may reinforce team identity or status, but it should not be the only way to distinguish either. A button's visible label should be reflected in its accessible name for speech input [S264].

Focus movement should not change context or commit actions [S289]. Changing an input should not unexpectedly navigate or activate a match [S290]. Repeated help controls should have consistent placement [S288]. Single-character shortcuts, if any are approved, must be disableable, remappable, or active only when the correct component is focused [S287]. Simultaneous input mechanisms should not be unnecessarily restricted [S293]. These guidance points should be translated into feature-specific test cases; they are not proof of conformance.

### 14.7 UX acceptance method

Use task-based sessions and cross-device checks. Example tasks: “find a match without accepting a bot”; “accept the disclosed bot fallback”; “spin, use one allowed mitigation, and explain its cost”; “place a unit without dragging”; “lock the plan and describe what is now hidden”; “find the reason for one damage event”; “change audio and reduce motion”; and “return to help without losing the current plan.” Record the actual sequence, errors, requests for help, and whether the participant's interpretation matched the rules. Do not pick a sample size after seeing which design variant won. Thresholds are TBD until the feature, risk, and participant population are defined.

A visual polish review is not a usability test. A headless screenshot can catch clipping or missing assets; it cannot establish that a player understands the layout or that a phone is comfortable to operate. A successful build is not evidence of conversion, retention, preference, accessibility compliance, or fairness.

---

## 15. Art direction, animation, sound, and motion

### 15.1 Visual identity

The product direction is cartoon. The final style should create a coherent world and readable units, not imitate Slotbound's pixel art or the visual identity of another game. A cartoon style can combine distinctive silhouettes, expressive proportions, bold value groups, purposeful materials, and clear VFX. The exact palette, line weight, camera, scale, lighting, model detail, texture resolution, and rendering budget remain TBD.

Design the art system from gameplay information outward. A player should recognize team ownership, unit role, health state, target, damage type if relevant, evolution state, and active status in motion and at phone scale. Shape, outline, position, value contrast, and labels can reinforce state. Color can be a helpful redundant cue but should not carry the only meaning. Distinguish friendly and hostile entities without relying solely on red/green opposition. Accessibility guidance on use of color and non-text contrast can inform audits [S243][S260].

Use original assets or assets with verified source and license. The local `image-search/` folder contains exploratory competitor images with incomplete provenance; those files are not assets for production. Do not trace a screenshot, duplicate a competitor's character silhouette, or infer a license from a search result. For every model, texture, audio file, font, and UI element, record the source, license, version, modifications, attribution requirements, and distribution scope. The current prototype includes public assets and license files; each asset still needs its own provenance review [research/06-toolchain.md].

### 15.2 Visual hierarchy and animation grammar

Animation can communicate a state transition and reinforce the relationship between the slot and the battlefield. It should not obscure the information required to make or evaluate a decision. A spin animation should communicate which reels are moving, when the result becomes final, and whether the player still has a mitigation action. A summon animation should connect the generated output to the unit. An evolution animation should make the before/after relationship visible. A damage animation should identify attacker, target, effect, and result. A lock animation should signal commitment without revealing the opponent's plan.

The animation system can be organized into layers: character animation, gameplay reaction, and interface motion. Character clips can use imported skeletal animation; reaction effects can use transform, material, and particle changes; interface transitions can use CSS or a UI animation system. The implementation is TBD. The current prototype uses Three.js and locally loaded assets; it does not establish a final animation pipeline. The historical 9-clip budget, 55 FPS target, millisecond timings, particle limits, and draw-call budgets are not validated and remain unapproved [research/07-animation-mechanics.md].

Maintain a motion grammar with standard terms: anticipation, action, impact, follow-through, recovery, and idle. Use them to communicate what happened, not as a mandatory flourish for every button. Important effects should remain skippable or reducible if the product supports it. A reduced-motion setting should simplify camera shake, reel movement, particles, zooms, and repeated pulsing while preserving the same state information, outcome, and action timing. The game should not force continuous movement when a static indicator would communicate the same rule.

### 15.3 Performance-aware presentation

Rendering quality may vary by device class, but simulation results must not. The same authoritative event log should be displayed with fewer particles, lower shadows, or simplified post-processing on a constrained device. Animation throttling, frame drops, backgrounding, and reduced-motion settings must never change damage, target choice, timing of server deadlines, or rewards.

Performance budgets should be set from actual target devices and representative scenes. Measure cold start, asset download, decode time, memory, GPU load, CPU time, frame pacing, input latency, battery and thermal behavior. Repo size is not install size or decoded memory. The current public directory is about 37MB in this checkout, but that does not establish final download size. The prototype's Vite build reported a large JavaScript chunk warning; the local headless smoke and Pages build guard do not prove Android performance [M1][M2][M15][M16]. Android guidance on system tracing is a diagnostic reference, not a benchmark of this game [S65].

### 15.4 Audio design

The prototype has locally referenced sound effects but no established music system. A complete audio plan should map each game event to a sound category, priority, concurrency rule, mix bus, user setting, and accessible text or visual cue if the sound carries information. Candidate categories include UI confirmation, reel movement, symbol stop, line completion, summon, evolution, attack, impact, shield, objective hit, round transition, win, loss, and notification. Every new file needs a provenance and license record.

Audio should support clarity without making silent play inferior. Provide master, music, and effects controls as appropriate; remember user settings; avoid autoplay before a gesture where platform rules or user expectations discourage it; and prevent overlapping sounds from masking the event that matters. The accessibility audit includes WAI guidance on controlling autoplay audio on web pages [S268]; the criterion's scope should not be misrepresented as a universal rule for every native audio event.

The 2026 audio review/meta-analysis synthesized six studies and reported a positive-experience estimate with moderate heterogeneity and a prediction interval including zero; environmental sounds appeared more promising than added music in that evidence [S280]. This is a reason to test the soundscape in context, not a forecast of retention, not proof that music is harmful, and not a requirement to add environmental audio. Test sound on headphones and phone speakers, in quiet and noisy environments, with mute, captions or alternate cues where needed.

### 15.5 Camera and orientation

The current browser prototype is landscape-oriented and can show a rotation gate in portrait. The final Android orientation has not been selected. Camera angle, zoom, safe area, field of view, and board dimensions should be tested together. A forced rotation prompt should explain why the game needs the orientation, provide an alternate mode if possible, and have a properly named, focus-managed dialog. The repository has a headless test of its rotate dialog and modal behavior [M14]; that does not establish that forcing landscape is a good product decision.

The camera should keep the tactical field readable and preserve the player's relationship to their side. Avoid camera motion that reverses orientation or makes one player appear to have an advantage. If the camera auto-focuses on a decisive event, keep HUD and focus indicators visible. Provide camera stability or reduced-motion options if motion could cause discomfort. Device safe areas, notches, gesture bars, and foldable screens are untested.

### 15.6 Visual acceptance criteria

A visual review should include a matrix of desktop and mobile aspect ratios, in-game states, high and low asset quality, text expansion, RTL where supported, color-vision simulation, reduced motion, and no-audio mode. Acceptance is not “looks good on a 1440×900 screenshot.” It should verify that critical information remains visible, controls are reachable, team identity is redundant, animation does not cover state, and the fallback presentation preserves rule meaning. The target devices, thresholds, and accessibility conformance goal remain TBD.

---

## 16. Accessibility, localization, and inclusive interaction

### 16.1 Accessibility scope

Accessibility is part of product quality and competitive access, not a polish stage. The current research corpus includes WCAG 2.2 Understanding pages and local headless checks. It does not include a complete WCAG audit, Android TalkBack test, physical-device screen-reader study, or accessibility user study of SlotBrawl. The product must not claim conformance based on the presence of references or a Chrome accessibility-tree snapshot.

A design review should consider visual, auditory, motor, cognitive, and motion-related needs. The target platform and implementation may limit some interaction modes, but any restriction should be deliberate and documented. The product should preserve keyboard, pointer, touch, controller, and assistive input paths where feasible. WCAG's Concurrent Input Mechanisms guidance says not to unnecessarily restrict available input mechanisms [S293].

### 16.2 Focus, keyboard, and screen-reader behavior

Visible keyboard focus should remain distinguishable from selected, hovered, and active states [S235]. Focus order should preserve meaning and operation [S242]. A focused item should not be obscured by author content; the project has both Minimum and Enhanced guidance to consider [S262][S282]. Focus appearance has its own AAA criterion and should be reviewed as a stricter target if the product chooses it [S283].

Do not start a spin, submit a plan, navigate to a new page, or change the match context merely because a control receives focus [S289]. Single-character shortcuts should be disableable, remappable, or active only within a relevant focused component [S287]. Game grids should support a predictable roving focus model or another documented pattern. The player should be able to reach controls without a mouse, use a visible indicator, and recover from invalid actions.

Dialogs must have a meaningful role, name, description if needed, initial focus, focus containment where appropriate, and a reliable close or completion path. When closed, focus should return to the invoking element if it still exists. Required-choice dialogs should explain why Escape does not dismiss them. The repository has tested several dialogs in headless Chromium using its accessibility tree, keyboard events, and `aria` states [M13][M14]. Those tests are valuable regression checks but are not a replacement for NVDA, VoiceOver, TalkBack, or other screen-reader testing.

### 16.3 Touch, pointer, and dragging

Do not make a drag the only way to place or move a unit. WCAG 2.2's Dragging Movements criterion expects a single-pointer alternative unless dragging is essential [S284]. Pointer Gestures guidance addresses alternatives for multipoint or path-based gestures [S266]. Pointer Cancellation guidance supports avoiding accidental activation and providing cancellation or reversal where applicable [S269]. The product should offer tap/select then tap destination, or another understandable alternative, for core tactical actions.

Targets should be large enough and sufficiently separated for the chosen device and control context. WCAG's Target Size Minimum and Enhanced pages are web criteria with defined scopes and exceptions; they are not automatically native Android ergonomics laws or measurements of comfort [S240][S261]. The team should choose a target policy, test on physical devices, and record the actual CSS or dp measurements. The prototype's emulated touch tests do not establish physical touch accuracy [M11].

Hover or focus content must remain usable with pointer, keyboard, and touch. WCAG's Content on Hover or Focus guidance includes dismissible, hoverable, and persistent expectations within its scope [S285]. Avoid putting a critical tooltip behind a tap-only path with no screen-reader equivalent. Provide a way to dismiss a card preview without losing the user's current selection.

### 16.4 Color, contrast, status, and error messages

Never use color as the only indicator of team, rarity, valid placement, status, selection, or error. Use shape, icon, text, position, pattern, or accessible name as redundant cues. WCAG guidance covers use of color, non-text contrast, and minimum text contrast [S243][S260][S239]. Test actual combinations, including focus rings, icons, outlines, and adjacent backgrounds. A guideline is not evidence that a specific palette passes.

Status updates that do not move focus should be programmatically determinable where required [S263]. This is relevant to lock acceptance, queue status, phase changes, result notifications, validation errors, and reconnect state. A screen-reader user should not have to discover that an opponent offer arrived by repeatedly scanning the entire page. Announce important state changes without flooding live regions on every combat event.

Form inputs should have labels or instructions [S292]. Error messages should identify the problem and suggest a correction when the correction is known and safe [S265][S291]. Accessible names should include the visible label where applicable [S264]. Dialog controls with identical visible labels should be distinguishable through an honest accessible name; the repo's mock coin-package dialog has been updated with distinct amount names in its local audit, but there is no payment integration [M14].

### 16.5 Motion and audio

Provide a reduced-motion preference and respect system settings where supported. Avoid unnecessary continuous motion, flashing, and auto-updating content; WAI's Animation from Interactions and Pause, Stop, Hide guidance should be read in context [S236][S286]. Any reduced mode must keep the result and status legible. Do not remove an animation that conveys a critical state without replacing its information.

Provide controls for sound and avoid relying on audio alone. WAI's Audio Control page concerns web-page audio that plays automatically for more than three seconds; the game's recommendation is to begin audio in a user-controlled way and provide accessible settings [S268]. Provide captions or text cues for sound events when they matter tactically. The final mix and volume controls are TBD.

### 16.6 Localization and right-to-left support

The repository includes a self-hosted Vazirmatn Variable font and license, and headless checks have verified local font loading for selected Persian and Latin samples [M1][M2]. A screenshot review found some emoji or icon glyphs rendered as missing squares; the reason was not established and should not be attributed to the font without testing [M4]. No full Persian localization audit or multi-locale QA is recorded.

The product should design for text expansion, pluralization, date/time and number formatting, RTL flow, mirrored directional icons where appropriate, and assets that do not embed untranslated text. Some icons should not be mirrored because their meaning is not directional. A Persian-first design can keep numeric notation consistent with user expectations, but that is a localization decision to test, not a universal rule. The team should choose supported locales and define how rule terms are translated before content expands.

Localization QA should include long labels, mixed-script names, decimal values, currencies if approved, screen-reader pronunciation, right-to-left focus order, dialog buttons, and tutorial steps. Do not ship an untranslated error state. Pseudolocalization can reveal clipping before translation is complete. The actual language matrix and local support obligations remain TBD.

### 16.7 Accessibility release gate

Before a release candidate, set a clear conformance target and conduct a manual review of all critical flows with keyboard, screen reader, touch, zoom/text scaling if supported, reduced motion, color-vision checks, and physical Android devices. Record defects by severity and affected task. A browser axe scan, a Chromium AX tree, or a WAI citation can supplement but not replace that work. Accessibility acceptance is TBD until the target platform, language set, and conformance scope are approved.

## 17. Technical architecture: current prototype and future service

### 17.1 Current implementation

The repository is a browser-first JavaScript application using Three.js 0.187.0 and Vite 8.4.0. `src/main.js` owns much of the local runtime and interface, `src/slot.js` contains slot generation and line evaluation, `src/online-client.js` has a transport boundary for queue/room/action messages, and `tools/slotsim.mjs` samples a limited local grid model. The Vite build writes static output to `docs/`, uses a relative base, and runs a file/build guard. The repository includes models, UI textures, audio effects, and a self-hosted Vazirmatn font. These facts describe the current checkout, not the selected production architecture [research/06-toolchain.md][research/09-tech-and-liveops.md].

A local browser build is appropriate for rapid interaction and visual experiments. It is not an authoritative multiplayer service. No production server, account database, matchmaking queue, online RNG, persistent cloud account, analytics pipeline, Android package, payment service, or human playtest is present. The transport client seam does not mean the server exists. The current local bot is not a queue fallback. The static GitHub Pages build can host a browser prototype but cannot provide a trusted source of competitive results.

### 17.2 Architecture goals for a production slice

The future architecture should separate five responsibilities:

1. **Presentation client:** renders board, slot, UI, animations, and accessible interactions. It sends player intent and displays authoritative state.
2. **Pure rules/simulation module:** describes legal actions, slot outcomes, combat order, rewards, and versioned state transitions. It should be deterministic from an explicit state and random input.
3. **Authoritative match service:** validates both players' actions, owns match state, schedules phases, resolves outcomes, applies rewards, and persists a replayable record.
4. **Identity and progression service:** stores the minimum account state required for Level, progression, cosmetics, and support. Its schema and privacy obligations require design before production.
5. **Operations and observability:** monitors service health, match completion, queue behavior, errors, abuse, and ruleset version without collecting unnecessary personal data.

These are logical boundaries, not a mandate to use separate deployables or microservices. A small service can host multiple responsibilities initially if interfaces and data ownership remain clear. The team should not add infrastructure simply to mirror a reference architecture. Service topology, hosting vendor, database, transport, deployment model, region strategy, and cost target are all TBD.

### 17.3 Pure rules module

Move competitive logic into a rules package that can run in unit tests and in the authoritative server without access to DOM, WebGL, local storage, animation clocks, or client-only random functions. Inputs should be typed or schema-validated. The rules module should expose:

- state initialization for a versioned match;
- legal action enumeration for each player and phase;
- action validation with stable error codes;
- deterministic transition from state, actions, and random stream to next state;
- event generation in canonical order;
- end-condition evaluation;
- a ruleset manifest and hash;
- test fixtures and replay support.

The repository is JavaScript, so a TypeScript migration may be considered if schema safety and shared client/server types justify it. This is not selected. Runtime validation remains necessary even if static types are introduced. A client cannot be trusted just because it imports a shared package. Server validation must reject malformed IDs, out-of-range coordinates, illegal resources, stale phase versions, duplicate transactions, and actions outside the user's match ownership.

### 17.4 Server authority and synchronization

The product should avoid trusting a client-provided final grid, combat result, currency balance, or reward. The server can accept player actions, record them, and generate/resolve random outcomes under the approved ruleset. Clients receive only public state and each player's own permitted private state until the reveal boundary. After reveal, the server sends the validated plan and event sequence. The exact synchronization method is TBD.

Potential transports include WebSocket, HTTP with polling, or another protocol. Colyseus documentation describes one library's state synchronization model, and Nakama documents authoritative match and multiplayer concepts [S245][S247][S248]. These are vendor references, not independent comparisons or a selected vendor. The team should build a small end-to-end prototype and compare latency, reconnect, deployment, operational fit, access control, logging, cost, and development support before selection. Microsoft PlayFab's archived matchmaking page is historical/illustrative and must not be treated as current implementation guidance without reviewing up-to-date documentation [S246].

A server-authoritative model should include a per-match sequence number and a versioned action schema. The client may predict local animation for responsiveness but must reconcile with the server's accepted action. If a prediction is rejected, the client should explain the correction and not present the rejected outcome as final. The server should send snapshots or replay data sufficient for recovery from a stale client, but should not reveal hidden actions prematurely.

### 17.5 Persistence and replay

A match record should preserve the minimum data needed to validate outcome, investigate disputes, reproduce a bug, and support a player. Candidate fields include match ID, ruleset version/hash, build version, participant pseudonymous IDs, starting public state, accepted actions, random audit reference, event log, ending state, outcome classification, timestamps, and server diagnostic codes. The retained data, retention window, access control, deletion procedure, and legal basis are TBD. Do not store secrets or personal data merely because replay is useful.

A replay should not be a re-run that generates new randomness. It should reconstruct the recorded state and events or use a protected random audit trail. A replay decoder needs version compatibility and a fallback summary if an old ruleset can no longer render. Match records must be protected against tampering and unauthorized access. Support staff access should be logged. Player-visible replays may require rules on hiding private information, account IDs, and opponent actions before the agreed reveal.

### 17.6 Build, deployment, and static hosting

The repository contains a Vite build and `tools/validate-build.js` guard. Local headless and GitHub Pages workflow runs have tested selected static build properties, relative assets, fonts, dialogs, and subpath behavior [M1][M2][M14][M15][M16]. These results are tied to the builds and commits documented in the research files; they do not imply that the current branch revision or public site has been freshly tested in every browser. GitHub Pages is useful for static prototype preview, but not for an authoritative server, account data, secure payment, or competitive RNG.

Build outputs should be reproducible from lockfiles. The project should run dependency audits and review warnings, but a zero-vulnerability report at one time is not a durable security guarantee. Static and server release pipelines should tag the ruleset, client build, server build, assets, and test report. Rollback must restore a compatible ruleset or explicitly stop old matches. Do not change `docs/` manually in a way that diverges from source and the build guard.

### 17.7 Observability and reliability

A competitive service should be able to answer whether a match started, where it failed, whether both clients received the same state, whether a result was persisted, and whether a reward was granted exactly once. Instrumentation should use stable event IDs and correlation IDs that do not expose secrets. Server logs should separate expected gameplay events from warnings and infrastructure errors. Observability must be designed alongside privacy rather than bolted on through unrestricted client logging.

Reliability targets are not set. Define service-level indicators only after architecture and beta volume are known. Candidate indicators include queue creation success, match-start time, match completion, reconnect success, authoritative resolution error, reward idempotency, latency percentiles, crash-free sessions, and data integrity. Availability, error budgets, incident response, and support staffing are TBD. A single local smoke test cannot establish an SLO.

---

## 18. Security, integrity, and abuse prevention

### 18.1 Threat model before implementation

The threat model should identify assets, actors, trust boundaries, abuse cases, and mitigations. Assets may include account credentials, match actions, random outcomes, currency, rating, progression, private plans, personal data, and service availability. Actors may include an honest client, modified client, automated bot, account farmer, network attacker, compromised operator account, or a player exploiting a race. This list is a starting point, not a complete threat assessment.

The key trust boundary is between an untrusted client and the authoritative service. The client can be modified, replay messages, inspect local storage, change its clock, drop network packets, and render a false view. It must not be able to mint currency, assign a win, reveal hidden state, bypass action limits, alter a random result, or send an action for another user. The server should validate ownership, phase, state version, resources, limits, and idempotency for every consequential action.

### 18.2 RNG and result integrity

The browser prototype's `Math.random()` is suitable only for local experimentation. Online random results should be generated by a trusted, audited service using an approved random source and a policy for storing/revealing audit information. NIST's DRBG publication describes constructions but does not certify the game or prescribe a complete product protocol [S221]. A security reviewer should verify entropy handling, key storage if used, seed lifecycle, logs, replay resistance, and disclosure timing. A commitment/reveal design can be considered, but it does not automatically prevent selective aborts or prove operator fairness.

The server must prevent a client from requesting unlimited rerolls by retrying the same transaction. Each action should carry an idempotency key or equivalent stable ID. The server records whether it was accepted, rejected, or already processed. A duplicate request should return the previous result, not spend another resource. If the client loses the response, it should query the action status rather than guess and issue a second spin.

### 18.3 Hidden information and anti-cheat

Private plans should remain server-side or be encrypted/isolated until the reveal policy allows them to be shared. A client should not receive the opponent's uncommitted plan in a state object, hidden DOM field, debug log, or asset request. Tests should inspect network payloads, memory-facing state, and reconnect behavior. The design should assume a modified client can observe all data it receives.

Anti-cheat should target meaningful abuse without collecting excessive data or penalizing legitimate accessibility tools. Server-side validation and deterministic simulation are more reliable than trying to detect every modified client. Rate limits can protect queue and action endpoints. Automation detection, if introduced, needs a privacy review and a false-positive appeal path. No anti-cheat SDK or behavioral profiling system is selected.

### 18.4 Economy abuse and payment integrity

If currency or purchases are approved, a server-side ledger must enforce balance, idempotency, receipt verification, refunds, chargebacks, and product entitlements. The client should never decide that a store transaction succeeded. A callback event is a request boundary, not a verified receipt. The mock store in the prototype has no payment backend, and the code comments explicitly require server confirmation before crediting currency.

If monetization is later added, review age, platform, jurisdiction, disclosure, privacy, consumer protection, store policy, and support obligations. This plan does not provide legal advice. It also does not assume that a game with slots is a gambling product or that it can avoid regulation without analysis; the product should avoid paid wagering and cash-out by default and obtain qualified review for its actual mechanics and markets.

### 18.5 Security tests and response

Before a closed online beta, test: replayed actions; duplicate purchases; stale-phase requests; out-of-range coordinates; forged player IDs; malformed messages; overlong payloads; message floods; reconnect races; seed or private-plan leakage; queue duplication; result tampering; and unauthorized replay access. Validate data at the server boundary and keep logs that support incident investigation without exposing secrets. Run dependency review and credential scanning. Define an incident escalation owner, emergency match disable switch, rollback, player communication, and evidence preservation process before live operation.

The acceptance gate is not “no errors in console.” It is a documented threat model, implemented server-side authority for competitive outcomes, tests for identified threats, reviewed secrets handling, and a response plan. The exact external assessment or penetration test requirement is TBD with the service scope and risk.

---

## 19. Android platform plan

### 19.1 Platform status

Android is a target in the product brief. The current repository is a web application and has not produced or tested an Android APK or AAB. GitHub Pages and Vite preview are browser targets. A locally installed web view or mobile emulator, if used later, would not on its own prove store readiness or physical-device quality. The team must choose whether to package the web runtime, build a native client, or adopt another approach after testing the game loop, rendering requirements, offline behavior, controller expectations, and distribution constraints.

Capacitor or another wrapper may be evaluated, but it is not selected. A wrapper can provide distribution and device APIs but does not automatically solve native input, performance, asset loading, lifecycle, permissions, or store policy. A native engine migration is also not approved. The current browser-first code should not be rewritten solely because an old design draft names another engine.

### 19.2 Device matrix

Before a performance target is chosen, define a device matrix representing supported OS versions, GPU capability, memory class, display ratios, touch behavior, and network conditions. Include a low-end target, mid-range target, and high-end target if the release audience and budget justify them. The team should select actual devices rather than rely only on emulator settings. Device names and minimum supported Android version remain TBD.

Measure cold start, returning start, shader compilation, model decode, memory, GPU load, frame time, input-to-display latency, audio startup, thermal behavior, background/resume, battery use, and network interruption. Measure both the home and the heaviest battle state. Record quality settings, resolution, build version, server region if online, and test temperature. Android system tracing guidance can help diagnose performance; it is not a SlotBrawl benchmark [S65].

### 19.3 Orientation and responsive behavior

The current prototype is landscape-oriented and displays a rotation prompt in portrait. The target orientation is not decided. Test landscape, portrait, split-screen, aspect-ratio changes, notches, foldables, system bars, and text scaling before selecting. A forced orientation can provide a larger battlefield but can also interrupt a player and reduce one-handed accessibility. If both orientations are supported, the information hierarchy may need a separate layout rather than compressed elements.

Orientation change during a match must not reset state or duplicate actions. The app should preserve plan, selection, phase, and focus when the display rotates. A rotation prompt should have an accessible title, clear explanation, and a safe continuation path. The repo has a headless modal test for the current gate, but that does not prove users want or can use it [M14].

### 19.4 Android lifecycle and offline cases

Phone apps are interrupted. The design needs behavior for background/resume, screen lock, app process death, network handoff, OS memory reclaim, update, permission prompts, audio focus, and incoming calls. The server must be authoritative for a live match; local presentation can be reconstructed from the latest accepted state. If offline practice is supported, define its save format and whether it counts toward progression. Offline behavior is not part of the brief and remains TBD.

Do not require unnecessary permissions. Platform declarations, privacy policy, content rating, ads, sign-in access, target audience, and policy disclosures should be reviewed before submission; Google Play documentation is platform guidance, not legal advice or a completed product checklist [S35]. The final policy can change, so recheck current official documentation during release preparation.

### 19.5 Store release criteria

An Android release candidate should include signed build artifacts, reproducible versioning, target API compliance, tested onboarding, crash reporting policy, device matrix results, performance profile, asset licensing, privacy disclosures, data deletion path, support contact, store screenshots, content rating, accessibility review, and rollback/update plan. None of these is established by the current static web build. Store submission, availability, age rating, languages, and release countries are TBD.

---

## 20. Data model and versioning considerations

### 20.1 Match state schema

A versioned match state should include only fields needed to calculate or render the game. Candidate groups are:

- match identity, mode, phase, phase version, and ruleset hash;
- participant pseudonymous identity, side, Level if used, and bot/human classification;
- board cells, unit states, resources, legal action state, and public/private visibility flags;
- per-player random audit reference and generated outputs at the allowed visibility stage;
- accepted action IDs, ordering, costs, validation result, and lock state;
- event log, end condition, rating/progression result, and error state.

The actual schema must be derived from the ruleset. Do not store UI-only animation state as authoritative data. Do not send secret fields to a client and hope the UI hides them. A schema review should label each field by owner, source of truth, visibility, retention, and whether it contains personal or sensitive information.

### 20.2 Rule and client versioning

Every match should record a ruleset version. Every API payload should have a schema version. A server should reject an unsupported client version gracefully or route the user to update. A client should not reinterpret an old event log with a new rule silently. If a balance patch changes symbol odds or combat order, explain the change and make clear which matches use the old version.

A ruleset change should be atomic for a live match. The service should not update a match halfway through a round. If the server deploys while a match is live, either the match continues under the recorded ruleset or the system ends it under a documented maintenance policy. Local tests should include migrations and version mismatch behavior.

### 20.3 Data minimization

Do not collect real names, contacts, exact location, or unrelated device data merely because analytics can accept them. Use pseudonymous IDs for gameplay events and aggregate region data where possible. Keep a clear boundary between product analytics, customer support, security logs, and payment records. Define access and retention separately. Player deletion and access requests should be considered before accounts or telemetry are introduced.

## 21. Analytics, metrics, privacy, and research operations

### 21.1 Instrumentation status

No production telemetry or live-player cohort is recorded in the repository. Event names in earlier research notes are proposals only. Before adding analytics code, define the question each event answers, the minimum field set, the retention window, the consent/notice path, the access policy, and how a player can exercise relevant privacy rights. An event schema should not be added simply because an analytics SDK makes it easy.

An event should be versioned and validated at collection time. It should include a timestamp from a trusted system where necessary, a ruleset/build version, a pseudonymous session or match identifier, and only the fields required for the stated analysis. Avoid event names that encode subjective interpretations such as `bad_spin` or `rage_quit`; capture observable behavior and derive analysis labels with documented definitions. Never place authentication tokens, raw payment data, private random seeds, or hidden opponent actions in client analytics.

### 21.2 Core event families

Candidate event families include:

| Event family | Example fields | Product question |
|---|---|---|
| Launch/session | app version, platform, session ID, start/end reason | Did the app start and exit reliably? |
| Navigation | source screen, destination, action ID | Can players find the duel and help? |
| Queue | mode, Level bucket if approved, start/cancel/result, wait duration, offer type | What is the queue experience, including bot fallback? |
| Match phase | match ID, ruleset, phase, phase duration, timeout flag | Where do players stall or time out? |
| Slot action | spin ID, grid or protected result reference, action cost, outcome type | Does the slot produce expected and reproducible results? |
| Mitigation | tool, pre/post state, cost, legal state, acceptance | Are mitigations used and do they alter decisions? |
| Unit/board | placement, move, absorb/evolve, slot capacity, invalid action | Do players use the board and understand choices? |
| Resolve | event ID, action source, target, outcome, server tick | Can a result be reconstructed and explained? |
| Match outcome | win/loss/draw/timeout/forfeit/bot/server abort | What ended the match, and under which policy? |
| Progression | reward requested/granted, balance delta, idempotency key | Are rewards correct and granted once? |
| Errors | stable class, phase, retryability, client/server version | Which failures affect play or trust? |
| Settings/accessibility | preference changed, not a detailed disability profile | Are controls and settings working? |

These are examples, not the final analytics contract. A `grid` can contain strategic private information; store or send it only if the privacy, security, and competitive-integrity reviews approve the exact scope and retention. A public random audit record may be separate from analytics. Keep raw event access controlled and aggregated product analysis separated from support or moderation records.

### 21.3 Metric definitions

Define every metric with numerator, denominator, cohort, time zone, identity policy, exclusion rules, and observation window. “Retention” can mean different things depending on install, account, platform, activity window, and reinstallation policy. “Match completion” must separate completed human match, bot match, forfeit, timeout, disconnect, invalid result, and server abort. “Queue time” should include distribution and long-tail percentiles, not only an average. “Win rate” must be stratified by ruleset, mode, bot/human, skill estimate if any, Level, seat, and relevant loadout.

Candidate product measures include: first-match completion; successful plan lock; invalid action rate; no-choice outcome rate; mitigation use by state; tutorial task performance; result explanation accuracy; match duration; wait time; cancellation; disconnect; rematch; rule-help use; return by cohort; crash-free session; latency; and currency reconciliation. None has a target here. A benchmark from another genre can contextualize a question but not define a pass threshold [research/01-benchmarks.md].

D1, D7, D30, ARPU, ARPPU, CPI, LTV, ROAS, and session length are not interchangeable. Retention does not identify the cause of a player's return. An event claim does not prove a mechanic improves retention. A store view does not prove willingness to pay. If the product later evaluates revenue or acquisition, use a financial and legal model based on actual markets, platform, costs, and cohort definitions. The current source notes specifically withdraw unsupported CPI and revenue values [research/01-benchmarks.md].

### 21.4 Privacy and data governance

Before an account or analytics service ships, identify the applicable jurisdictions and obtain qualified privacy/legal review. If the product serves users in the EU/EEA, assess applicable data-protection obligations, lawful basis, data subject rights, processor relationships, international transfer, age and consent issues, and retention. This paragraph is a planning prompt, not legal advice or a claim that the product is compliant.

Use data minimization. Prefer aggregation and pseudonymous IDs for gameplay analysis. Avoid collecting exact location or contacts unless a feature requires them and the product owner has approved the purpose. Provide clear notices and settings where required. Establish deletion, export, access, correction, security incident, and retention processes before collection begins. Keep child safety and age-rating obligations in scope if younger users may access the game; the intended age range is TBD.

Separate operational logs, product analytics, moderation cases, crash reports, account records, and payment records. Limit staff access by role and log administrative access. Redact secrets in client errors. Do not use game telemetry for unrelated profiling without explicit review and disclosure. A privacy review should include the full event schema, vendor SDK behavior, storage location, access controls, and deletion flow.

### 21.5 Research operations

Human studies require a written research question, participant-facing consent, recruitment criteria, compensation policy, protocol, data handling plan, analysis plan, and a point of contact. The team should consider accommodations, screen readers, motion sensitivity, language, and prior game familiarity. Formative sessions can be valuable even at small scale, but findings should be described as specific observations rather than population estimates.

Store a version of the tested build, ruleset, scripts, tasks, and analysis. Keep anonymized notes separate from identifiable contact data. Report exclusions and null results. A researcher should not use participant data to alter matchmaking or reward outcomes without a separately reviewed product purpose. Publication-level counts in the source ledger should never be conflated with prototype user research; direct human research is still zero.

---

## 22. Verification, QA, and human validation plan

### 22.1 Existing local evidence

The repository records a set of local engineering tests: clean install and build guard, static path validation, font and asset loading checks, headless browser smoke tests, slot sampling, hero roster interactions, battlefield placement, keyboard navigation, touch emulation, dialog accessibility-tree checks, and a GitHub Pages workflow/deployment validation at documented commits [M1–M16]. They are useful regression evidence. They have important limits: headless Chromium is not a physical phone; a simulated pointer is not a human touch interaction; the Chrome accessibility tree is not a screen reader; a build workflow is not a gameplay test; `slotsim` is not a full duel simulator; and no human user study has been conducted.

Before using a local measurement in a release decision, verify whether it applies to the current checkout and exact build. A historical Pages deployment at an earlier SHA does not prove the current PR branch has been deployed. A smoke test can pass with debug fixtures and still fail in natural play. The plan should link each QA claim to a reproducible test artifact or a current command, not rely on copied results from an older version.

### 22.2 Test pyramid

Use multiple levels of validation, each with a different purpose:

- **Static checks:** formatting, type checks if adopted, dependency/license checks, build validation, asset path validation, schema validation.
- **Pure unit tests:** symbol weights, line rules, resource accounting, placement legality, combat functions, match state transitions, timeout behavior, and idempotent transactions.
- **Property and fuzz tests:** invariants under many generated states, malformed messages, impossible resource combinations, and action order permutations.
- **Deterministic simulation:** self-play, seat mirror, strategy profiles, outcome distribution, loadout interactions, bot rules, and balance variants.
- **Browser integration tests:** user flows, error states, queue transitions, dialogs, focus, action pending/acknowledgement, and reconnect simulation.
- **Device tests:** physical Android devices for controls, performance, orientation, audio, backgrounding, connectivity, accessibility settings, and thermal behavior.
- **Security tests:** authority boundary, client tampering, replay, request duplication, secrets, and data access.
- **Human studies:** comprehension, usability, perceived fairness, agency, onboarding, interruption recovery, and result explanations.
- **Live service monitoring:** queue quality, crashes, disconnects, reward integrity, incidents, and support signals after release.

No single level replaces another. Passing every unit test does not establish that a player understands the rules. A positive interview does not prove server security. A balanced simulator does not prove a fair human experience.

### 22.3 Rules and simulation test suite

For the slot module, maintain fixtures for every symbol and line rule, wildcards, multi-line outcomes, ambiguous interpretations, no-line outcomes, retry cap, fallback, full capacity, duplicate conversion, and invalid resource states. Assert that final probabilities and raw weights are not mislabeled. Compare simulation with exact enumeration where possible. Test multiple seeds and report variation.

For combat, test each event type, order, trigger count, death boundary, shield interaction, area target set, objective damage, timeout, tie, and invalid action. Add replay tests that produce the same final state hash from the same accepted action log and random source. Mirror the sides. Vary rendering frame rate without changing the simulation. Test a match that ends in each supported result category. Every balance change should include a regression summary so a patch cannot silently change a rule without a version bump.

For network flows, test joins, retries, cancellation races, stale tickets, concurrent lock requests, disconnect at every phase, reconnect, server restart, duplicate reward, client version mismatch, and delayed messages. Use a simulated network with latency, packet loss, reordering, and disconnection. The final performance and latency thresholds are TBD; the tests should first establish the distribution and failure behavior.

### 22.4 User research test charters

**Comprehension charter:** give a new participant access to a practice match without an explanation. Observe whether they can identify phases, own side, legal actions, hidden information, and lock behavior. Ask for a plain-language explanation of one slot outcome. Do not prompt with the answer before recording their initial model.

**Agency charter:** provide states in which a raw result has multiple possible uses. Observe whether participants identify options, compare costs, and explain why they choose one. Record whether the options are actually meaningful, not only whether participants say they like choice. Compare behavior across selected variants only when the rules are controlled.

**Fairness charter:** use a defined set of match outcomes and ask participants to predict likely outcomes, report perceived fairness, and explain causes. Include good, bad, and ambiguous results; do not only show the preferred variant. Separate rule comprehension, control, perceived fairness, actual win rate, and emotional response.

**Onboarding charter:** compare an explicit, contextual, and reference-based tutorial variant if the product question justifies it. Measure task success, errors, memory, perceived usefulness, fatigue, and voluntary help use separately. Research suggests tutorial outcomes vary by game complexity and context; it does not establish a universal best method [S250][S251][S277].

**Accessibility charter:** include keyboard-only, touch-only, screen reader, zoom/text scaling, reduced-motion, and color-vision tasks with qualified participants or reviewers. Observe real tasks on target hardware. A proxy audit can find code issues but cannot speak for every user's experience.

For every charter, specify participant criteria, task sequence, counterbalancing, data fields, consent, stop condition, and analysis before the session. Sample size and pass threshold are TBD until the question and risk are stated. A handful of observations can identify a severe blocker but cannot prove a population-wide percentage.

### 22.5 Release candidate acceptance gates

A first external online beta should not start until:

- the ruleset is explicit and versioned;
- the full-duel simulator covers the chosen rules and reports uncertainty;
- known Nudge, RISK, spell timing, and reset inconsistencies are fixed or intentionally specified and regression-tested;
- both seats produce equivalent outcomes under controlled conditions or differences are explained by intended rules;
- server-side authority, action validation, idempotency, disconnect policy, and result persistence exist;
- bot identity and fallback behavior are clear;
- private planning remains private until the designed reveal boundary;
- privacy, support, incident, and analytics processes are reviewed;
- Android packaging or the chosen target platform path has been demonstrated on physical devices;
- human sessions have assessed the core plan, slot, lock, resolve, result, and accessibility path;
- known defects are triaged by impact and an owner has accepted any residual risk.

These are qualitative gates. Numeric thresholds for crash rates, wait time, frame-time, comprehension, win-rate parity, or retention must be defined separately and justified. No unverified threshold is copied from a competitor or historical draft.

### 22.6 Regression and documentation discipline

Every fix should include the test that would have caught the regression. Keep source code, build output, documentation, and evidence aligned. If a test uses a debug hook, fixture, seed, emulated touch, or simulated network, say so. If a test fails, preserve the failure and context rather than replacing it with a passing run without explanation. If an asset changes, rerun license and build checks. If a rule changes, increment the ruleset and update tutorial, help, analytics, simulator, and result explanations together.

---

## 23. Content operations, live service, and monetization boundaries

### 23.1 Content operations are a future capability

A competitive online game needs a way to publish rules, fix defects, communicate changes, monitor service health, and support players. This does not imply that daily missions, seasons, battle passes, clans, or monthly units are required. The live-ops document explicitly keeps cadence and features open [research/09-tech-and-liveops.md]. The first service should operate the core duel reliably before adding a content treadmill.

A balance update should include change rationale, ruleset version, affected modes, player-facing summary, simulator comparison, known side effects, rollback plan, and support notes. Do not tune probabilities on a live service without a record of the old and new distributions. If players can be mid-match during deployment, the match should remain on its original ruleset or use a disclosed maintenance path.

Content cadence should be selected after the team understands player demand, operating capacity, QA cost, moderation load, and the impact of changes on the competitive meta. Announced future dates are not completed events. In the audit, official patch entries contain some dated December 2, 7, and 8 additions after the December 1 snapshot; those are explicitly not evidence of what was live on December 1 [research/17-competitive-source-audit.md].

### 23.2 Monetization is undecided

The brief does not establish whether the product is free, paid, ad-supported, or funded through in-app purchases. The repository has a mock store interface and a checkout request hook but no connected payment provider. There is no validated price, conversion rate, advertising fill, ARPU, payer share, CPI, LTV, or ROAS forecast. The old illustrative figures in research notes were withdrawn because their sources and definitions did not match [research/01-benchmarks.md].

If monetization is later considered, compare only options the owner approves and evaluate user experience, platform rules, legal requirements, privacy, support cost, and competitive fairness. Possible categories for investigation include cosmetic purchases, optional convenience, a paid product, or non-intrusive advertising; none is selected. Avoid paid odds, paid tactical power, or paid rerolls that alter ranked probabilities as the default integrity boundary. Any proposed exception requires an explicit brief change and review.

### 23.3 Ads and purchases, if in scope

Ads can interrupt a competitive experience, expose users to third-party tracking, and create platform policy obligations. If rewarded ads are considered, the player should opt in, know the exact reward, and not be forced to watch to remain competitive. Ads should not be inserted into a hidden planning phase or reveal private information. Measure opt-in and completion separately from retention; a high completion rate does not prove a good experience.

Purchases require a secure server ledger, receipt validation, idempotency, restore flow, refunds, chargebacks, support, price disclosure, currency conversion, and age/jurisdiction review. The UI should make the purchased item and its effect clear. If it is cosmetic, it should not change hitboxes or team identification. If it changes convenience or options, assess whether it provides a competitive advantage. The server, not the client, grants value after verified transaction.

### 23.4 Safety, support, and community

The brief does not request chat, voice, user profiles beyond gameplay identity, social graphs, clans, or user-generated content. Do not add them by default. Each can create harassment, privacy, moderation, and support obligations. A one-versus-one game still needs a report path if users can interact, invite, or communicate. If the product provides names or avatars, define impersonation and abuse handling.

Support should be able to identify a match and version without exposing hidden plans to unauthorized staff. A dispute flow should collect a match ID and issue category, not ask a player to send private credentials. Support access to replay data should be audited. Define standard responses for payment problems, account access, disconnect, bot match, result dispute, and privacy request only after those systems exist.

### 23.5 Live readiness

Before any service launch, assign operational ownership, on-call coverage, incident severity, communication channel, rollback procedure, status page decision, and data preservation rules. The team should define how to pause queue entry if a game-breaking exploit appears. A live balance change needs an approval path and regression tests. The current repository does not establish staffing or operating costs; owner and service model are TBD.

## 24. Delivery roadmap and decision gates

The roadmap is organized around evidence and dependency gates rather than calendar dates. Team size, budget, ownership, and release window are unknown, so dates would be invented. A phase can overlap only when its dependencies are understood and the work does not prematurely lock unresolved rules.

### Phase 0 — Product brief and ruleset framing

**Purpose:** turn the broad brief into a short list of decisions that determine the first playable slice. Confirm the intended 1v1 flow, hidden-information boundary, whether the first slice is local or online, which permanent progression is essential to test, and what Android target is realistic. Record decisions separately from hypotheses. Do not choose a production stack or add monetization just to fill an architecture diagram.

**Exit evidence:** approved product brief; explicit non-goals; minimal game state and round sequence; list of open rules; initial risk register; source and prototype boundary; owner for each decision. The output is not a fully balanced game. It is sufficient to build a deterministic experimental ruleset.

### Phase 1 — Repair and isolate the local prototype

**Purpose:** make the current local loop trustworthy enough for simulation and observation. Audit state transitions, spin cost, Nudge gating, RISK rollback, spell availability during resolve, between-round reset behavior, board capacity, outcome messaging, and invalid actions. Separate pure rules from rendering where practical. Add regression tests before adjusting behavior.

**Exit evidence:** documented prototype rules; tests for every current action; known defects fixed or explicitly retained as test conditions; a test build that can reliably run complete local matches; a clear indication that the local bot is not the production queue bot. Do not claim fairness merely because the bugs are fixed.

### Phase 2 — Simulator and rules alternatives

**Purpose:** implement a reproducible grid and duel simulator for the selected candidate rules. Include seat mirror, outcome vector, resource accounting, mitigation, capacity, evolution, combat order, and relevant bot or agent policies. Compare a small number of alternatives with clear decision questions.

**Exit evidence:** versioned simulator; fixtures shared with the game code; independent seeds; uncertainty reporting; distribution summaries; no-choice and overflow metrics; self-play and seat analysis; documented assumptions. The simulator is an analytical tool, not user research.

### Phase 3 — Formative usability and fairness research

**Purpose:** learn whether players understand the slot, choices, lock, hidden planning, and result. Test tutorial and UI variants only when the task is defined. Include the relevant accessibility path and avoid treating a small sample as a market estimate.

**Exit evidence:** protocol, consent, tested build/ruleset, task observations, errors, analysis, limitations, and a prioritized issue list. If the participants cannot reliably explain key decisions, return to design rather than adding content.

### Phase 4 — Online vertical slice

**Purpose:** implement one complete authoritative match end to end with two clients, a chosen transport, a chosen queue policy, a ruleset version, and a clear reconnect/fallback policy. A production-scale backend is not needed to validate every aspect, but the slice must exercise the real trust boundary.

**Exit evidence:** server-controlled actions and outcomes; hidden plans remain hidden; match start/lock/reveal/resolve/result work across clients; duplicate and stale requests are safe; disconnect behavior is deterministic; match records are replayable; bot fallback is disclosed; no client can mint rewards or alter a result. Security review and queue simulation are required before public exposure.

### Phase 5 — Android prototype and device validation

**Purpose:** choose packaging/engine path based on the product loop, then measure performance and control usability on physical devices. Test lifecycle, orientation, audio, asset loading, network changes, and accessibility.

**Exit evidence:** reproducible package; supported-device definition; performance and crash results; interaction tests; safe lifecycle recovery; privacy and platform review; resource and asset provenance; no claim based solely on a browser preview.

### Phase 6 — Closed beta and live readiness

**Purpose:** validate real queue behavior, match completion, fairness signals, support, and progression with a defined cohort. Select metrics before collecting data. Monitor bot acceptance separately from human-match outcomes. Keep live changes versioned.

**Exit evidence:** operational owner and incident plan; privacy review; queue and result integrity; metric definitions and quality thresholds; human research synthesis; issue triage; rollback procedure; support capability; release decision by an accountable owner. No retention or revenue target is set until the cohort and business model exist.

### Phase 7 — Public release and iteration

**Purpose:** release only after product, platform, security, legal, accessibility, and operations gates are met. Prioritize stability, understandable changes, and fair competition over a pre-announced content cadence.

**Exit evidence:** signed release artifacts; approved platform disclosures; current policy review; support readiness; versioned rules; monitoring; rollback; update communication; and verified accessibility and performance results. A launch is not the finish line; it begins a measured operations cycle.

### 24.1 Dependency graph

The dependency structure is more important than a schedule:

- **Ruleset → simulator → balance comparison.** A simulator cannot answer questions about rules it does not encode.
- **Pure resolver → authoritative server.** Server authority is easier to build and validate when simulation is deterministic and isolated.
- **Queue policy → bot behavior → matchmaking evaluation.** Bot difficulty and disclosure depend on the queue's offer policy.
- **Progression power policy → Level use → matchmaking inputs.** If permanent upgrades affect power, a Level-only search may not produce parity.
- **UX and controls → Android package choice.** Device tests should inform packaging and screen layout rather than follow a prematurely chosen framework.
- **Event schema → privacy review → analytics release.** Data collection requires an approved purpose, field set, and governance.
- **Human evidence → release claims.** Product language must reflect what was tested and cannot extrapolate beyond the sample.

### 24.2 Stop and rollback criteria

A gate should include a stop decision, not only a list of work. Stop if a critical action can be duplicated or forged; if a hidden plan is exposed before reveal; if the result cannot be reproduced or explained; if an unresolved slot bug can change rewards; if the bot is undisclosed; if privacy or payment data is handled without review; or if the target device cannot sustain the tested experience. Roll back or disable queue entry if an exploit changes competitive outcomes, a ruleset migration breaks live matches, or reward grants become inconsistent.

Quantitative triggers remain TBD. A team should not wait for a numeric threshold if a severity-one integrity bug is found. Conversely, small fluctuations in an unvalidated retention metric should not drive a balance patch without a defined analysis plan.

---

## 25. Product risk register

Risk probability and impact are not scored numerically here because neither has been estimated. The table identifies a failure mode, why it matters, and what evidence or control should reduce uncertainty.

| Risk | Why it matters | Mitigation / evidence needed | Status |
|---|---|---|---|
| Slot outcome dominates player agency | Players may attribute wins and losses entirely to luck | Full-grid/duel simulation; alternatives for conversion; human fairness and agency testing | Open |
| Retry/fallback changes effective probabilities invisibly | Raw weights may be mistaken for final odds | Version generator, compute accepted distribution, disclose guarantee, test with fixtures | Known prototype property; product rule open |
| Nudge can be used in invalid or repeated states | Duplicate settlement or race can corrupt results | Explicit state machine, idempotent action, regression tests and server validation | Known prototype defect in research notes |
| RISK rollback is incomplete | Unit or reward can persist or duplicate after a loss | Remove or rewrite the mechanic, model every reward type, test board/bench transaction | Known prototype limitation |
| Spell actions remain available during resolve | Product may promise an automated reveal but permit post-lock changes | Decide response window; gate actions by phase; test lock semantics | Known prototype mismatch |
| Intermission upgrades reset | User sees a reward that does not persist as expected | Define lifetime and persistence; test state transition and UI language | Known prototype defect for two upgrade effects |
| Account progression creates power disparity | Equal Level may not mean equal combat strength | Define power policy, normalize or match power; simulator and user test | Open |
| Level is used as a skill proxy | Poor match quality or long queues | Separate Level from skill; simulate policies; evaluate calibrated models | Open |
| Bot fallback is misleading | Trust and perceived fairness can be harmed | Clear disclosure, explicit choice, parity rules, outcome classification | Product target but production behavior absent |
| Hidden plans leak through client messages | Competitive advantage or cheating | Server-held private state, network inspection, reconnect tests | Online service absent |
| Client can manipulate result or currency | Competitive integrity and economy failure | Authoritative resolver and ledger, input validation, security review | Online service absent |
| Render frame rate affects combat | Different devices can produce different outcomes | Fixed-step simulation, replay test across refresh rates | Not proven for prototype |
| Result explanation is inaccurate | Players may blame the wrong action or mistrust the game | Generate from authoritative event log; test comprehension | Open |
| Match or queue can be duplicated on retry | Duplicate tickets, spins, rewards, or rating changes | Idempotency keys, stable IDs, transaction boundaries | Service design absent |
| Disconnect handling feels punitive or exploitable | Phone interruptions are common; either side can gain advantage | Define phase-specific policy, simulate races, test reconnect | Open |
| Mobile screen becomes too dense | Players may miss actions or use tiny targets | Physical-device tests, responsive layout, task-based usability | Android build absent |
| Performance affects battery or thermal state | Extended sessions may degrade on low/mid devices | Device matrix, tracing, asset budget, quality settings | Unmeasured |
| Accessibility barriers exclude players | Core decisions may be unavailable to some inputs | Manual WCAG and Android AT testing; alternate controls | Partial headless QA only |
| Assets lack usable license/provenance | Distribution or legal risk | File-level license inventory and attribution review | Needs release audit |
| Monetization pressures competitive power | Pay-to-win perception and fairness risk | Keep power purchases out of ranked by default; legal/economic review | No model selected |
| Telemetry collects more data than needed | Privacy, trust, and compliance risk | Data minimization, consent/notice, access and retention controls | No telemetry implementation |
| Content cadence exceeds team capacity | Quality, operations, and balance regressions | No cadence promise; estimate QA and support costs first | Open |
| Small research sample is overgeneralized | False confidence in product choice | Label formative evidence; use appropriate design and uncertainty | No product studies yet |
| Source count is mistaken for product validation | Planning and marketing may overclaim | Keep URL, study, prototype-user-study, and build-test counts separate | Guardrail in this document |

### 25.1 Risk ownership

The product owner should assign an accountable decision-maker to each open high-impact risk. Engineering owns testable state and service invariants; design owns player-facing rule clarity; research owns protocol and interpretation; operations owns incident and support readiness; privacy/legal specialists review data and distribution obligations. This is a responsibility model, not an assignment of named people. Names, escalation, and schedule are TBD.

---

## 26. Decision register and unresolved questions

The following register is intended to become the single place for closing high-impact decisions. The “decision owner” field should be completed by the team. “Decision due” is not set because no schedule or staffing was provided.

| ID | Question | Options to investigate | Evidence needed | Owner | Status |
|---|---|---|---|---|---|
| D-01 | What is the minimum playable online duel? | One round, multi-round, or another structure | Product brief clarification, simulator, playtest | TBD | Open |
| D-02 | What exactly is hidden until reveal? | Slot result only, complete plan, selected actions, or mixed visibility | Threat model, UX test, network inspection | TBD | Open |
| D-03 | Does the final product guarantee a valid line? | Natural sample, disclosed retry, or fallback choice | Exact distribution, no-choice analysis, fairness test | TBD | Open |
| D-04 | What are the final symbols and line rules? | Minimal symbol set and explicit paths | Full-grid prototype, readability study, simulator | TBD | Open |
| D-05 | What actions modify a spin? | Nudge, reroll, hold, conversion, none, or combination | Choice quality, probability effects, human test | TBD | Open |
| D-06 | What is the final board geometry? | Current 4×5 prototype or smaller/larger variant | Placement simulator, phone usability, combat duration | TBD | Open |
| D-07 | How does a match end? | Objective destruction, rounds, time, draw/forfeit rules | Core design, fairness analysis, test | TBD | Open |
| D-08 | Do players act during resolve? | Fully automatic or explicit non-reaction response window | Simultaneous-planning interpretation, input/accessibility test | TBD | Open |
| D-09 | What permanent progression affects combat? | Cosmetic, sidegrade, normalized unlock, power progression | Ranked fairness and progression research | TBD | Open |
| D-10 | How does Level inform queue search? | Hard gate, soft preference, staged widening | Queue simulation and user-facing explanation | TBD | Open |
| D-11 | Is a separate skill rating needed? | No rating, Elo baseline, uncertainty-aware rating | Data/simulation and policy objective | TBD | Open |
| D-12 | When and how is bot fallback offered? | Offer, automatic disclosed substitution, continued search | Queue simulation, bot policy, player preference | TBD | Open |
| D-13 | What is the monetization model? | Paid, cosmetics, ads, IAP, none | Owner decision, financial/legal/privacy review | TBD | Open |
| D-14 | Which orientation is supported? | Landscape, portrait, both responsive | Device test and usability | TBD | Open |
| D-15 | What packages the Android client? | Web wrapper, native client, engine migration | Vertical-slice performance and lifecycle tests | TBD | Open |
| D-16 | What is the production transport/host? | Candidate service/transport options | Prototype, cost, latency, operations, security review | TBD | Open |
| D-17 | What telemetry is essential? | Minimal event schema per approved question | Privacy review and research plan | TBD | Open |
| D-18 | What conformance/accessibility target is adopted? | WCAG target, Android AT support matrix | Manual audit and specialist review | TBD | Open |

A decision should close only when the team records the chosen option, rationale, alternatives rejected, affected ruleset and screens, evidence limitations, test plan, owner, and review date. If the decision later changes, update the relevant source code, help, simulator, analytics, and test cases. A choice in the register is not approval for unrelated scope.

## 27. Evidence synthesis and design implications

### 27.1 What the evidence supports

The audit supports a cautious product-development process, not a set of final feature decisions. Slotbound's official pages and independent editorial coverage make it a relevant primary mechanic reference for a three-by-three slot-to-unit loop, absorption/evolution, and layered synergies [S11][S12][S201]. Official achievements support that multiple lines and a Shift/Nudge-type action are part of that game's observable goals, but do not reveal the complete payline map or odds [S202]. Patch notes show that developers have adjusted tooltips, refresh information, controls, damage summaries, performance, and trigger behavior [S204][S205][S206][S207][S208]. Those are useful prompts for our own rules, UX, and regression-test questions; they are not evidence that copying the same details will improve SlotBrawl.

The broader empirical corpus gives methods and boundary cases. Research on randomly assigned rewards and perceived fairness illustrates that framing, outcome desirability, and perceived skill can shape how systems are interpreted; the studies often involve reward systems unlike a non-monetized tactical spin [S249][S256][S257][S258]. Work on fairness in a deliberately low-skill game and surveys of luck perception are adjacent, not direct PvP validation [S270][S271]. Analysis of online CRPG discussions can reveal expressed preference themes but is self-selected [S272]. Experiments in FPS deathmatch and balancing demonstrate how a local policy can be tested, not a universal matchmaking formula [S273][S274]. Platform and commercial-game data studies have context-specific populations and definitions [S254][S253].

Research on visual embellishment, agency, tutorials, and game audio is relevant to presentation and onboarding experiments, but does not create forecasts. The visual embellishment studies suggest that visual appeal and perceived competence should be measured separately [S275]. A small paired study across game mechanics highlights agency, merit, and fairness as dimensions to ask about, while its sample and task limit broad generalization [S276]. A tutorial field experiment, a mobile-game laboratory study, and a 47-person pilot report different outcomes in different contexts, supporting comparison rather than a universal “best tutorial” [S250][S251][S277]. A large Foldit tutorial study reports behavior and retention as distinct outcomes, in a human-computation game rather than PvP [S278]. The game-audio meta-analysis includes only six studies, has moderate heterogeneity, and a prediction interval that includes zero; it should guide a contextual test, not a retention target [S280]. The gesture-game usability review demonstrates method heterogeneity rather than a single metric [S279]. Interviews on narrative agency are informative about dimensions of agency but are not causal estimates for a short duel [S281].

### 27.2 What evidence cannot support

No cited source in this audit establishes the final SlotBrawl symbol weights, exact line geometry, match duration, unit roster, combat formula, permanent upgrade tree, bot policy, Level band, Android performance budget, monetization model, retention KPI, or probability threshold. No source shows how SlotBrawl users perceive its own output or whether the current prototype is enjoyable. No competitor page proves that its interface produces a positive outcome. No simulation preprint can substitute for a participant study. A large number of complete URLs cannot overcome a lack of direct product validation.

The plan therefore avoids copying percentages from other games into a target. It does not use retention benchmarks as acceptance criteria, sales claims as product-market fit, a study's sample size as the project's sample size, or vendor guides as architecture selection. It also avoids deriving an ad or IAP model from search/catalog rows. Source limitations are not footnotes to be dropped in a presentation; they travel with the recommendation.

### 27.3 Evidence-to-design translation rules

For every recommendation in this plan, use a traceable chain:

1. state the observation in source-specific language;
2. identify what population, game, version, and outcome it represents;
3. identify the mechanism that might transfer to SlotBrawl;
4. name the differences that limit transfer;
5. formulate a testable product hypothesis;
6. state the measurement that could disconfirm it;
7. keep the decision open until the owner reviews results.

Example: “A study found that a particular draw condition was perceived as more balanced in its task” is a bounded observation. “Therefore SlotBrawl should force draws” is not a valid direct inference. A responsible translation is: “Test whether the timing and framing of a simultaneous reveal changes perceived balance, while separately measuring behavior and objective outcome.” The result could show no benefit or a negative effect; the plan should allow that outcome.

### 27.4 Source independence and count integrity

The source audit has 102 unique, complete, relevant URLs. The count is not the number of empirical publications. The research portion includes 20 distinct primary empirical publications, two evidence reviews (one systematic review/meta-analysis), and one simulation/method preprint. Several URLs within one publisher or platform can represent separate pages, while mirrors and cross-posts of the same work are deduplicated. WAI guides are separate technical URLs but not empirical studies. Product and patch pages are evidence of publisher statements, not studies. The five shell-only Slotbound patch refetches, the post-snapshot Android Media3 page, partial specifications, and provisional competitor estimates remain outside the current hard count [research/17-competitive-source-audit.md].

The audit snapshot is 2026-12-01. Later-dated notes on a page, including TFT additions dated December 2, 7, and 8, are recorded as after the snapshot and are not used to describe the live state on December 1. Future plan revisions should either preserve that historical snapshot or create a new dated audit. They should not silently edit the access date to fit a later content update.

### 27.5 Research backlog after this plan

The next research priority is not more source volume merely for its own sake. It is direct product evidence: formative play sessions, physical Android testing, and a full-duel simulator. Additional sources may be useful when they answer a specific unresolved design question—such as probability disclosure, simultaneous planning, bot acceptance, privacy, or mobile control—but new catalog entries should not be counted until full content, relevance, canonical uniqueness, and limitations are recorded. The 100-URL threshold is already met. Research quality now depends on synthesis and product validation, not on growing a headline count.

---

## 28. Requirements and evidence traceability

This matrix ties each explicit brief item to the design work and current implementation boundary. A future task should retain the requirement ID so a change can be followed from brief to design, code, test, and release evidence.

| Requirement ID | Brief requirement | Plan location | Current repository status | Required release evidence |
|---|---|---|---|---|
| BR-01 | Online 1v1 duel | Sections 5, 6, 12, 17 | Local browser game against bot; no production server or human PvP | End-to-end two-client match, server authority, queue and disconnect tests |
| BR-02 | Simultaneous hidden planning | Sections 5, 6, 14, 18 | Local planning flow; no two-client secrecy or synchronized lock proof | Network inspection, private-state boundary, lock/reveal tests, human comprehension |
| BR-03 | Slot-like 3×3 tactical generator | Sections 7, 8, 9 | Prototype has 3×3, 10 symbols, 8 paths, weighted sampling with retry/fallback | Approved ruleset, exact/estimated odds, simulator, disclosure, event tests |
| BR-04 | Controllable luck | Sections 7, 8, 11 | Nudge and other local actions exist with known defects; final actions not selected | Tested agency model, fair costs, no-choice analysis, user study |
| BR-05 | Permanent progression | Section 11 | Local upgrades and save data exist; no production account service | Approved progression policy, persistence, power normalization, economy tests |
| BR-06 | Level-informed matchmaking | Section 12 | UI/transport seam; no production queue or Level policy | Queue simulation, calibrated policy, privacy and fairness test |
| BR-07 | Bot fallback | Section 12 | Local bot behavior only; no production fallback offer | Human-readable disclosure, policy, parity tests, acceptance analysis |
| BR-08 | Cartoon visual direction | Section 15 | Prototype has local Three.js art; final art style not approved | Original art bible, license inventory, device readability and performance QA |
| BR-09 | Android target | Section 19 | No APK/AAB or physical Android QA | Chosen package path, device matrix, lifecycle/performance/accessibility release evidence |
| BR-10 | Product decisions must be research-aware | Sections 0, 3, 27 | 102 complete relevant URLs; 20 primary publications; 0 prototype studies | Versioned audit, direct usability/fairness research, careful claim boundaries |

### 28.1 Evidence-to-feature traceability

| Design question | Relevant evidence | Safe interpretation | Next validation |
|---|---|---|---|
| How does a random outcome become useful? | Slotbound pages and achievements; fairness and reward studies [S11][S12][S202][S249][S270] | A slot-to-unit and absorption loop is a reference; desirable output and perceived fairness can be context-dependent | Prototype several output-conversion rules; simulate; observe player choices |
| Should a tutorial be implicit or explicit? | Large-scale tutorial work, mobile game study, pilot training study [S250][S251][S277] | Effects vary by game and metric | Compare variants and measure task learning, fatigue, usefulness, and later recall separately |
| How should a duel be balanced? | FPS one-on-one test, draw/balance study, matchmaking model paper [S273][S274][S253] | Local interventions can be studied; context and objectives matter | Define skill, power, and policy; simulator plus human fairness test |
| How should agency be measured? | Mechanic interview/paired study and narrative agency interviews [S276][S281] | Agency is multi-dimensional and context-specific | Ask about choice, merit, expectations, and actual behavior in SlotBrawl |
| How should visual polish be measured? | Visual embellishment studies [S275] | Appeal and competence should not be conflated | A/B art variants with comprehension and task measures |
| Should audio be added? | Six-study review/meta-analysis [S280] | Effects appear context-dependent; uncertainty remains | Test quiet/noisy conditions, audio on/off, accessibility cues, and player response |
| How should mobile input be handled? | WAI Understanding set and local headless tests [S240][S266][S269][S282–S293][M11–M14] | Standards inform test cases; headless evidence is incomplete | Physical device, keyboard, screen reader, touch alternatives, and conformance review |

### 28.2 Definition of done for a design decision

A decision is not done merely because a task has closed. It is done when the game behavior is unambiguous; the player-facing explanation matches it; the simulation and client/server implementation use the same rule; tests cover normal and edge cases; versioning is defined; accessibility paths exist; relevant evidence and limitations are linked; and the owner has accepted unresolved risk. For decisions with human-impact or competitive-integrity consequences, the required human or security evaluation must also be complete.

A feature can be “implemented but not validated,” “validated for a narrow task but not broadly,” or “released with a documented limitation.” These are more informative statuses than a single done checkbox. The plan should never label a mechanic fair, accessible, retention-positive, or production-ready based only on implementation status.

---

## 29. Glossary

- **Account Level:** a progression indicator across matches. It is not automatically a skill rating or combat power measure.
- **Agency:** a player's perceived and actual ability to make choices that influence outcomes. The construct can have several dimensions and needs a task-specific definition.
- **Authoritative server:** the trusted service that validates competitive actions and determines match outcomes.
- **Bot fallback:** a disclosed bot opponent offered under an approved queue policy when a suitable human match is unavailable.
- **Battle Power:** a measure of the active combat configuration, if the product chooses to model it. Not currently implemented as a production metric.
- **Canonical URL:** the normalized source URL used to deduplicate query or scheme variants of the same content page.
- **Complete URL:** a page whose reported chunks have all been retrieved and whose relevant content has been inspected under the audit rules.
- **Evidence review:** a review or meta-analysis that synthesizes prior publications; it is not automatically a new participant study.
- **Hidden planning:** the opponent cannot observe a player's uncommitted actions before the specified reveal point.
- **Level matchmaking:** using account Level as an input to the search policy; its exact role is TBD.
- **Local prototype:** a development build running in the browser with local game state and a local bot; it is not a live service.
- **No-choice outcome:** a generated state that offers no legal or meaningful action under a specified operational definition.
- **Primary empirical publication:** a distinct research publication presenting an original empirical analysis or study; multiple conditions within one paper count as one publication for the corpus count.
- **Ruleset version:** the immutable or explicitly identified set of mechanics used to resolve a match.
- **Seat mirror:** replaying comparable inputs with player sides exchanged to detect structural side bias.
- **Simultaneous planning:** both players plan within the same phase without observing the other player's private actions before lock/reveal.
- **Tactical yield:** the structured units/resources/options generated from an outcome in the current state.
- **TBD:** not decided, not measured, or not tested. A TBD should have a next action before it is used as a release claim.
- **User research:** a study that directly observes or measures human participants. Source reviews and browser automation are not user research.

---

## 30. Document owner and change governance

No individual owner, team size, budget, legal counsel, or delivery schedule was supplied in the repository. The product owner should nominate accountable roles for product decisions, game design, engineering, UI/accessibility, research, privacy/legal, security, operations, and content. One person may hold multiple roles in a small team, but the decision responsibilities should still be explicit.

A review of this document should answer:

- Does the plan preserve the intended product brief without turning proposals into requirements?
- Does every external claim retain its source and limitation?
- Are known prototype defects and missing production systems represented honestly?
- Does any new feature change competitive power, hidden information, data collection, or payment behavior?
- Does the proposal include a test that could disconfirm it?
- Are all numeric targets justified by a test method or explicitly marked TBD?
- Does the current source audit remain aligned with the source IDs used here?
- Has a scope or date change been recorded rather than silently inferred?

The repository should treat this plan as versioned design documentation. Changes that contradict the brief require explicit owner approval. Changes to implementation require code and test updates. Changes to evidence require the audit and catalog to be updated. The plan should not be edited to make an unverified claim appear more certain.

## Appendix A. Candidate ruleset specification template

This template should be completed before a ruleset is used for a competitive simulator or online match. An unanswered field remains TBD. Do not convert sample entries into default values without owner approval.

### A.1 Ruleset identity

| Field | Required value | Current status |
|---|---|---|
| Ruleset ID | Stable human-readable version | TBD |
| Ruleset hash | Hash of machine-readable rules data | Not implemented |
| Effective date | When new matches begin using it | TBD |
| Game mode | Casual, practice, ranked, tournament, or another approved mode | Mode taxonomy TBD |
| Client/server compatibility | Minimum supported versions | No production server |
| Change summary | Player-readable explanation of differences | TBD |
| Approval | Product owner and reviewers | Owners TBD |

### A.2 Phase and action rules

For every phase, define its start trigger, end trigger, server deadline, public fields, private fields, legal actions, action limits, costs, undo policy, timeout result, disconnect policy, error messages, and test fixtures. If the phase allows simultaneous actions, specify exactly when the server accepts them and when opponents learn them. Record whether a player can act after their own lock and whether a phase can be reopened after a correction.

A phase action should have:

```text
action_id
player_id (server-derived, never trusted from client alone)
match_id
phase_id
phase_version
client_sequence
idempotency_key
action_type
payload_schema
requested_at (diagnostic only; server time is authoritative)
```

The server should respond with accepted/rejected/already-processed status, authoritative action sequence, resulting state version, and a stable error code where relevant. Sensitive data should not be echoed to the opponent. Exact field names and wire format are TBD.

### A.3 Slot rules

| Rule field | Required definition | Current status |
|---|---|---|
| Grid dimensions | Reel and row count | Product brief points to 3×3; code is 3×3 |
| Symbol registry | IDs, visuals, tactical meaning | Prototype has 10; product set TBD |
| Probability model | Independent cells, reels, constrained grid, or other | Prototype has shared weighted pool plus retry/fallback; product TBD |
| Weight unit | Raw weights, reel stops, probabilities, modifiers | Prototype raw total 105; not final odds |
| Line registry | Each path/pattern and direction | Prototype has 8 paths; product TBD |
| Wildcard behavior | Matching, tie-break, multiple interpretation | Product TBD; implicit iteration order unacceptable |
| Retry/guarantee | Trigger and maximum attempts | Prototype retries up to 40, then fallback; product TBD |
| Result mapping | Grid/line to unit/resource/action | Product TBD |
| Duplicate policy | Use, absorb, convert, hold, or discard | Product TBD |
| Capacity overflow | Player choice, automatic rule, or fallback | Product TBD |
| Mitigation actions | Timing, cost, eligibility, probability effect | Product TBD; prototype defects must be fixed |
| Odds disclosure | UI and post-match audit information | TBD |

### A.4 Combat and result rules

For every unit, define role, stats, targeting, movement, range, trigger timing, effect duration, stacking, death, evolution, visibility, and counter. For each attack, define source, target set, canonical order, shield/damage sequence, status effects, chain behavior, summon/death triggers, and objective impact. Define all win, draw, timeout, forfeit, disconnect, and invalid-match outcomes.

A resolution log should be enough to recompute final state. It should not rely on animation completion. Record event IDs and parent/child relationships for chain effects. A player-facing summary should reference only events present in the authoritative log. If the simulation encounters an impossible state, stop and classify the match for recovery; do not silently continue with a client-constructed result.

### A.5 Progression and rewards

For each reward, specify source, eligibility, account effect, match effect, expiration, persistence, caps, mode restrictions, transaction ID, refund handling, and user-facing explanation. Separate permanent account progression from temporary match upgrades. If a reward changes combat power, define normalization or matchmaking policy before competitive use. If a purchase is ever considered, add receipt verification, legal review, and support procedures before granting it.

---

## Appendix B. High-priority verification scenarios

The following test cases are intended to become executable tests or human-study charters. They are not completed results. Each test must record the build, ruleset, environment, and fixture.

### B.1 Core rules and simulation

**TC-RNG-01 — Raw versus effective probability.** Create a ruleset with a known grid distribution and all constraints disabled. Compare sampled frequencies with exact enumeration. Then enable the retry or fallback rule and separately report the accepted distribution. Expected: the report labels raw weights and effective output probabilities separately; generated documentation matches the implementation.

**TC-RNG-02 — Retry cap and fallback.** Force a fixture where every generated attempt lacks a valid line until the cap. Expected: exactly the documented fallback occurs, the result log records the branch, and the simulator distribution includes it. No hidden or untracked retry is allowed.

**TC-RNG-03 — Overlapping lines and wildcards.** Use grids where one wildcard supports multiple lines and where two symbol interpretations compete. Expected: line count and yield follow a documented tie-break independent of object-property iteration order; identical inputs produce identical outcomes.

**TC-RNG-04 — Full board and output overflow.** Generate more outputs than capacity. Expected: each output is accounted for under the selected policy; no unit silently vanishes unless the rule explicitly says so and the UI reports it.

**TC-ACT-01 — Nudge legality.** Attempt Nudge before a spin, after an accepted result, during animation, after lock, with zero charges, and with duplicate requests. Expected: only documented states accept it; each accepted action consumes exactly one permitted charge and settles at most once.

**TC-ACT-02 — RISK or replacement mechanic atomicity.** If RISK remains in the ruleset, test every reward type, including placed units, bench units, coins, temporary buffs, extra actions, and special outcomes. Expected: success and failure apply to the complete transaction; no partial rollback, duplication, or placement leak occurs. If the mechanic is removed, clients and help must not present it.

**TC-ACT-03 — Spell/response phase.** Send each spell action in every match state, including plan, lock wait, reveal, resolve, intermission, result, and reconnect. Expected: only the approved phases accept it; visual disabled state matches server validation.

**TC-PROG-01 — Intermission persistence.** Select every temporary upgrade and begin the next round. Expected: each chosen effect persists for its documented duration and expires exactly when defined; the interface does not show a reward that resets without explanation.

**TC-REPLAY-01 — Deterministic event replay.** Resolve a fixed state and action set using a saved random audit reference. Run it through the client simulator, test harness, and server. Expected: event order and final authoritative state agree; rendering frame rate does not affect the result.

### B.2 Match lifecycle and online integrity

**TC-NET-01 — Simultaneous lock race.** Have both clients lock near the deadline while messages are delayed and reordered. Expected: the server accepts each valid plan once, applies the same deadline, and reveals only after both locks or the chosen timeout policy.

**TC-NET-02 — Hidden-plan confidentiality.** Change a plan repeatedly on one client while the other client inspects all network responses and local state. Expected: the opponent cannot see uncommitted changes, private actions, or hidden random information before the reveal point.

**TC-NET-03 — Duplicate and stale action.** Replay a successful action request, then send an older phase version and an out-of-range action. Expected: duplicate returns the original response without a second cost; stale and malformed actions are rejected with stable errors.

**TC-NET-04 — Queue join/cancel race.** Join, cancel, and retry under network loss while a match offer is being created. Expected: one ticket and one terminal state; the UI agrees with the server; a cancelled user is not silently committed to a match.

**TC-NET-05 — Disconnect at every phase.** Drop one client during queue, pregame, planning, locked wait, reveal, resolve, result persistence, and reward grant. Expected: the documented recovery path applies; neither side receives an undeclared advantage; rewards are granted at most once.

**TC-BOT-01 — Bot disclosure and parity.** Accept a fallback and inspect the offer, battle UI, event log, and result. Expected: bot identity is clear; resource budget, rules, and information match the approved policy; the bot cannot read hidden plans.

**TC-RESULT-01 — Report accuracy.** Use a fixture with one decisive attack, a shield, a chain effect, and a final objective hit. Ask a participant to explain the result from the report, then compare with the log. Expected: the report never attributes an effect to the wrong source; comprehension target is set before confirmatory testing.

### B.3 User interface and accessibility

**TC-UX-01 — Non-drag placement.** Place and move units using a select-then-destination method on touch and keyboard. Expected: all core actions are possible without dragging and focus/selection remain visible [S284].

**TC-UX-02 — Focus and context.** Tab through all screens, tooltips, queue controls, and grid cells. Expected: focus alone does not start a spin, commit a plan, change route, or alter context; focus order remains logical [S242][S289].

**TC-UX-03 — Single-character shortcuts.** Use a shortcut while typing in a text field, with a screen reader modifier, and when its relevant component is not focused. Expected: it can be disabled/remapped or is restricted as documented [S287].

**TC-UX-04 — Dialog and mandatory choice.** Open/close each dialog by keyboard and assistive technology. Expected: meaningful role/name, initial focus, modal isolation, predictable dismissal, clear mandatory-choice explanation, and focus restoration.

**TC-UX-05 — Status and error announcement.** Trigger queue offer, lock acknowledgement, invalid placement, connection interruption, and result update. Expected: status is announced without unnecessary focus movement; an error identifies the problem and gives a safe known correction [S263][S265][S291].

**TC-UX-06 — Color and contrast.** Review team, rarity, valid cell, status, focus, and damage cues in color-vision simulation and high contrast. Expected: no critical meaning depends only on hue; actual selected combinations meet the approved accessibility target [S239][S243][S260].

**TC-UX-07 — Reduced motion and audio.** Complete the same match with reduced motion and muted audio. Expected: rule information, result causality, and legal actions are unchanged; no key status depends only on a sound or animation [S236][S268][S286].

**TC-UX-08 — Mobile layout and interruption.** Test small and large physical Android devices, notches, rotation, incoming interruption, background/resume, text scaling, and touch target separation. Expected: no lost plan or duplicated action; critical controls remain reachable; thresholds are predeclared.

### B.4 Economy, privacy, and operations

**TC-ECON-01 — Currency transaction idempotency.** Send a purchase or reward request twice, lose the first response, retry, and restart the app. Expected: exactly one ledger change, with a recoverable status and no client-minted balance.

**TC-PRIV-01 — Event minimization.** Inspect every emitted event and vendor SDK request. Expected: only approved fields are collected; no token, raw personal data, hidden plan, or private seed is sent to an analytics endpoint.

**TC-OPS-01 — Ruleset rollout and rollback.** Start a match, deploy a new ruleset, then roll back. Expected: the match remains on its recorded version or follows a documented abort policy; new matches use the announced version; no migration changes an in-progress outcome.

---

## Appendix C. Product acceptance checklist

Before a prototype is described as a product-ready online game, answer each question with evidence rather than yes/no optimism:

- Can a new player state the goal, phases, and hidden-information boundary?
- Does every generated result have a clear, legal, and visible consequence?
- Are probability claims computed from the effective generator, including retry and fallback?
- Can a player use a mitigation without exploiting a race or creating a duplicate reward?
- Is the battle outcome deterministic from accepted actions and versioned random inputs?
- Can each result be explained from a canonical event log?
- Are Level, skill, power, and bot status handled as distinct concepts?
- Can a player tell whether an opponent is human or a bot before being misled?
- Does the interface work without drag, with keyboard, and with the selected screen reader?
- Have physical Android devices been tested for performance, lifecycle, and touch?
- Are privacy, retention, deletion, payment, support, and incident policies documented before data or money is handled?
- Does the source audit distinguish completed URLs from independent studies and direct product research?
- Are all product claims no stronger than the tests that support them?

If a question is not yet answered, it is a visible open item. A plan that openly says TBD is more useful than a fabricated acceptance result.

---

## Appendix D. Source and evidence index

The exact 102-URL source set, canonical deduplication, fetch coverage, publisher type, relevant observations, and limitations live in `research/17-competitive-source-audit.md`. The catalog provides the source IDs and concise entries in `research/SOURCES.md`. The following map helps future readers locate the evidence relevant to each plan area:

- **Slotbound mechanics, store pages, achievements, patches, image limits:** `[S11][S12][S201][S202][S204–S208][C3]`, `research/11-competitors.md`, and `research/12-slotbound-evidence.md`.
- **Prototype RNG, simulator limits, state/action defects:** `src/slot.js`, `tools/slotsim.mjs`, `[M2]`, and `research/02-math-model.md`.
- **Tutorials, fairness, agency, visual appearance, audio, and evaluation:** `[S249–S259][S270–S281]` and section 7.12 of the audit; claims remain context-limited.
- **Matchmaking model concepts and vendor docs:** `[S223][S224][S245–S248]`, `research/03-matchmaking.md`, and `research/09-tech-and-liveops.md`.
- **Accessibility guidance:** `[S235–S244][S260–S269][S282–S293]`, with local QA `[M12–M14]` and the accessibility evidence files.
- **Performance, Android, assets, font, build, and Pages:** `[S32][S35][S65][M1–M16]`, `research/06-toolchain.md`, and `research/16-github-pages-validation.md`.
- **Market/revenue caveats:** `research/01-benchmarks.md`; no current product target or revenue forecast is established.

Always check the audit's current date and count before quoting a source total. A source table may be updated after this plan; update this index when IDs, counts, or conclusions change. If the audit moves to a new snapshot, preserve the prior date's claims as historical rather than rewriting them as if they were current.

---

## Appendix E. Closing statement

The purpose of this plan is to make the next product decisions safer and more testable, not to imply that a 40,000-word document can replace a good prototype or direct player evidence. SlotBrawl's identity is the relationship between hidden simultaneous planning and a controllable slot-generated tactical state. Everything else—exact odds, units, action budget, progression power, match length, queue policy, art pipeline, business model, and production stack—must support that identity or remain out of scope.

The source audit now exceeds the minimum unique-URL acceptance threshold, but source volume is only one gate. The immediate product work is to resolve the known prototype action-state problems, define a small versioned ruleset, build a full-duel simulator, test the core loop with people, and select an online and Android path based on evidence. No public claim should state that this game is fair, retention-positive, Android-ready, production-online, or validated by players until the corresponding work exists.

## Appendix F. Worked player journeys for design review

The following journeys are review tools, not claims about a final game flow. They intentionally expose unanswered questions. Reviewers should use them to find missing rules, UI states, privacy concerns, or accessibility gaps before implementation.

### F.1 First-time player learns the core loop

A new player opens the game after installing an Android build. The launch screen communicates what the game is and does not ask for a payment decision before the player understands the core experience. If account sign-in is optional, the product says what can and cannot be saved before sign-in. If the player must sign in to play online, the reason and privacy notice are provided in plain language. These account behaviors are not in the current prototype and remain TBD.

The player chooses a practice or tutorial path. The game identifies the opponent as a bot. If the bot is a deterministic training opponent, the game says so. The first task introduces the planning phase and hidden-plan promise without showing every mechanic. The player sees their side, the slot, a short example of a generated outcome, and one allowed action. If the tutorial is scripted to guarantee a line or a particular unit, the UI explains that it is a teaching scenario and not representative odds. This prevents the first lesson from silently promising a live behavior that does not exist.

The player receives an output. The interface shows what the result means and presents only legal choices. If a duplicate can be absorbed or used to summon, the preview describes the immediate cost of each option. The player chooses one, sees the state update, and places the result using a tap/select alternative to dragging. The tutorial does not force a reflex action. It asks the player to lock; the copy explains what becomes unchangeable. The bot locks too, and the reveal happens at the same transition for both sides.

During resolve, the animation highlights a meaningful event but does not hide the health or target. If the player has reduced motion on, the same result appears with less camera movement. At the end, the report uses a real event to explain one consequence. The tutorial asks the player to explain what happened in their own words before showing additional help. Researchers can compare that response with the event log. The player may view the full rules, repeat the tutorial, or leave. The game does not promise that completion predicts retention.

**Review questions:** What exactly is scripted? Is the tutorial result distinct from live odds? Does it count as progression? Can the player skip? Does skipping block queue access? Is the bot labeled at every relevant moment? What events are collected? Can a player navigate every instruction with their chosen input? What happens if the app closes during the practice match?

### F.2 Experienced player enters a human queue and receives a bot offer

An experienced player opens the duel screen and sees the current mode and a short description of how Level affects the search. The app does not claim that the opponent will be “perfectly matched” or estimate a wait time until the service has enough data to support that statement. The player starts searching and receives one stable ticket. They can cancel without creating a duplicate queue entry.

The queue policy eventually reaches its bot fallback condition. The service sends an offer that explicitly identifies a bot and explains whether accepting it affects account progression or rating. The player may accept, continue searching, or cancel if the approved policy supports those options. If the player accepts, the match record stores that it is a bot match. The bot uses the same ruleset, probability model, action budget, and public information as the human; any training behavior is declared before play.

The player makes a private plan. A network inspector on the other client's device cannot see it until reveal. The player submits one action, loses the response, and retries. The server returns the status of the original idempotent action rather than applying it twice. The player locks; the button confirms the server accepted the plan version. If the opponent has not locked, the waiting screen states that the match is waiting without revealing the opponent's actions. A timeout follows the documented policy.

After the match, the report says “Bot opponent” and accurately classifies the result. If the player leaves the queue before a match is accepted, rating and match currency remain unchanged. If they disconnect after lock, the service applies the phase-specific recovery policy. A support identifier is available without exposing a secret. The analytics pipeline records queue duration and outcome type but does not include a private plan in product analytics unless the data review explicitly approves that field.

**Review questions:** Does the player understand what Level does? Can they see if the search widened? Does the bot offer interrupt an important task? Does the bot act within the same resource budget? Is bot rating separated from human rating? Can the player identify a timeout or server abort? Are queue and outcome data collected minimally?

### F.3 A duplicate or low-value result creates a decision

The player reaches a board state with limited free capacity and receives an output that matches a unit already in their formation. The game shows the duplicate marker and the available actions. One option may absorb the duplicate into an existing unit; another may convert it to a resource or hold it for later if the product adopts those rules. Each option has a visible cost: the player can see what board presence, future strength, or resource they give up.

The player selects an option, checks the before/after preview, and can undo before lock if that is part of the rules. If they choose a mitigation such as Nudge, the interface shows its remaining charge and the grid change. It does not charge twice if a tap is repeated. The log records the grid before/after, action ID, cost, and resulting output. If the action is disallowed after a phase boundary, the server rejects it and the UI restores the last accepted state with a clear message.

The result may still be strategically weak. Controllable luck should not guarantee that the player can turn every poor output into an optimal one. The design question is whether a reasonable choice exists and whether the player understands the trade-off. In a human session, record whether the player noticed the option, chose it, and can explain why. In simulation, inspect how the option changes output distribution, currency use, win probability, and strategy dominance. Do not infer that the mechanic is fair because it was used once.

**Review questions:** Are duplicate identities clear? Does conversion create a dominant action? Can an output be lost because of a full bench? Does the player know the difference between a raw weight and an effective probability? Can the result be replayed? Is a weak result still possible without becoming a dead end?

### F.4 Player uses assistive input and reduced motion

A player chooses keyboard-only input on a browser build or an Android assistive input path on a packaged build. The focus indicator moves through the same logical order as the visual controls. Focus does not trigger a spin, accept a queue, commit a plan, or navigate unexpectedly. The grid can be operated without dragging. A cell's state is conveyed by text or accessible name in addition to color. A newly available status message announces the lock acknowledgement or connection change without moving focus unexpectedly.

The player opens a tooltip by keyboard focus and can dismiss or leave it without losing their place. If the tooltip is essential, it remains visible while focus is on it and works on touch. The player opens a modal, receives focus at its heading or first control, navigates within it, and returns to the invoking control when it closes. A mandatory intermission choice explains why Escape cannot close it. Error text identifies the action and, if there is a safe correction, says how to fix it.

The player enables reduced motion. Reels stop with a simple state transition; camera shake and decorative particles are reduced; the generated symbols, tactical output, timing policy, and outcome remain unchanged. Muting audio does not remove essential information. A result can be read in text and the player can inspect the same event sequence. This path needs physical-device and assistive-technology tests. The current Chrome AX tree and headless keyboard tests are only a starting point.

**Review questions:** Is every key action discoverable? Does focus remain visible around overlays? Are status updates helpful rather than noisy? Are labels translated correctly? Does the Android device expose the same information to TalkBack? Does reduced motion preserve the causal path? Are any rules communicated only by sound, color, or speed?

---

## Appendix G. Slot-generation alternatives for structured review

This matrix is a comparison aid. It does not choose the final probability model.

| Option | Description | Advantages to investigate | Risks to investigate | Required tests |
|---|---|---|---|---|
| G-A: Natural weighted outcomes | Generate symbols from a documented distribution; no guarantee of a line | Simple probability story; preserves bad outcomes | Can create repeated no-choice states; may frustrate if output has no salvage path | Exact grid distribution, no-choice rate, streaks, fairness and player understanding |
| G-B: Visible retry guarantee | Generate until a stated condition is met, with an explicit max/retry policy | Can reduce dead results; keeps a line-based loop | Conditional output distribution may be hard to explain; retry can bias rare symbols | Effective distribution, retry/fallback frequency, disclosure comprehension, exploit review |
| G-C: Natural outcome plus consolation choice | Preserve the generated grid; give a limited alternate action when it yields no line | Keeps randomness natural while adding agency | Adds resource and UI complexity; consolation may become dominant | State-dependent value, no-choice definition, resource economy, tutorial task |
| G-D: Two-outcome selection | Generate two candidate outcomes and let the player choose | Explicit agency; easier to compare in some states | Changes distribution and may reduce uncertainty too far; may lengthen phase | Distribution conditioned on choice, time to decide, perception and strategy dominance |
| G-E: Fixed outcome with tactical conversion | Produce a deterministic or semi-deterministic pattern and let player convert it | High predictability and planning | May undercut slot identity or feel like a disguised menu | Identity/comprehension test, player preference, strategic depth |

Any selected option should be evaluated across new-player comprehension, experienced-player strategy, average and tail outcome, match effects, accessibility, phase time, server cost, and trust. A probability model may be mathematically transparent but still difficult to explain. A guarantee may improve some user outcomes but worsen trust if it is hidden. A natural roll may preserve authenticity but produce frustrating streaks. Choose with evidence and document a rejected alternative.

---

## Appendix H. Template for a research or balance decision memo

Use this one-page memo for decisions that affect probability, matchmaking, progression power, or major player flow.

**Question:** What specific decision is being made, and what remains out of scope?
**Decision owner:** Who can approve or reject the proposed change?
**Current behavior:** What does the code/ruleset do today? Cite source path and test.
**Product requirement:** Which explicit brief item does the change serve?
**Evidence:** List relevant source IDs, local measures, simulation results, and direct user research separately.
**Evidence quality:** State sample, full-text/abstract status, populations, time frame, and transfer limitations.
**Options:** Include at least one plausible alternative and the option of not making the change.
**Expected benefit:** Describe a falsifiable outcome, not a slogan.
**Potential harm:** Include competitive, accessibility, privacy, economy, and operations impacts.
**Implementation:** Identify client, rules, server, analytics, tutorial, and documentation changes.
**Validation:** State exact fixtures, simulation, user tasks, devices, and analysis plan.
**Release criterion:** Name the pass condition and who accepts residual risk.
**Rollback:** State what can be reverted, how active matches are handled, and what users are told.
**Decision and date:** Record choice, reason, open follow-up, and review date.

A completed memo should not claim evidence that has not been collected. If the benefit is uncertain, record it as uncertain. If the result is negative or null, preserve that result; a decision to proceed after a null result requires a separate rationale.

---

## Appendix I. Minimum source-citation rules for future revisions

1. Cite the primary or most direct source available for factual claims; use secondary sources only when clearly labelled.
2. Identify whether a page is a full text, abstract, official description, patch, review, or technical guide.
3. Never cite a search snippet as a fetched page.
4. Keep the source access snapshot date and any later-dated page additions explicit.
5. Deduplicate mirrors and cross-posts before counting unique publications.
6. Count distinct empirical publications separately from complete URLs and reviews.
7. Count direct SlotBrawl playtests separately from all external research.
8. Report sample, method, result, and limitation together for any study-specific claim.
9. Do not quote a source's point estimate without its uncertainty and context where available.
10. Recheck citations and relevant rules when the plan is updated; source wording and platform rules can change.

---

## Appendix J. Status at the evidence snapshot

At the documented 2026-12-01 snapshot:

- the source audit has 102 complete, relevant, unique URL records and has met the 100-source minimum;
- the research subset includes 20 primary empirical publications, two evidence reviews, and one simulation/method preprint;
- direct human studies of SlotBrawl remain zero;
- the browser prototype is local-only with a bot, a 3×3 grid, ten symbol types, eight paths, a retry/fallback generator, and limited seeded line simulation;
- known action-state and reset issues are recorded in the research notes and must be handled before claims about balance;
- online service, authoritative server, production matchmaking, Android package, real payments, and production analytics are not demonstrated;
- the product brief remains distinct from implementation, and unresolved game rules remain TBD.

The next accountable action is to complete and review the ruleset/decision gates, not to describe the current prototype as the finished product. Each future branch or release should re-check repository reality against this table.

## Appendix K. Work-package breakdown and deliverables

The work packages below turn the plan into a reviewable sequence. They are not calendar estimates and do not imply that a team or vendor has been assigned. Each package should have an owner, a dependency list, a review date, and a test artifact before it is scheduled.

### K.1 Ruleset audit and repair

**Inputs:** current `src/main.js`, `src/slot.js`, current README, math audit, existing tests, and the brief.
**Work:** identify every state transition and action; trace spin, Nudge, RISK, spells, placement, between-round selection, timeout, and end conditions; compare UI copy with code. Mark intentional behavior versus defects. Define a smallest test ruleset rather than trying to preserve every historical mock value.
**Deliverables:** action-state diagram; rules table; explicit known-bug list; regression fixtures; proposed product differences; decision memos for unresolved mechanics.
**Exit review:** product and engineering agree that each current action has a legal phase, a cost, a failure path, and a test. No claim of final balance is made.

### K.2 Pure resolver extraction

**Inputs:** approved subset of rules and the local implementation audit.
**Work:** isolate grid evaluation, output settlement, action validation, combat transition, and result classification from rendering and browser globals. Remove reliance on frame count for competitive simulation. Preserve a presentation adapter so the current browser can render the pure resolver's events.
**Deliverables:** deterministic rule module; state schema; event ordering documentation; unit, property, and replay tests; migration notes for the local client.
**Exit review:** a saved state/action/random fixture yields the same event stream and final state across test runs. The acceptance does not assert that the chosen rules are enjoyable.

### K.3 Slot simulator

**Inputs:** symbol registry, probability model, line rules, outcome mapping, mitigation policy, and board capacity.
**Work:** implement exact enumeration for small grid properties; implement seeded Monte Carlo for large match spaces; report the accepted distribution, no-choice/overflow, tactical yield, resource economy, streaks, seat effects, and uncertainty. Compare candidate guarantee and mitigation designs.
**Deliverables:** `duelsim` or equivalent command; machine-readable rules config; reproducible reports; seed and version metadata; CI summary for ruleset changes; limitations statement.
**Exit review:** a reviewer can reproduce a result and explain which rules generated it. Simulator accuracy is checked against shared fixtures, not assumed from output volume.

### K.4 Core-loop usability study

**Inputs:** a stable experimental build, a short task script, consent and privacy plan, and a specific question about phase comprehension or action choice.
**Work:** recruit participants with relevant variation in strategy-game experience and input needs; observe unaided attempts; record behavior separately from explanation; test the selected screen and ruleset.
**Deliverables:** protocol, build/ruleset ID, anonymized notes, task success and error table, limitation statement, prioritized changes, and data-deletion schedule.
**Exit review:** key blockers are either resolved or accepted with a documented reason. No population retention estimate is reported from a small formative sample.

### K.5 Online match vertical slice

**Inputs:** deterministic rules, service prototype, trust boundary, player information map, and approved transport/security option.
**Work:** connect two independent clients; queue or manually create a test room; submit private actions; lock and reveal; resolve on server; persist result; reconnect and retrieve status. Implement bot identity only after the human path is stable, unless bot fallback is itself the tested question.
**Deliverables:** server API specification, test environment, action validation, idempotency, private-state enforcement, match record, replay, disconnect policy, operational logs, and security test report.
**Exit review:** a modified client cannot change an outcome or see an uncommitted opponent plan. These tests are required before claims of online competitive integrity.

### K.6 Matchmaking and bot evaluation

**Inputs:** a clear Level definition, a queue population model, and bot strategy limits.
**Work:** simulate strict and soft Level search; inspect wait distributions and outcome quality; create an offer flow for a bot; compare opt-in and continue-search options; calibrate bot behavior without giving it secret information.
**Deliverables:** queue-policy memo, scenario data, bot test suite, disclosure copy, bot/human result classification, and monitoring plan.
**Exit review:** owner approves the trade-off among Level difference, skill, wait, and bot frequency. No universal threshold is inferred from external studies.

### K.7 Progression and economy policy

**Inputs:** permanent progression brief, competitive mode definition, currency scope, and any approved monetization intent.
**Work:** classify rewards, identify power changes, model sources and sinks, define server ledger requirements, and test whether Account Level and Battle Power diverge. Decide whether ranked normalizes or excludes a power effect.
**Deliverables:** progression graph or schema, reward-policy table, economy simulation assumptions, UI preview rules, fraud cases, and mode eligibility matrix.
**Exit review:** there is no hidden competitive advantage from an unreviewed purchase or unlock. If monetization remains unselected, mark the store as a nonfunctional mock.

### K.8 Android and accessibility validation

**Inputs:** selected packaging approach, supported-device range, interaction model, art build, and accessibility target.
**Work:** profile physical devices; test startup, battle, background/resume, rotation, network changes, input, text, screen reader, reduced motion, and audio. Compare any wrapper or native path with actual needs rather than ideology.
**Deliverables:** device matrix, profile captures, accessibility issue log, asset and permission inventory, platform policy checklist, and supported-version decision.
**Exit review:** the same match rules operate on every target device; performance adaptations do not change simulation.

### K.9 Privacy and analytics implementation

**Inputs:** product questions, event schema, account/service architecture, jurisdiction review, and data retention requirements.
**Work:** minimize fields, add consent/notice where required, separate operational and analytical data, restrict access, implement deletion or retention controls, and verify vendor SDK behavior.
**Deliverables:** data map, schema version, privacy notice review, access matrix, retention schedule, and test results for data minimization.
**Exit review:** every event has an approved purpose and owner. A dashboard is not a purpose statement.

### K.10 Release and live readiness

**Inputs:** release candidate, test evidence, signed build process, support owner, and incident policy.
**Work:** verify platform requirements, licenses, crash/queue monitoring, rollback, player communication, support tooling, and ruleset versioning.
**Deliverables:** release checklist, signed artifact, change notes, incident contacts, status/rollback instructions, support playbook, and accepted residual risks.
**Exit review:** an accountable owner signs off on product, engineering, security, privacy, accessibility, and operations evidence. A passing build alone is not release approval.

## Appendix L. Quality-attribute decision table

| Attribute | Product question | Proposed evaluation | Current evidence | Open decision |
|---|---|---|---|---|
| Fairness | Do comparable players perceive and receive a credible duel? | Simulator by seat/skill plus human fairness tasks | External studies only; no prototype playtest | Rules, thresholds, and rating policy |
| Clarity | Can the player explain phase, action, output, and result? | Task-based comprehension and result attribution | Headless UI checks only | Target tasks and pass criteria |
| Reliability | Can a match complete or recover without state corruption? | Fault injection, reconnect, idempotency, server logs | Local smoke only | Service architecture and SLO |
| Performance | Does the game run on target Android devices? | Physical-device profile and matrix | Browser build/headless checks | Devices, quality tiers, thresholds |
| Accessibility | Can intended players use core paths? | Manual keyboard/AT/touch/reduced-motion audit | WCAG references and headless AX checks | Conformance scope and support matrix |
| Privacy | Is only necessary data collected and retained? | Data map, SDK audit, privacy/legal review | No production telemetry | Jurisdictions, lawful basis, vendors |
| Maintainability | Can a rules change be tested and replayed? | Shared pure rules, versioning, CI fixtures | Current app is concentrated in JS files | Module boundaries and typed schema |
| Operations | Can the service detect and respond to an incident? | Tabletop exercise, alerts, rollback, support test | No live service | Ownership and on-call capacity |
| Integrity | Can clients alter hidden plans or outcomes? | Threat model, adversarial tests, security review | No authoritative server | RNG and server design |

This table intentionally leaves several targets unresolved. The next stage should convert each open decision into a memo with options, evidence, owner, and review date. It should not copy a number from an old prototype or a market report merely to make the table appear complete.

## Appendix M. Closing design rule

When evidence and implementation are incomplete, use a smaller honest claim rather than a larger speculative promise. When a mechanic is unclear, simplify or test it rather than hide its complexity behind animation. When a metric has no definition, define it before collecting data. When a source is limited, preserve the limitation. When a product decision has a competitive or privacy consequence, name the owner and the review gate. This discipline is part of the design, not an administrative layer around it.

## Appendix N. Experimental design portfolio

The research program should test the highest-risk assumptions in a staged order. The exact experiment, participant population, sample size, and stopping rule are TBD; the following portfolio describes candidate questions and guardrails, not a schedule or predetermined answer.

### N.1 Does a mitigation action create agency without erasing uncertainty?

**Question:** When a player can modify a slot result, does the action create a meaningful decision or merely reduce the randomness?
**Variants:** compare a base condition with no mitigation, one limited visible nudge, and one alternative such as a duplicate-conversion choice. Do not vary animation, probability, cost, and tutorial all at once.
**Primary observations:** legal action rate; mitigation use by state; opportunity cost the participant identifies; number of distinct choices across equivalent states; no-choice or overflow state; action time; post-task explanation of how the tool affected the outcome.
**Secondary observations:** perceived agency, confidence, fairness, frustration, and preference, clearly separated from actual behavior.
**Risks:** participants may infer the study's preferred option; one staged scenario may not reflect a full duel; a mitigation that seems interesting in isolation may dominate when repeated. Counterbalance variants and use both controlled fixtures and exploratory play.
**Decision rule:** define what would count as a meaningful choice before the test. If the tool is used in nearly every state, inspect whether it is mandatory rather than rewarding. If it is rarely used, inspect discoverability, cost, and actual value before removing it. A high self-reported agency score alone is not a pass.

### N.2 Does hidden planning remain understandable and trustworthy?

**Question:** Can players explain what is private, what is public, when their plan is committed, and when the opponent can see it?
**Method:** use two clients or a controlled scripted opponent. Ask participants to modify, preview, and lock actions while the observer checks the UI and network trace. At selected points, ask participants to predict what the opponent can see.
**Measures:** mistaken beliefs about visibility; lock errors; actions attempted after commit; time spent waiting; perceived control; disclosure comprehension; network leakage.
**Controls:** separate visual feedback from server acceptance; test fast and slow networks; test a player who locks immediately and one who waits.
**Decision implications:** if players misread the boundary, change the interface or rule rather than relying on explanatory text alone. If server messages leak state, that is a blocking engineering defect, regardless of participant perception.

### N.3 Does Level-informed search meet the product's fairness and wait objectives?

**Question:** What is the acceptable balance between Level proximity, skill, queue wait, and bot fallback?
**Method:** first simulate population scenarios. Then, in a limited beta, compare the approved search policy with a safe alternative. Treat a bot offer separately from a human match.
**Measures:** wait distribution, Level difference, skill calibration where a rating is approved, outcome result, disconnect, cancellation, bot acceptance, perceived fairness, and repeat queue behavior.
**Cautions:** an observational change in churn is not a causal policy result [S254]. A modeled engagement effect from another platform is not a SlotBrawl target [S253]. Do not tune a user's opponent solely to maximize engagement.
**Decision implications:** a policy can be rejected for unacceptable wait even when outcome balance is good, or rejected for poor fairness even if wait is low. Record the trade-off and owner approval.

### N.4 Which tutorial format supports learning?

**Question:** Which information format helps new players perform the core task and understand its consequence with acceptable interruption?
**Variants:** contextual tutorial, explicit step-by-step practice, optional reference page, or a hybrid.
**Measures:** task completion, invalid action, time to first correct plan, later recall, perceived usefulness, fatigue, help reopening, and voluntary return to practice.
**Cautions:** tutorial research reports context-dependent outcomes; flow, fatigue, competence, behavior, and retention are not interchangeable [S250][S251][S277][S278].
**Decision implications:** a tutorial variant can improve immediate performance while increasing fatigue. Choose based on the product's prioritized outcome, then confirm the variant does not misrepresent live rules.

### N.5 Does a battle report explain actual outcomes?

**Question:** Can a player locate the key event and explain how it contributed to the match result?
**Method:** create matched replay scenarios with one or more decisive interactions. Ask participants for a free response before showing an explanation, then ask them to use the report. Include a scenario where no single event was decisive.
**Measures:** source/target identification, correct event order, confidence, time to locate evidence, and attribution errors.
**Cautions:** a clear report can still be inaccurate; validate the log mechanically first. A participant's confidence does not establish correctness.
**Decision implications:** if the summary names a cause but the player cannot locate evidence, simplify or improve the event display. If multiple causes matter, avoid a single-cause sentence.

### N.6 How to analyze variants without p-hacking

Predefine the primary outcome, secondary outcomes, exclusions, stopping rule, variant assignment, and analysis method. Keep exploratory measures labeled exploratory. If repeated tests or many variants are used, account for multiple comparisons or use staged screening followed by confirmation. Report confidence intervals or other uncertainty measures where appropriate. Preserve null and adverse findings. If a small formative study informs a design change, state that it found a usability issue or generated a hypothesis; do not describe it as a statistically confirmed user preference.

For online experiments, check interference: two users may interact within one match, so assigning different variants independently can contaminate the treatment. Consider randomizing at match level, account level, or another design appropriate to the question. Version the rules so a match cannot cross variants mid-play. Review fairness before exposing participants to a variant that changes competitive power. Use a pre-release test environment if the main queue population could be harmed.

---

## Appendix O. Rules, interface, and instrumentation alignment

A product feature is only reliable when the rule, interface, server, replay, analytics, help, and test describe the same behavior. Use this alignment table during review:

| Layer | What it must answer | Example of mismatch to prevent |
|---|---|---|
| Brief | Why the feature belongs in SlotBrawl | A social feature appears because a competitor has it, not because the product brief needs it |
| Ruleset | What can happen and in which state | Nudge can settle twice because the written rule says one use but code lacks state gating |
| UI | What the player sees and can infer | An animation implies a natural roll while the generator retries to guarantee a line |
| Server | Which action is authoritative | Client sends a final win state that the service trusts |
| Replay | What actually happened | Event log omits the wildcard tie-break that determined the unit |
| Analytics | What can be measured | A `win` event cannot distinguish a bot match from a human match |
| Tutorial/help | What the player is taught | Tutorial explains an old timeout rule after the server policy changes |
| Tests | What behavior is protected | Screenshot test passes while action cost or random distribution regresses |
| Release notes | What changed and who is affected | A patch changes symbol odds without an effective ruleset version |
| Support | How an issue is investigated | Support sees a summary but cannot identify which ruleset resolved the match |

For every feature, review each row and either provide the artifact or mark the layer out of scope with a reason. A small feature can have a lightweight review; a change to RNG, combat, queue, payment, or personal data needs a deeper one. If the UI and server disagree, the server may preserve competitive integrity, but the player experience is still defective. If analytics and privacy do not align, remove the field or pause collection until review.

### O.1 Example: a Nudge action across layers

- **Brief:** controllable luck is requested, but Nudge itself is not mandated by the brief.
- **Ruleset:** define eligible phase, affected reel/column, direction, number of uses, cost, before/after evaluation, and whether it can be undone.
- **UI:** show selected column, legal changes, remaining use, cost, and confirmation; provide a non-drag input route.
- **Server:** validate phase, charge, and current grid; accept one idempotent action; return the authoritative result.
- **Replay:** record original grid, requested action, accepted action, resulting grid, and output mapping.
- **Analytics:** capture only an approved pseudonymous event with state summary needed for the research question; avoid exposing private data to the opponent.
- **Tutorial:** teach that Nudge changes the visible result but is not a fresh independent spin if that is the rule.
- **Tests:** cover use before spin, after spin, repeated request, full charge, no charge, phase timeout, reconnect, wildcard interactions, and outcome distribution.
- **Release:** document rule changes and compare the new effective probability distribution.

This is a design example, not an assertion that the final game uses Nudge. It demonstrates why a UI button cannot be implemented in isolation from fairness and server behavior.

### O.2 Example: a bot fallback across layers

- **Brief:** a bot may be used as a fallback; the user should not be deceived about the opponent.
- **Ruleset:** the bot uses the same game rules and resource limits unless a specific practice mode says otherwise.
- **UI:** disclose that the opponent is a bot before acceptance or at the product-approved point.
- **Server:** assign a bot identity and policy version, separate from human account data.
- **Replay:** preserve bot decisions and the information it could access.
- **Analytics:** classify bot outcomes separately; do not mix bot wins into human skill-rating evaluation without an approved model.
- **Tutorial/help:** explain the difference between practice and human competition.
- **Tests:** ensure the bot cannot read hidden plans, gain extra time, receive better odds, or impersonate a human.
- **Release:** disclose fallback policy and monitor offer rate, acceptance, queue wait, and complaints.

Again, this is a cross-layer checklist. The production bot fallback is not implemented merely because the repository has local bot logic.

---

## Appendix P. Final audit note

This plan is intentionally long because it is expected to function as a durable reference across game design, engineering, QA, research, accessibility, platform work, and operations. Its length is not a quality score. Reviewers should challenge sections that are overly detailed, remove options that no longer serve the product, and preserve only approved decisions as requirements. The acceptance value of a long plan comes from traceability and honest boundaries, not from its ability to appear complete.

When the plan is edited, re-run the word count, citation scan, and `git diff --check`. If research source counts or dates change, update `SOURCES.md`, the audit, README status, and this document's evidence snapshot together. If implementation changes, verify the prototype boundary against the code rather than copying old wording. The plan's current snapshot remains 2026-12-01 unless a new audit explicitly establishes a later date.

## Appendix Q. Design review and adversarial assumption checks

A design review should not only ask whether a proposal sounds attractive. It should try to break the proposal before code, content, or public claims depend on it. A reviewer should identify the implicit assumption, build a realistic counterexample, determine who bears the cost if the assumption is false, and identify the smallest test that could answer the question. This is especially important for probability, matchmaking, permanent progression, online privacy, and mobile accessibility because a plausible sketch can hide a large system consequence.

### Q.1 Review questions for a mechanic proposal

For each mechanic, ask:

- What player problem does it solve, and is that problem present in the current brief or observed in a test?
- Which decision becomes more meaningful because of the mechanic?
- What information does a player need before using it?
- Can two players with equivalent skill and state use the same action under the same rules?
- Does the mechanic change the probability distribution, resource flow, or time available?
- Can it be exploited by duplicate requests, race conditions, reconnects, or an unusual board state?
- What is the strongest counterexample to the intended benefit?
- Is the result visible and explainable after the match?
- What happens for a player using keyboard, touch, screen reader, reduced motion, or a small display?
- What data would be collected to evaluate it, and is that data necessary?
- If the mechanic fails, can it be removed without migrating account data or invalidating live matches?

A proposal that cannot answer these questions may still be explored in a paper prototype, but it should not be wired into progression, commerce, ranked play, or live service. A complex feature with a reversible local prototype may be low-risk; the same feature in a permanent account upgrade can be high-risk because choices persist and affect matchmaking.

### Q.2 Competitive trade-off review

| Proposal | Potential benefit | Counterexample or failure mode | Evidence needed before approval |
|---|---|---|---|
| Broaden Level search quickly | Reduces queue wait in low population | New player repeatedly faces a much more experienced opponent | Queue simulation, skill/Level stratification, perceived fairness test |
| Offer a bot automatically | Avoids a long wait | Player believed they were facing a human and mistrusts the product | Bot disclosure comprehension, acceptance and cancellation behavior |
| Guarantee at least one line | Removes empty spins | Hidden conditioning changes rare outcomes and makes odds misleading | Exact effective distribution, retry logs, disclosure task |
| Add a permanent luck upgrade | Gives long-term progression | Account tenure or purchases increase competitive probability | Ranked power analysis, normalization policy, legal/fairness review |
| Reveal a plan early to reduce waiting | Makes the match feel faster | The second player can react, violating simultaneous hidden planning | Network trace, information map, counterbalanced human study |
| Allow a response during resolve | Adds interactive excitement | Network latency and reaction speed decide an outcome after lock | Ruleset timing, accessible response window, server latency simulation |
| Add more symbols | Creates variety and content breadth | More symbols increase cognitive load and reduce outcome legibility | Comprehension task, icon legibility on target device |
| Add a battle pass | Creates a long-term goal | Progression pressure encourages power sales or daily obligation | Product decision, economy model, privacy/legal and competitive review |

A review should state whether a risk is accepted, mitigated, transferred, or avoided. “We will balance it later” is not an acceptable mitigation for a mechanic whose probability, data, or power impact is not observable. A reversible prototype can be an appropriate experiment; a permanent live-system change requires stronger evidence and rollback design.

### Q.3 Bias controls for decision meetings

The project should guard against confirmation bias, sunk cost, and competitor imitation. Before a test, write down what result would cause the team to reject the favored design. Invite a reviewer who did not implement the mechanic. Separate “the animation is appealing” from “the rule is understandable” and “the outcome is fair.” Record dissent and unresolved assumptions. Do not use sales numbers or review scores from another product as proof that a feature will work here.

When a test yields an ambiguous result, do not turn ambiguity into approval by default. Decide whether the feature is important enough to test again, simplify, or defer. If the team proceeds because of a strategic preference rather than evidence, state that plainly. A product owner can make a values-based decision, but the plan should not describe that decision as empirically proven.

### Q.4 Reversibility and migration cost

Classify design decisions by how costly they are to change. A local tutorial sentence is usually easy to revise. A symbol table can become difficult to change once replay data, player expectations, and balance patches depend on it. A permanent account upgrade or purchased currency can be difficult to roll back without refunds or migration. A network protocol can constrain future clients. A public claim about fairness can harm trust if later reversed.

Before implementing a high-cost decision, use a reversible representation: versioned data, feature flags, test-only configuration, isolated service boundaries, or a limited beta. Do not expose an experiment to players without an approved communication and privacy path. Where rollback cannot preserve player value, the decision should receive a higher review level before release.

## Appendix R. Post-release learning and communication principles

A live release is a new evidence context. Players may discover strategies, misunderstand an interaction, or encounter a device/network failure not seen in local testing. The team should build a disciplined feedback loop that protects competitive integrity and does not convert every anecdote into a balance patch.

### R.1 Separate signal types

Use distinct channels for crash/error reports, support requests, player feedback, security reports, abuse reports, queue telemetry, match outcomes, and research sessions. Each has different access, retention, and privacy requirements. A forum post or review can identify an issue to investigate, but it is not a representative survey. A telemetry spike can show a behavioral change, but it does not explain why. A support ticket can provide a detailed account, but it may reflect one unusual case. Triangulate where appropriate and preserve the source of each signal.

A balance review should combine ruleset version, simulator result, human feedback, and live match data when available. Confirm that a change was not caused by a different population, platform release, queue policy, or measurement definition. Use a holdout or staged rollout only if the competitive environment and consent/privacy model make it safe. If a change affects fairness, monitor both actual outcomes and player perception; either can regress independently.

### R.2 Patch notes and player-facing explanation

A patch note should say what changed, why, which modes are affected, when the rule takes effect, and whether active matches use the old or new version. Avoid vague statements like “improved fairness” unless the specific change and evidence are explained. Do not claim a bug is fixed until a test reproduces the old defect and verifies the new behavior. For a probability change, disclose relevant odds or the method by which odds can be inspected, subject to the security review.

If a result is invalidated because of a server error or exploit, tell affected players what the service did, what happened to progression/rating, and where to request support. Do not silently alter account results. If a bot policy changes, reiterate how players are told an opponent is a bot. If data practices change, update notices and obtain any required consent before collecting the new fields.

### R.3 Live experiment safeguards

Do not experiment on a competitive rule without versioning, monitoring, a rollback threshold, and a clear affected cohort. Do not target a player with hidden odds changes, hidden bot difficulty, or a manipulated opponent solely to improve engagement. If the experiment changes match outcomes, assess whether participants can reasonably understand or consent to the difference. High-risk experiments should occur in a test environment or explicitly designated mode rather than silently changing a ranked queue.

At the end of an experiment, preserve the preregistered outcome, null or negative results, operational incidents, and user feedback. Decide whether to ship, revert, iterate, or collect more evidence. Keep experiment data for only the approved duration and remove it when no longer needed. Never present a short-term increase in a proxy metric as proof of long-term retention or player benefit.

### R.4 Communication as part of trust

A competitive game changes over time. Trust depends on predictable rules, accurate change logs, visible bot labeling, honest failure messages, and a support route. It also depends on admitting uncertainty. If a design is still being tested, say that it is experimental. If a server outage produced an invalid match, say so. If a metric is an estimate, label it as an estimate. Clear communication is not a substitute for fairness, but misleading communication can damage trust even when the underlying system is balanced.

## Document validation (excluded from body word count)

The plan body contains **41,692 lexical words** according to `python tools/count_plan_words.py`, exceeding the 40,000-word minimum by 1,692 words. The reproducible script preserves visible link labels and table text, and excludes fenced code blocks, URL destinations, compact source-citation IDs, standalone numeric tokens, Markdown table separators, formatting punctuation, and this validation block. It uses only the Python standard library. The repository's `wc -w` count is a separate whitespace-token measure and includes Markdown/code metadata; use the lexical count above for the acceptance threshold.

Validation was run after the plan text and source audit were written. The evidence snapshot remains 2026-12-01, the source audit records 102 complete relevant unique URLs, and no direct human study of the SlotBrawl prototype is implied. If any body text changes, rerun the script and update this sentence; the validation block is deliberately excluded so its own count does not create a moving target.
