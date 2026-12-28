---
title: "From SSH Tunnels to Device-Owned APIs: How We Matured Our Architecture"
description: "Placeholder example on how a working SSH tunnel baseline exposed operational friction and evolved into device-owned APIs with identity, revocation and recovery."
publishedDate: 2026-12-22
category: "Architecture"
status: "published"
reviewed: true
coverImage: "/images/writing/from-ssh-tunnels-to-device-owned-apis.png"
coverAlt: "Industrial drawing of a single pipe leading into a multi-port valve manifold, with one oxide-rust valve wheel."
example: true
---

The tunnel gave us a working baseline. Testing exposed its operational friction, and the API gave us explicit identities, permissions, revocation and recovery. A real evolution, rather than pretending we designed the final answer on day one.

## The tunnel gave us a working baseline

An SSH tunnel was a fast way to prove the workflow end to end without over-engineering on day one. It connected the pieces, let us see the whole path working, and gave us something real to test against.

A baseline like that is useful precisely because it is simple. It answers the first question, whether the workflow can work at all, before the harder questions about operating it show up.

## Testing exposed the operational friction

Once we tested it in practice, the friction became clear:

- Sessions were brittle, and reconnecting took more effort than it should.
- Trust was shared and implicit, rather than tied to a specific device.
- It was hard to tell which device had made which request.
- Troubleshooting was painful when something went wrong.

None of this meant the tunnel was a mistake. It did its job as a baseline, and using it showed us what the next design needed to handle.

