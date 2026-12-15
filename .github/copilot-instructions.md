# GitHub Copilot instructions

Read the repository-root `AGENTS.md` before making changes. It is the shared source of project architecture, implementation workflow, and Base44 skill activation rules.

This project currently uses Next.js 15, React 19, Supabase, and Gemini. Do not assume it is a Base44 app or introduce Base44 dependencies/services unless the user explicitly requests Base44 work.

When a task genuinely involves Base44, follow the Base44 section in `AGENTS.md` and install/read the official skills from https://github.com/base44/skills before implementing. Keep unrelated work on the existing stack.
