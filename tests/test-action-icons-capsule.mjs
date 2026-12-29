import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Regression checks for the user-message action icons and the version-confirm capsule.
// Pure source checks so the suite stays offline and needs no browser/DSH runtime.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ui = fs.readFileSync(path.join(root, 'src/core/ui.js'), 'utf8');
const view = fs.readFileSync(path.join(root, 'src/features/bubble/view.js'), 'utf8');
const pager = fs.readFileSync(path.join(root, 'src/features/history/pager.js'), 'utf8');

// 1. Action buttons: official 28x28 / 6px / zero border shape, 16px currentColor icons.
assert.ok(ui.includes('function userActionIconStyle(active)'), 'icon action style helper present');
assert.ok(ui.includes('width: "calc(28px + var(--dsh-content-font-delta, 0px))"'), 'button width follows content font delta');
assert.ok(ui.includes('padding: "6px"'), 'button padding matches official MessageIconActions');
assert.ok(ui.includes('color: active ? "var(--dsw-alias-label-secondary)" : "var(--dsw-alias-label-tertiary)"'), 'resting/hover colors use theme label tokens');
assert.ok(ui.includes('WebkitTapHighlightColor: "transparent"'), 'iOS tap highlight suppressed');
assert.ok(ui.includes('React.createElement(Primitives.IconEditOutlineRegular, { size: 16, className: "dbe-action-svg" })'), 'edit uses official primitives SVG');
assert.ok(ui.includes('data-dbe-action-icon\": \"mask\"'), 'recall bitmap is tinted via alpha mask/currentColor');
assert.ok(ui.includes('backgroundColor: "currentColor"'), 'mask follows currentColor');
assert.ok(!/var bs = 34|width: 34,\s*height: 34/.test(ui), 'old 34px action buttons removed');
assert.ok(ui.includes('IconCheckOutline, { size: 16 }') && ui.includes('IconCopyOutline, { size: 16 }'), 'copy/check icons use 16px');

// 2. View usage: row spacing/height and the three user-message buttons.
assert.ok(view.includes('gap: "8px"') && view.includes('height: "calc(28px + var(--dsh-content-font-delta, 0px))"'), 'action row uses official 8px gap/28px height');
assert.ok(view.includes('userActionIcon("recall")') && view.includes('userActionIcon("edit")'), 'recall/edit use shared action icon helper');
assert.ok(!view.includes('iconImg(ICONS.'), 'no black bitmap icons remain in user bubble actions');

// 3. Version confirm capsule: opaque theme backing outside, grey recall-style capsule inside.
assert.ok(pager.includes('import { ConfirmCapsule } from "../recall/capsule.js";'), 'pager reuses recall ConfirmCapsule');
assert.ok(pager.includes('React.createElement(ConfirmCapsule, {'), 'floating panel contains ConfirmCapsule');
assert.ok(pager.includes('"data-dsh-easyrewrite": "pager-confirm-capsule"'), 'outer pager capsule marker kept');
const confirmStart = pager.indexOf('pager-confirm-capsule');
const confirmEnd = pager.indexOf('pager-historical-badge', confirmStart);
const confirmBlock = pager.slice(confirmStart, confirmEnd);
assert.ok(confirmBlock.includes('background: "var(--dsw-alias-bg-layer-2, Canvas)"'), 'outer backing stays opaque theme layer');
assert.ok(!confirmBlock.includes('#4d6bfe'), 'blue confirm button removed in favor of shared capsule');
assert.ok(pager.includes('onConfirm: function () { executeGo(pendingTargetIndex); }'), 'confirm still executes version switch');
assert.ok(pager.includes('onCancel: function () { setPendingTargetIndex(null); }'), 'cancel still dismisses without switching');
console.log('ok - action icons + version confirm capsule regression');
