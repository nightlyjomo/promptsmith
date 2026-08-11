# 🧪 promptsmith

![CI](https://img.shields.io/github/actions/workflow/status/YOUR_ORG/promptsmith/ci.yml?branch=main&label=CI)
![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D20-brightgreen)
![Release](https://img.shields.io/github/v/release/YOUR_ORG/promptsmith?include_prereleases)

A prompt engineering toolkit for **testing and comparing LLM outputs** side-by-side —
run the same prompt across multiple backends, save results, and diff them.

Works fully offline out of the box (deterministic mock backend), and upgrades
automatically to real models if you provide API keys.

## ✨ Features

- Run one prompt across multiple "models" (`mock`, `claude`, `gpt`) in a single command
- Zero-config offline mode — no API key required to try it
- Every run is saved as JSON under `results/` for later comparison
- Simple `compare` command to review a saved run
- Achievement tracker + full GitHub automation scripts included

## 📦 Install

```bash
git clone https://github.com/YOUR_ORG/promptsmith.git
cd promptsmith
bash scripts/setup.sh
npm install
```

## 🚀 Usage

Run a prompt against the offline mock backend (no keys needed):

```bash
npm start -- run --prompt "Explain recursion to a beginner" --models mock
```

Run the same prompt across multiple backends (set keys first for real models):

```bash
export ANTHROPIC_API_KEY=sk-ant-...
export OPENAI_API_KEY=sk-...
node src/promptsmith.js run --prompt "Write a haiku about the ocean" --models mock,claude,gpt
```

Run a prompt from a file:

```bash
node src/promptsmith.js run --file prompts/example.txt --models mock
```

Compare a saved run:

```bash
node src/promptsmith.js compare results/run-1234567890.json
```

List available backends:

```bash
node src/promptsmith.js list
```

## 🧰 npm scripts

| Script | Description |
|---|---|
| `npm start` | Run the CLI (`src/promptsmith.js`) |
| `npm test` | Run the unit tests |
| `npm run tracker` | Show achievement badge progress |
| `npm run roadmap` | Show the Day 1 → Month 1 roadmap |

## 🏆 GitHub achievement scripts

```bash
bash scripts/unlock-all.sh     # interactive menu, includes "Full Blast"
bash scripts/quickdraw.sh      # open + close an issue fast
bash scripts/yolo.sh           # branch -> PR -> merge, no review
bash scripts/publicist.sh      # cut a v1.0.0 release
bash scripts/pull-shark.sh 16  # merge N PRs (2/16/128 = Bronze/Silver/Gold)
bash scripts/pair-extraordinaire.sh "Ada Lovelace" "ada@example.com"
```

All scripts require [`gh`](https://cli.github.com/) authenticated (`gh auth login`) and auto-detect your repo.

## 🤝 Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## 📄 License

[MIT](LICENSE)
