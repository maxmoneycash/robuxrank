# Contributing to RobuxRank

Contributions are welcome — bug reports, new CLI workflows, better formatting, new AI skills, and developer examples.

## Development Setup

```bash
git clone https://github.com/maxmoneycash/robuxrank.git
cd robuxrank
npm install
npm run typecheck
npm run build
npm test
```

To run live API integration tests (hits public endpoints):

```bash
npm run test:live
```

## Guidelines
- Use only Roblox's public APIs and RobuxRank's public `/api/v1/*` endpoints.
- Never invent stats or present modelled revenue estimates as reported payouts.
- Keep unit tests fast and deterministic (mock `fetch` in `tests/`).
- Run `npm run typecheck && npm run build && npm test` before opening a pull request.
