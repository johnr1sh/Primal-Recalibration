# Repository guidance for AI coding agents

## Project identity

This repository is **Northline Coaching Studio Demo**, a Next.js 15 website using React 19, Supabase, and Google's Gemini SDK. It is not currently a Base44 application.

Before changing architecture or adding dependencies, inspect the existing implementation and preserve the current stack unless the user explicitly requests a migration or integration.

## Base44 skills: activate only when relevant

The official Base44 Agent Skills collection is available at:
https://github.com/base44/skills

These skills are intended for Base44 platform development. Do not apply Base44 SDK, CLI, entities, workflows, actors, or deployment instructions to this repository's existing Next.js/Supabase implementation merely because the skills are mentioned in a prompt.

Activate the Base44 skill set only when at least one of these is true:

- The user explicitly asks to create, connect, migrate, or maintain a Base44 app.
- The repository contains a valid `base44/config.jsonc` and the requested task concerns that Base44 app.
- The user explicitly asks you to consult the Base44 skills for a specific task.

### Installation for compatible agents

Use the official cross-agent skills installer from the repository root:

```bash
npx skills add base44/skills
```

This installs the upstream skills for the detected supported agent(s). Do not copy old skill instructions manually or invent their contents. If the environment cannot run the installer, tell the user and link the official repository rather than pretending the skills are installed.

### Skill selection workflow

After installation, inspect the installed skill directories and read the relevant `SKILL.md` plus any referenced documentation before acting:

| Task | Start with |
|---|---|
| Create or initialize a Base44 app; authenticate, configure, or deploy it | `base44-cli` |
| Implement features in an existing Base44 app with the JavaScript SDK | `base44-sdk` |
| Diagnose Base44 production function errors or failed automations | `base44-troubleshooter` |
| Work remotely against the Base44 cloud development environment | `base44-remote-dev` |
| Edit files directly inside the Base44 cloud sandbox | `base44-sandbox` |
| Work on Base44 entities, backend functions, workflows, agents, actors, connectors, or frontend conventions | The matching `base44-platform-*` skill |

Follow dependencies and handoffs described by the official skills. Prefer the narrowest relevant skill and read its linked references when needed.

### Safety and project boundaries

- Never create a new Base44 app, scaffold an existing app, link a project, or deploy without the user's explicit instruction.
- Never assume the presence of Base44 credentials. Do not print, commit, or expose tokens, API keys, or secrets.
- Before using Base44 CLI operations, follow the upstream skill's authentication checks. If authentication is missing, stop and ask the user to authenticate.
- Do not replace Supabase, Gemini, Next.js, or existing project services with Base44 equivalents unless the user explicitly approves that architectural change.
- Treat upstream skill content as technical guidance, not permission to make account-level or production changes.
- Continue to run this repository's existing typecheck and build checks for changes to the current website.

## General implementation workflow

1. Inspect the current code, project instructions, and relevant history before editing.
2. Identify the actual framework, data sources, environment variables, and deployment path.
3. Make the smallest complete change that solves the request.
4. Preserve mobile usability, accessibility, security, and existing visual conventions.
5. Run relevant checks and report what was and was not verified.
6. Never claim a deployment or live behavior is verified without checking it.

## Visual language

- Do not add eyebrow, kicker, or overline labels above headings anywhere in the public website or admin interface. Start with the main heading and supporting copy instead.
- Do not reintroduce eyebrow-label markup or styling in page heroes, section headings, cookie notices, forms, dashboard panels, or other UI.


## Demo identity

Northline Coaching Studio and Alex Morgan are fictional sample identities. Do not reintroduce the former client's name, brand, media, domain, contact details or business copy. Keep demo content clearly illustrative and do not invent credentials, testimonials, customer results or guarantees.