<figure class="diagram diagram-ssh">
<svg class="diagram-svg diagram-desktop" viewBox="0 0 760 560" role="img" aria-labelledby="ssh-d-title ssh-d-desc" xmlns="http://www.w3.org/2000/svg">
<title id="ssh-d-title">From an SSH tunnel baseline to a device-owned API</title>
<desc id="ssh-d-desc">Baseline: a single shared SSH tunnel relies on implicit trust and is hard to scope or revoke per device. Matured device-owned API: an active device presents an explicit device ID and scoped permissions and is granted API access. A revoked or lost device has its credential revoked, is blocked immediately, and can re-enroll and recover, while other devices stay online.</desc>
<text x="8" y="22" class="dg-kicker">BASELINE · SSH TUNNEL</text>
<rect x="8" y="40" width="220" height="76" rx="8" fill="var(--surface)" stroke="var(--border-ctrl)" stroke-width="1.25"/><text x="118" y="83" text-anchor="middle" class="dg-node-text">Single shared pipe</text>
<line x1="228" y1="78" x2="255" y2="78" stroke="var(--border-ctrl)" stroke-width="1.5"/><path d="M254 73 L262 78 L254 83 Z" fill="var(--border-ctrl)"/>
<rect x="262" y="40" width="220" height="76" rx="8" fill="var(--surface)" stroke="var(--border-ctrl)" stroke-width="1.25"/><text x="372" y="83" text-anchor="middle" class="dg-node-text">Implicit trust</text>
<line x1="482" y1="78" x2="509" y2="78" stroke="var(--border-ctrl)" stroke-width="1.5"/><path d="M508 73 L516 78 L508 83 Z" fill="var(--border-ctrl)"/>
<rect x="516" y="40" width="236" height="76" rx="8" fill="var(--surface)" stroke="var(--border-ctrl)" stroke-width="1.25"/><text x="634" y="72.5" text-anchor="middle" class="dg-node-text">Hard to scope or revoke</text><text x="634" y="93.5" text-anchor="middle" class="dg-node-text">per device</text>
<line x1="8" y1="150" x2="752" y2="150" stroke="var(--sep)"/>
<text x="8" y="184" class="dg-kicker">MATURED · DEVICE-OWNED API</text>
<text x="8" y="222" class="dg-lane" fill="var(--status-verified)">ACTIVE DEVICE</text>
<rect x="8" y="236" width="220" height="84" rx="8" fill="var(--surface)" stroke="var(--status-verified)" stroke-width="1.5"/><text x="118" y="272.5" text-anchor="middle" class="dg-node-text">Explicit</text><text x="118" y="293.5" text-anchor="middle" class="dg-node-text">Device ID</text>
<line x1="228" y1="278" x2="255" y2="278" stroke="var(--border-ctrl)" stroke-width="1.5"/><path d="M254 273 L262 278 L254 283 Z" fill="var(--border-ctrl)"/>
<rect x="262" y="236" width="220" height="84" rx="8" fill="var(--surface)" stroke="var(--status-verified)" stroke-width="1.5"/><text x="372" y="272.5" text-anchor="middle" class="dg-node-text">Scoped</text><text x="372" y="293.5" text-anchor="middle" class="dg-node-text">Permissions</text>
<line x1="482" y1="278" x2="509" y2="278" stroke="var(--border-ctrl)" stroke-width="1.5"/><path d="M508 273 L516 278 L508 283 Z" fill="var(--border-ctrl)"/>
<rect x="516" y="236" width="236" height="84" rx="8" fill="var(--surface)" stroke="var(--status-verified)" stroke-width="1.5"/><svg x="530" y="250" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--status-verified)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg><text x="554" y="263" class="dg-status" fill="var(--status-verified)">API Access Granted</text>
<text x="8" y="366" class="dg-lane" fill="var(--status-failure)">REVOKED / LOST DEVICE</text>
<rect x="8" y="380" width="220" height="84" rx="8" fill="var(--surface)" stroke="var(--status-failure)" stroke-width="1.5"/><svg x="22" y="394" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--status-failure)" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg><text x="46" y="407" class="dg-status" fill="var(--status-failure)">Revoked Credential</text>
<line x1="228" y1="422" x2="255" y2="422" stroke="var(--border-ctrl)" stroke-width="1.5"/><path d="M254 417 L262 422 L254 427 Z" fill="var(--border-ctrl)"/>
<rect x="262" y="380" width="220" height="84" rx="8" fill="var(--surface)" stroke="var(--status-failure)" stroke-width="1.5"/><svg x="276" y="394" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--status-failure)" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg><text x="300" y="407" class="dg-status" fill="var(--status-failure)">Blocked Immediately</text>
<line x1="482" y1="422" x2="509" y2="422" stroke="var(--border-ctrl)" stroke-width="1.5"/><path d="M508 417 L516 422 L508 427 Z" fill="var(--border-ctrl)"/>
<rect x="516" y="380" width="236" height="84" rx="8" fill="var(--surface)" stroke="var(--status-attention)" stroke-width="1.5" stroke-dasharray="5 4"/><svg x="530" y="394" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--status-attention)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg><text x="554" y="407" class="dg-status" fill="var(--status-attention)">Re-enroll &amp; Recover</text>
<text x="516" y="492" class="dg-small">Other devices stay online.</text>
<text x="8" y="540" class="dg-small">Each device has its own identity, so one device can be revoked without tearing down the rest.</text>
</svg>
<svg class="diagram-svg diagram-mobile" viewBox="0 0 340 862" role="img" aria-labelledby="ssh-m-title ssh-m-desc" xmlns="http://www.w3.org/2000/svg">
<title id="ssh-m-title">From an SSH tunnel baseline to a device-owned API</title>
<desc id="ssh-m-desc">Baseline: a single shared SSH tunnel relies on implicit trust and is hard to scope or revoke per device. Matured device-owned API: an active device presents an explicit device ID and scoped permissions and is granted API access. A revoked or lost device has its credential revoked, is blocked immediately, and can re-enroll and recover, while other devices stay online.</desc>
<text x="1" y="20" class="dg-kicker">BASELINE · SSH TUNNEL</text><rect x="1" y="32" width="338" height="50" rx="8" fill="var(--surface)" stroke="var(--border-ctrl)" stroke-width="1.25"/><text x="170" y="62" text-anchor="middle" class="dg-node-text">Single shared pipe</text><line x1="170" y1="82" x2="170" y2="101" stroke="var(--border-ctrl)" stroke-width="1.5"/><path d="M165 100 L170 108 L175 100 Z" fill="var(--border-ctrl)"/><rect x="1" y="108" width="338" height="50" rx="8" fill="var(--surface)" stroke="var(--border-ctrl)" stroke-width="1.25"/><text x="170" y="138" text-anchor="middle" class="dg-node-text">Implicit trust</text><line x1="170" y1="158" x2="170" y2="177" stroke="var(--border-ctrl)" stroke-width="1.5"/><path d="M165 176 L170 184 L175 176 Z" fill="var(--border-ctrl)"/><rect x="1" y="184" width="338" height="50" rx="8" fill="var(--surface)" stroke="var(--border-ctrl)" stroke-width="1.25"/><text x="170" y="214" text-anchor="middle" class="dg-node-text">Hard to scope or revoke per device</text><line x1="1" y1="262" x2="339" y2="262" stroke="var(--sep)"/><text x="1" y="296" class="dg-kicker">MATURED · DEVICE-OWNED API</text><text x="1" y="328" class="dg-lane" fill="var(--status-verified)">ACTIVE DEVICE</text><rect x="1" y="340" width="338" height="50" rx="8" fill="var(--surface)" stroke="var(--status-verified)" stroke-width="1.5"/><text x="170" y="370" text-anchor="middle" class="dg-node-text">Explicit Device ID</text><line x1="170" y1="390" x2="170" y2="409" stroke="var(--border-ctrl)" stroke-width="1.5"/><path d="M165 408 L170 416 L175 408 Z" fill="var(--border-ctrl)"/><rect x="1" y="416" width="338" height="50" rx="8" fill="var(--surface)" stroke="var(--status-verified)" stroke-width="1.5"/><text x="170" y="446" text-anchor="middle" class="dg-node-text">Scoped Permissions</text><line x1="170" y1="466" x2="170" y2="485" stroke="var(--border-ctrl)" stroke-width="1.5"/><path d="M165 484 L170 492 L175 484 Z" fill="var(--border-ctrl)"/><rect x="1" y="492" width="338" height="52" rx="8" fill="var(--surface)" stroke="var(--status-verified)" stroke-width="1.5"/><svg x="17" y="506" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--status-verified)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg><text x="41" y="519" class="dg-status" fill="var(--status-verified)">API Access Granted</text><text x="1" y="598" class="dg-lane" fill="var(--status-failure)">REVOKED / LOST DEVICE</text><rect x="1" y="610" width="338" height="52" rx="8" fill="var(--surface)" stroke="var(--status-failure)" stroke-width="1.5"/><svg x="17" y="624" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--status-failure)" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg><text x="41" y="637" class="dg-status" fill="var(--status-failure)">Revoked Credential</text><line x1="170" y1="662" x2="170" y2="681" stroke="var(--border-ctrl)" stroke-width="1.5"/><path d="M165 680 L170 688 L175 680 Z" fill="var(--border-ctrl)"/><rect x="1" y="688" width="338" height="52" rx="8" fill="var(--surface)" stroke="var(--status-failure)" stroke-width="1.5"/><svg x="17" y="702" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--status-failure)" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg><text x="41" y="715" class="dg-status" fill="var(--status-failure)">Blocked Immediately</text><line x1="170" y1="740" x2="170" y2="759" stroke="var(--border-ctrl)" stroke-width="1.5"/><path d="M165 758 L170 766 L175 758 Z" fill="var(--border-ctrl)"/><rect x="1" y="766" width="338" height="52" rx="8" fill="var(--surface)" stroke="var(--status-attention)" stroke-width="1.5" stroke-dasharray="5 4"/><svg x="17" y="780" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--status-attention)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg><text x="41" y="793" class="dg-status" fill="var(--status-attention)">Re-enroll &amp; Recover</text><text x="1" y="846" class="dg-small">Other devices stay online.</text>
</svg>
<figcaption>Figure: the SSH tunnel baseline compared with the device-owned API, including the active-device path and the revoked or lost device path. Placeholder example.</figcaption>
</figure>

## Moving to device-owned APIs

The device-owned API made those concerns explicit:

- **Explicit identities.** Each device has its own identity, so requests can be tied to the device that made them.
- **Scoped permissions.** A device gets the access it needs, rather than sharing broad trust.
- **Clean revocation.** When a device is lost or retired, its access can be revoked without affecting the others.
- **Predictable recovery.** A device can be re-enrolled and brought back without tearing down the rest of the system.

## Architecture matures through use

Real architecture matures through use. The tunnel was a working baseline, testing showed where it strained, and the API answered those specific problems. Describing that progression honestly is more useful than pretending the final answer was designed on day one.
