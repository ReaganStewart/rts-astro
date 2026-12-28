---
title: "Deterministic checks before human approval in AI-assisted work"
description: "Placeholder example on why automated, repeatable checks should run before a person approves AI-assisted changes, and why approval should cover exact results."
publishedDate: 2026-12-08
category: "Engineering"
status: "published"
reviewed: true
coverImage: "/images/writing/deterministic-checks-before-approval.png"
coverAlt: "Line drawing of a stepped calibration gauge and inspection frame, with a glass prism passing one oxide-rust line."
example: true
---

AI tools can produce a working change quickly. The harder part is knowing whether the change is correct, stays within what was asked, and does not break something nearby. That is where checks come in, and where the order of steps matters.

## What a deterministic check is

A deterministic check gives the same result every time it runs on the same input. Tests, type checks, lint rules, and comparisons against an approved plan all qualify. They do not have opinions, and they do not get tired.

A model's own statement that its work is correct is not a check of this kind. It is a claim, and claims need evidence.

## Why checks come before approval

When a person reviews a change, their attention is limited. If they spend it finding problems a test would have caught, less attention is left for the judgment calls only a person can make: whether the change is the right one, and whether it fits the business.

Running the checks first changes the review:

- Failed checks stop the change before it reaches the reviewer.
- Passed checks arrive with the results attached, so the reviewer sees evidence rather than a summary.
- The reviewer can focus on intent, scope, and risk.

