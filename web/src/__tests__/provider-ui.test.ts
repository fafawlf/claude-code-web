import { test } from 'node:test';
import assert from 'node:assert/strict';
import React, { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { AgentMenu } from '../components/AgentMenu';
import { ModelMenu } from '../components/ModelMenu';
import { NodeProviderMenu } from '../components/NodeProviderMenu';
import { DEFAULT_CLAUDE_MODEL, defaultModelForProvider, modelLabel, modelOptionsForProvider, providerLabel } from '../types';

(globalThis as unknown as { React: typeof React }).React = React;

test('provider helpers expose distinct Claude and Codex model menus', () => {
  assert.equal(providerLabel('codex'), 'Codex');
  assert.ok(modelOptionsForProvider('claude').some((m) => m.id.startsWith('claude-')));
  assert.equal(modelOptionsForProvider('claude')[0].id, 'claude-opus-5-5');
  assert.ok(modelOptionsForProvider('claude').some((m) => m.id === DEFAULT_CLAUDE_MODEL));
  assert.ok(modelOptionsForProvider('claude').some((m) => m.id === 'claude-opus-5-6'));
  assert.ok(modelOptionsForProvider('claude').some((m) => m.id === 'claude-fable-5-2'));
  assert.ok(modelOptionsForProvider('claude').some((m) => m.id === 'claude-fable-5-1'));
  assert.ok(modelOptionsForProvider('claude').some((m) => m.id === 'claude-fable-5'));
  assert.ok(modelOptionsForProvider('claude').some((m) => m.id === 'claude-sonnet-5'));
  assert.equal(defaultModelForProvider('claude'), DEFAULT_CLAUDE_MODEL);
  assert.equal(modelLabel('claude'), 'Opus 5.5');
  assert.equal(modelLabel('claude', 'claude-opus-5-6'), 'Opus 5.6');
  assert.equal(modelLabel('claude', 'claude-opus-5-5'), 'Opus 5.5');
  assert.equal(modelLabel('claude', 'claude-opus-4-8'), 'Opus 4.8');
  assert.equal(modelLabel('claude', 'claude-fable-5-2'), 'Fable 5.2');
  assert.equal(modelLabel('claude', 'claude-fable-5-1'), 'Fable 5.1');
  assert.equal(modelLabel('claude', 'claude-fable-5'), 'Fable 5');
  assert.equal(modelLabel('claude', 'claude-sonnet-5'), 'Sonnet 5');
  assert.ok(modelOptionsForProvider('codex').some((m) => m.id.includes('codex')));
  assert.equal(modelOptionsForProvider('codex')[0].id, 'gpt-5.5');
});

test('NodeProviderMenu renders the selected node/provider without ssh details', () => {
  const html = renderToStaticMarkup(createElement(NodeProviderMenu, {
    nodes: [
      { id: 'local', label: 'MacBook', kind: 'local', defaultCwd: '/Users/me/code', providers: ['claude', 'codex'], connected: true },
      { id: 'do', label: 'DO', kind: 'ssh', defaultCwd: '/root/app', providers: ['claude'], connected: false },
    ],
    currentNodeId: 'local',
    currentProvider: 'codex',
    onSelect: () => {},
  }));

  assert.match(html, /MacBook/);
  assert.match(html, /Codex/);
  assert.doesNotMatch(html, /user@/);
});

test('ModelMenu switches labels by provider', () => {
  const claude = renderToStaticMarkup(createElement(ModelMenu, {
    current: undefined,
    provider: 'claude',
    onSelect: () => {},
  }));
  const codex = renderToStaticMarkup(createElement(ModelMenu, {
    current: undefined,
    provider: 'codex',
    onSelect: () => {},
  }));

  assert.match(claude, /Opus 5\.5/);
  assert.match(codex, /Codex default/);
});

test('AgentMenu collapses node, model, auth, and skin into one topbar chip', () => {
  const html = renderToStaticMarkup(createElement(AgentMenu, {
    nodes: [{ id: 'local', label: 'MacBook', kind: 'local', defaultCwd: '/Users/me/code', providers: ['claude', 'codex'], connected: true }],
    currentNodeId: 'local',
    currentProvider: 'codex',
    currentModel: undefined,
    codexDefaultModel: 'gpt-5.5',
    codexAuth: { source: 'chatgpt', plan: 'pro', label: 'Codex Pro', detail: 'ChatGPT login' },
    auth: { source: 'api', label: 'API key', detail: 'ANTHROPIC_API_KEY' },
    skin: 'warm',
    onSelectNodeProvider: () => {},
    onSelectModel: () => {},
    onSelectClaudeAuthMode: () => {},
    onSelectSkin: () => {},
  }));

  assert.match(html, /Codex · GPT-5.5/);
  assert.doesNotMatch(html, /API key/);
});
