# The swarm, reworked

Written on 1 January 2027. It replaces `swarm-runtime.stage1.md` as the direction for this area; that file stays as
the record of the first design and of what was learned from it.

## Why the first design is not rebuilt as it was

The first swarm mapped one practice application with several explorers at once, and promised the single explorer's
result by having a coordinator replay their recordings. The honest measurement, before the code was lost:

- The coordinator still performed 99 of 106 actions itself. Replaying to get an identical result threw most of the
  workers' work away.
- The explorers of one application share everything: its menus, its stored records, its interface version. Most of
  the design was machinery against the agents disturbing each other.
- All frames of one page share one thread, so a swarm only gains where an agent is waiting. One small, fast
  application gives it little to wait for.

A swarm earns its cost where the units of work are independent and each is mostly waiting. One small application is
neither.

## Where a swarm is worth it in this product

The weakness of every tool of this kind is upkeep. Applications change under the plans that were written for them: a
vendor renames a button or moves a field to a tab, and the guidance breaks until somebody notices and repairs it. One
program is easy to keep right. An organization has hundreds of applications and thousands of programs.

That is the swarm's work: **keep every program true against the applications as they are today, and say which ones
need a person.** The units are independent (one application is not another), each is mostly waiting (a page loading,
a page settling), and nothing in it needs to submit anything.

What is known from the source (mapped on 1 January, commit `f91b525`):

- The store can already hold several programs, each with its own discovery, graph and claims. The interface creates
  and activates one at a time and has no way to switch.
- The practice applications keep nothing of a form that was never submitted, and discovery already fills forms
  without writing and leaves switches outside a form alone.
- The runner cannot rehearse a plan without effect: its one mode that stops before the commit skips judgment fields
  and never checks that the commit control exists, and the "simulated users" really submit. With the judgment rule an
  agent cannot pass a required judgment field at all.
- So a plan is not verified by performing it. It is verified by **discovering the application again and grounding
  every action of the plan in what was found**, with the same grounding the runner uses live. That needs no change to
  the runner and cannot submit anything.
- A re-grounding that succeeds in a run already becomes evidence (`is_now_named`). A control that is not found becomes
  nothing today: no claim, and the plan is never marked.
- The interface version of a practice application is one stored value shared by all its frames, so two agents cannot
  look at two versions of one application at once. Verification is always against the application as it is now.
- Two drivers can work on two frames, but the driver takes real focus and scrolls, and menus close when focus leaves.
  Agents in the background need a driver mode that does neither.

## Three stages

### Stage 1: the runtime (`swarm-runtime.core.md`)

A pure module, `lib/synforma/swarm/`: agents with roles and budgets, spawning to a bounded depth with the child's
budget taken out of the parent's, frames handed out in turn, lanes for the few things that must not happen twice at
once, observations that keep a disagreement instead of overwriting it, cancellation that reaches every descendant,
and a record of who did what that is true. Built as a competition with a hidden examination, like the ensemble's core,
because every later stage stands on it.

### Stage 2: the fleet

A page for all programs, and two things a swarm does there:

- **Set up several applications at once.** For each chosen application an agent discovers it in a frame of its own,
  plans its objective and checks the plan. The person watches the tree of agents and ends up with one program per
  application, each of which opens in Mission Control.
- **Verify all.** One agent per application discovers it again; every program of that application is then checked
  against the fresh map by a pure function: for each action of each step, found as planned, found under a new name,
  found on another screen of the same form, or not found. One discovery serves all programs of an application.

What a check leaves behind:

- a verification record per program: when, against which fingerprint of the application, and the result per step;
- evidence: a renamed control becomes the claim the runner would have made on meeting it; a control that is not found
  becomes a contested claim on its step, and a contested claim stops autonomy for that step, in every kind of run;
- two agents that saw different things about the same control are a conflict, kept with both sources, and a conflict
  is contested too.

What it needs besides the runtime: a frame pool and a background mode of the driver; a way to open any stored program
in Mission Control; `stepTrust` matching claims about a step; the plan check; the page, with the agent tree, the
budgets used and refused, and a comparison of two stored runs (one agent at a time, several at once) that states
times and counts and nothing else.

### Stage 3: repair and depth

- **A proposed repair.** For a program that no longer matches, an agent plans again on the fresh map (with the
  planning ensemble where it is on), keeping the person's rulings, and shows the difference between the two versions
  of the plan. A person accepts or declines; nothing replaces a plan by itself.
- **Splitting a large application.** Explorers that divide one application by areas and a merge in a fixed order, in
  place of the replay. Measured on practice applications with a delay a person can set, since a real application's
  pages do not load in no time.
- **An objective across applications.** One objective that needs three systems is split into parts, each planned on
  its own application by an agent of its own, with what one form produces handed to the next.

## What stays true in every stage

- No agent of a swarm submits anything. Discovery's rules are the agents' rules.
- A swarm never raises a step's automation. What it finds can only confirm a plan or stop a step.
- Every agent has a budget that came out of its parent's. A refusal is recorded with its reason and shown.
- The single path stays: one agent at a time gives the same records, only later.
- Numbers on the page are counts and measured times from stored runs, each with its date. No rate is claimed from
  two runs.
