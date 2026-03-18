# Contributing to CryptoLayer Architecture

Thank you for your interest in contributing. This document covers how to propose changes to the specification, the CLI, or the documentation.

---

## Types of contributions

### 1. Specification changes (SPEC.md)
- Open an issue describing the rule you want to add, change, or remove
- Tag it with `spec`
- Changes to MUST/MUST NOT rules require discussion before a PR

### 2. CLI improvements
- Bug fixes: open a PR directly with a clear description
- New features: open an issue first tagged `cli-feature`

### 3. Documentation
- Typos, clarifications, and examples: PR directly
- New sections: open an issue first

---

## Development setup

```bash
git clone https://github.com/Ericksistem/cryptolayer-architecture.git
cd cryptolayer-architecture
npm install
npm link           # makes `cryptolayer` available globally on your machine
cryptolayer init test-project
```

---

## Commit convention

```
feat: add --no-typescript flag to init command
fix: handle existing directory correctly in generator
docs: clarify dto vs types in SPEC.md
spec: add rule for context vs store
```

---

## Code of conduct

Be direct, technical, and constructive. Discussions about layer rules should be grounded in concrete problems, not preferences.

---

## Author

Erick Caceres — [github.com/Ericksistem](https://github.com/Ericksistem) — [LinkedIn](https://www.linkedin.com/in/erick-c%C3%A1ceres-013235252/)
