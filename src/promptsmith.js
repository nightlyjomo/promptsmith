#!/usr/bin/env node
/**
 * promptsmith — a prompt engineering toolkit for testing and comparing LLM outputs.
 *
 * Works with zero configuration using a deterministic MOCK backend, or with a
 * real backend if you set ANTHROPIC_API_KEY (Claude) and/or OPENAI_API_KEY (GPT).
 *
 * Usage:
 *   node src/promptsmith.js run --prompt "Explain recursion" --models mock,claude,gpt
 *   node src/promptsmith.js run --file prompts/example.txt --models mock
 *   node src/promptsmith.js compare results/run-<id>.json
 *   node src/promptsmith.js list
 */

const fs = require('fs');
const path = require('path');

const RESULTS_DIR = path.join(process.cwd(), 'results');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

/** Deterministic offline "model" so promptsmith works with no API keys. */
function mockComplete(prompt) {
  const words = prompt.trim().split(/\s+/);
  const summary = words.slice(0, 12).join(' ');
  return [
    `[mock] Here's a structured response to: "${summary}${words.length > 12 ? '…' : ''}"`,
    '1. Key idea restated in simple terms.',
    '2. A short supporting example.',
    '3. A one-line takeaway.',
    `(prompt length: ${prompt.length} chars, ${words.length} words)`,
  ].join('\n');
}

async function callAnthropic(prompt) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': key,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 512,
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  const data = await res.json();
  const text = (data.content || []).map((b) => b.text || '').join('\n');
  return text || JSON.stringify(data);
}

async function callOpenAI(prompt) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  const data = await res.json();
  return data.choices?.[0]?.message?.content || JSON.stringify(data);
}

const BACKENDS = {
  mock: async (prompt) => mockComplete(prompt),
  claude: async (prompt) => (await callAnthropic(prompt)) || `[claude:skipped] Set ANTHROPIC_API_KEY to enable. Falling back to mock:\n${mockComplete(prompt)}`,
  gpt: async (prompt) => (await callOpenAI(prompt)) || `[gpt:skipped] Set OPENAI_API_KEY to enable. Falling back to mock:\n${mockComplete(prompt)}`,
};

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const [k, v] = a.slice(2).split('=');
      args[k] = v === undefined ? argv[++i] : v;
    } else {
      args._.push(a);
    }
  }
  return args;
}

async function cmdRun(args) {
  let prompt = args.prompt;
  if (!prompt && args.file) prompt = fs.readFileSync(args.file, 'utf8');
  if (!prompt) {
    console.error('Provide --prompt "text" or --file path/to/prompt.txt');
    process.exit(1);
  }
  const models = (args.models || 'mock').split(',').map((m) => m.trim());

  console.log(`\n🧪 promptsmith run — ${models.length} model(s)\n`);
  const outputs = {};
  for (const m of models) {
    const fn = BACKENDS[m];
    if (!fn) {
      console.warn(`Unknown model "${m}", skipping. Available: ${Object.keys(BACKENDS).join(', ')}`);
      continue;
    }
    process.stdout.write(`→ running "${m}"... `);
    const start = Date.now();
    const output = await fn(prompt);
    const ms = Date.now() - start;
    console.log(`done (${ms}ms)`);
    outputs[m] = { output, ms };
  }

  console.log('');
  for (const [m, r] of Object.entries(outputs)) {
    console.log(`── ${m} (${r.ms}ms) ${'─'.repeat(Math.max(1, 40 - m.length))}`);
    console.log(r.output);
    console.log('');
  }

  ensureDir(RESULTS_DIR);
  const id = Date.now();
  const outFile = path.join(RESULTS_DIR, `run-${id}.json`);
  fs.writeFileSync(outFile, JSON.stringify({ prompt, models, outputs, ts: new Date().toISOString() }, null, 2));
  console.log(`Saved results to ${path.relative(process.cwd(), outFile)}`);
}

function cmdCompare(args) {
  const file = args._[0];
  if (!file || !fs.existsSync(file)) {
    console.error('Usage: promptsmith compare <results/run-file.json>');
    process.exit(1);
  }
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  console.log(`\n📊 Comparing outputs for prompt:\n"${data.prompt}"\n`);
  const rows = Object.entries(data.outputs);
  for (const [model, r] of rows) {
    console.log(`### ${model} (${r.ms}ms, ${r.output.length} chars)`);
    console.log(r.output);
    console.log('');
  }
}

function cmdList() {
  console.log('Available backends:', Object.keys(BACKENDS).join(', '));
  console.log('(mock always works offline; claude/gpt need ANTHROPIC_API_KEY / OPENAI_API_KEY)');
}

async function main() {
  const [, , cmd, ...rest] = process.argv;
  const args = parseArgs(rest);

  if (cmd === 'run') return cmdRun(args);
  if (cmd === 'compare') return cmdCompare(args);
  if (cmd === 'list') return cmdList();

  console.log('promptsmith — a prompt engineering toolkit\n');
  console.log('Commands:');
  console.log('  run --prompt "..." --models mock,claude,gpt');
  console.log('  run --file prompts/example.txt --models mock');
  console.log('  compare results/run-<id>.json');
  console.log('  list');
}

if (require.main === module) {
  main().catch((err) => {
    console.error('Error:', err.message);
    process.exit(1);
  });
}

module.exports = { mockComplete, BACKENDS };