<figure class="diagram diagram-flow">
<svg class="diagram-svg diagram-desktop" viewBox="0 0 760 372" role="img" aria-labelledby="fl-d-title fl-d-desc" xmlns="http://www.w3.org/2000/svg">
<title id="fl-d-title">Governed verification flow with a pass path and a failure path</title>
<desc id="fl-d-desc">A draft or change goes to the deterministic verifier. If it passes, it moves to the human approval gate and then to publish or merge. If it fails, for example because of missing alt text or an unreviewed piece, it is blocked before approval and returns to be fixed.</desc>
<text x="8" y="22" class="dg-kicker">GOVERNED VERIFICATION FLOW</text>
<rect x="8" y="146" width="128" height="72" rx="8" class="dg-node "/><text x="72" y="177" text-anchor="middle" class="dg-node-text">Draft /</text><text x="72" y="197" text-anchor="middle" class="dg-node-text">Change</text>
<path d="M136 182 H160 V104 H184" fill="none" stroke="var(--border-ctrl)" stroke-width="1.5"/>
<path d="M160 182 V282 H184" fill="none" stroke="var(--border-ctrl)" stroke-width="1.5"/>
<path d="M176 99 L184 104 L176 109 Z" fill="var(--border-ctrl)"/>
<path d="M176 277 L184 282 L176 287 Z" fill="var(--border-ctrl)"/>
<text x="192" y="52" class="dg-lane" fill="var(--status-verified)">PASS PATH</text>
<text x="192" y="232" class="dg-lane" fill="var(--status-failure)">FAILURE PATH</text>
<rect x="192" y="64" width="196" height="84" rx="8" fill="var(--surface)" stroke="var(--status-verified)" stroke-width="1.5"/><svg class="dg-ico" x="208" y="80" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--status-verified)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg><text x="232" y="93" class="dg-status" fill="var(--status-verified)">Pass</text><text x="208" y="120" class="dg-small">Deterministic verifier:</text><text x="208" y="139" class="dg-small">all checks passed</text>
<line x1="388" y1="106" x2="409" y2="106" stroke="var(--border-ctrl)" stroke-width="1.5"/><path d="M408 101 L416 106 L408 111 Z" fill="var(--border-ctrl)"/>
<rect x="416" y="64" width="150" height="84" rx="8" class="dg-node "/><text x="491" y="101" text-anchor="middle" class="dg-node-text">Human</text><text x="491" y="121" text-anchor="middle" class="dg-node-text">approval gate</text>
<line x1="566" y1="106" x2="587" y2="106" stroke="var(--border-ctrl)" stroke-width="1.5"/><path d="M586 101 L594 106 L586 111 Z" fill="var(--border-ctrl)"/>
<rect x="594" y="64" width="158" height="84" rx="8" class="dg-node is-done"/><text x="673" y="101" text-anchor="middle" class="dg-node-text">Publish /</text><text x="673" y="121" text-anchor="middle" class="dg-node-text">Merge</text>
<rect x="192" y="244" width="250" height="84" rx="8" fill="var(--surface)" stroke="var(--status-failure)" stroke-width="1.5"/><svg class="dg-ico" x="208" y="260" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--status-failure)" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg><text x="232" y="273" class="dg-status" fill="var(--status-failure)">Failed</text><text x="208" y="300" class="dg-small">Deterministic verifier:</text><text x="208" y="319" class="dg-small">missing alt text / unreviewed</text>
<line x1="442" y1="286" x2="463" y2="286" stroke="var(--border-ctrl)" stroke-width="1.5"/><path d="M462 281 L470 286 L462 291 Z" fill="var(--border-ctrl)"/>
<rect x="470" y="244" width="190" height="84" rx="8" class="dg-node is-blocked"/><text x="565" y="281" text-anchor="middle" class="dg-node-text">Blocked</text><text x="565" y="301" text-anchor="middle" class="dg-node-text">before approval</text>
<text x="470" y="352" class="dg-small">Returns to Draft / Change to be fixed.</text>
</svg>
<svg class="diagram-svg diagram-mobile" viewBox="0 0 340 738" role="img" aria-labelledby="fl-m-title fl-m-desc" xmlns="http://www.w3.org/2000/svg">
<title id="fl-m-title">Governed verification flow with a pass path and a failure path</title>
<desc id="fl-m-desc">A draft or change goes to the deterministic verifier. If it passes, it moves to the human approval gate and then to publish or merge. If it fails, for example because of missing alt text or an unreviewed piece, it is blocked before approval and returns to be fixed.</desc>
<text x="1" y="18" class="dg-kicker">GOVERNED VERIFICATION FLOW</text><rect x="1" y="32" width="338" height="56" rx="8" class="dg-node "/><text x="170" y="65" text-anchor="middle" class="dg-node-text">Draft / Change</text><line x1="170" y1="88" x2="170" y2="107" stroke="var(--border-ctrl)" stroke-width="1.5"/><path d="M165 106 L170 114 L175 106 Z" fill="var(--border-ctrl)"/><text x="1" y="134" class="dg-lane" fill="var(--status-verified)">PASS PATH</text><rect x="1" y="146" width="338" height="96" rx="8" fill="var(--surface)" stroke="var(--status-verified)" stroke-width="1.5"/><svg class="dg-ico" x="17" y="162" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--status-verified)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg><text x="41" y="175" class="dg-status" fill="var(--status-verified)">Pass</text><text x="17" y="202" class="dg-small">Deterministic verifier:</text><text x="17" y="222" class="dg-small">all checks passed</text><line x1="170" y1="242" x2="170" y2="261" stroke="var(--border-ctrl)" stroke-width="1.5"/><path d="M165 260 L170 268 L175 260 Z" fill="var(--border-ctrl)"/><rect x="1" y="268" width="338" height="56" rx="8" class="dg-node "/><text x="170" y="301" text-anchor="middle" class="dg-node-text">Human approval gate</text><line x1="170" y1="324" x2="170" y2="343" stroke="var(--border-ctrl)" stroke-width="1.5"/><path d="M165 342 L170 350 L175 342 Z" fill="var(--border-ctrl)"/><rect x="1" y="350" width="338" height="56" rx="8" class="dg-node is-done"/><text x="170" y="383" text-anchor="middle" class="dg-node-text">Publish / Merge</text><line x1="1" y1="424" x2="339" y2="424" stroke="var(--sep)"/><text x="1" y="450" class="dg-kicker">SAME START: DRAFT / CHANGE</text><line x1="170" y1="462" x2="170" y2="481" stroke="var(--border-ctrl)" stroke-width="1.5"/><path d="M165 480 L170 488 L175 480 Z" fill="var(--border-ctrl)"/><text x="1" y="508" class="dg-lane" fill="var(--status-failure)">FAILURE PATH</text><rect x="1" y="520" width="338" height="96" rx="8" fill="var(--surface)" stroke="var(--status-failure)" stroke-width="1.5"/><svg class="dg-ico" x="17" y="536" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--status-failure)" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg><text x="41" y="549" class="dg-status" fill="var(--status-failure)">Failed</text><text x="17" y="576" class="dg-small">Deterministic verifier:</text><text x="17" y="596" class="dg-small">missing alt text / unreviewed</text><line x1="170" y1="616" x2="170" y2="635" stroke="var(--border-ctrl)" stroke-width="1.5"/><path d="M165 634 L170 642 L175 634 Z" fill="var(--border-ctrl)"/><rect x="1" y="642" width="338" height="56" rx="8" class="dg-node is-blocked"/><text x="170" y="675" text-anchor="middle" class="dg-node-text">Blocked before approval</text><text x="1" y="724" class="dg-small">Returns to Draft / Change to be fixed.</text>
</svg>
<figcaption>Figure: the governed verification flow, showing the pass path through human approval and the failure path that stops before approval. Placeholder example.</figcaption>
</figure>

## Tie approval to the exact result

An approval should apply to the specific version that was checked. If anything changes afterward, even a small fix, the earlier approval no longer describes what will ship. Requiring a new check and a new approval for each new version keeps the record honest.

## When checks fail

Failure is a normal outcome, not an exception. The useful response is to stop, show what failed, and send the work back to be fixed. A workflow that quietly continues past a failed check is harder to trust than one that stops.
