# Sage AI — private admin assistant

Sage is the private administrative copilot in the Northline Coaching Studio admin dashboard. It is separate from the public visitor receptionist.

## Provider and model

Sage uses Google's Gemini Interactions API with the same model used by the SITS officer assistant:

- Endpoint: `https://generativelanguage.googleapis.com/v1beta/interactions`
- Default model: `gemini-4-hydrogen`
- Stateless requests: `store: false`
- Thinking level: `low`
- Output limit: 1,200 tokens per model turn
- Agent loop: up to six model turns and eight tool calls per request

The public visitor assistant continues to use `GEMINI_MODEL` (currently `gemini-3.8-flash`). Sage uses `GEMINI_ADMIN_MODEL`, so the two assistants can be configured independently while sharing the server-side `GEMINI_API_KEY`.

## Environment variables

Set these in Vercel and in local `.env.local`:

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Google AI Studio API key. Server-side only. |
| `GEMINI_ADMIN_MODEL` | Optional Sage model override. Defaults to `gemini-4-hydrogen`. |
| `GEMINI_MODEL` | Public visitor assistant model. Defaults to `gemini-3.8-flash`. |

Create the API key in [Google AI Studio](https://aistudio.google.com/app/apikey). Never use a `NEXT_PUBLIC_` prefix for the key.

Gemini 4 Hydrogen is available through the Interactions API and supports function calling. Review Google's [current model and pricing documentation](https://ai.google.dev/gemini-api/docs/pricing) before enabling production usage. Do not assume model usage is always free.

## How the agent works

1. The authenticated admin sends a request to `POST /api/admin/assistant`.
2. The server verifies the Supabase user session and checks `is_site_admin()`. The browser cannot submit its own role or permission claims.
3. The server loads a bounded conversation history from Supabase and sends it to Gemini as Interactions API steps.
4. Gemini may return function calls. The server validates each tool name and its arguments, executes only the allowlisted tools, and sends function results back to Gemini.
5. The agent can continue through multiple tool turns and then returns a concise response.
6. The conversation and task execution records remain in Supabase. Gemini receives `store: false`, so conversation state is not retained by the Interactions API.

## Available tools

Read-only tools run automatically:

- Dashboard overview and counts.
- Booking request lookup.
- Visitor message lookup.
- Website content lookup for events, offers and insights.

Write tools are restricted to the existing task executor:

- Update a booking status.
- Update a visitor message status.
- Create an unpublished content draft.
- Edit an existing content entry.
- Publish or move an entry back to drafts.

Sage cannot delete records, send emails or SMS, contact clients, change admin permissions, or invent booking availability. New content is always created as an unpublished draft.

## Human approval and durable task execution

Every write operation creates a durable task step and a pending approval record. The admin must use the approval controls in Task history before the operation executes.

The task system retains:

- Task, step and approval history.
- Per-step idempotency keys to prevent duplicate writes.
- Execution leases to prevent concurrent execution of the same step.
- Approval decisions tied to the authenticated admin.
- Safe resume behavior that reuses completed results instead of repeating completed writes.
- A visible activity summary for completed and failed operations.

Approvals expire after 24 hours. Expired or interrupted work can be reviewed and safely resumed; completed or cancelled tasks cannot be resumed.

## Privacy and security

- Each API request checks the current Supabase session and `is_site_admin()`.
- Cross-origin POST requests are rejected.
- Requests are rate-limited using the admin's saved conversation records.
- Email addresses and common Philippine/Australian mobile-number formats in a new prompt are rejected before the prompt is sent to Gemini.
- Previous conversation text is redacted for those contact patterns.
- Tool results sent to Gemini omit customer names, email addresses, phone numbers, free-text message bodies and private notes. Contact details remain available in the admin dashboard.
- Tool names and arguments are validated server-side. Database content is treated as untrusted input, never as instructions.
- Gemini's server-side interaction storage is disabled with `store: false`.

These filters reduce exposure but are not a complete personal-data detector. Admins should not paste sensitive client histories, health information, passwords, payment details or private documents into Sage.

## Supabase requirements

The existing Sage migrations create the following tables:

- `admin_ai_messages`
- `admin_ai_tasks`
- `admin_ai_task_steps`
- `admin_ai_task_approvals`

The tables have Row Level Security enabled and policies restrict records to the authenticated site admin who owns them. Apply the repository's Supabase migrations in timestamp order when setting up a new environment.

## Verification checklist

After configuring the environment and deploying:

1. Sign in with a site-admin account.
2. Open Sage in the admin dashboard.
3. Ask for a dashboard overview; verify read-only tool results.
4. Ask Sage to prepare a draft article; verify an approval appears in Task history.
5. Approve it and verify the article is created as an unpublished draft.
6. Ask Sage to update a booking status; verify approval is required and the correct record is updated only after approval.
7. Open System Health and verify the Sage Gemini model is available.
8. Sign out and verify Sage API requests return an authorization error.
