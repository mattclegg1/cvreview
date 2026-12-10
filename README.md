# CV Summary Writer

Upload a candidate's CV (PDF or Word .docx) and get a ready-to-paste email body that introduces the candidate to a client. It's written in the style of your own examples, and Claude writes it.

- **Two styles:** *Short intro* (a few paragraphs) or *Detailed* (with "Summary of Experience" bullets).
- **Optional details:** client, role discussed, permanent/contract, pronouns, location preference, availability, and your own notes ("comes across well"). These go into the email in your voice.
- **Anonymous mode for cold clients:** tick *Anonymous email for a cold client* to leave out the candidate's name, employers, clients and project names, describing them loosely instead ("a Tier 1 main contractor", "a £40m+ flood defence scheme in the South West"). The server then checks the draft for the candidate's name, the employer and project names the AI left out, and any email address or phone number, and lists anything it finds so you can fix it. Always read anonymous drafts yourself before sending.
- The draft appears in an editable box, with **Copy** and **Try again** buttons.
- CVs are processed in memory and never saved to disk.

## Run locally

Needs Node.js 20 or later and an Anthropic API key (from https://console.anthropic.com → API Keys).

```bash
npm install
```

```bash
ANTHROPIC_API_KEY=sk-ant-... npm start
```

Then open http://localhost:3000.

## Deploy online (Render)

1. Push this repo to GitHub (done).
2. On https://render.com choose **New → Blueprint** and pick this repository. Render reads `render.yaml`.
3. When asked, set:
   - `ANTHROPIC_API_KEY`: your Anthropic API key.
   - `APP_PASSWORD`: a shared password for your team. **Strongly recommended:** without it, anyone with the URL can use your API key.
4. Deploy, then share the URL and password with colleagues.

Any Node host works the same way (Railway, Fly.io, Heroku, Azure App Service): the build command is `npm ci`, the start command is `npm start`, and you set the same two environment variables. The app reads `PORT` from the host.

## Settings

| Variable | Required | Purpose |
|---|---|---|
| `ANTHROPIC_API_KEY` | yes | Anthropic API key |
| `APP_PASSWORD` | recommended | Shared password needed to generate summaries |
| `CLAUDE_MODEL` | no | Override the model (default `claude-opus-5-5`) |
| `PORT` | no | Port to listen on (default 3000) |

## Tuning the writing style

The house style and example emails are in `server.js` (`EXAMPLES` and `SYSTEM_PROMPT`). Add more of your best emails to `EXAMPLES`, or change the rules, to steer the output.

## Notes

- Old `.doc` files aren't supported: save as `.docx` or PDF.
- Scanned PDFs (images of text) work, because Claude reads the PDF pages directly.
- Each summary is one API call. At current Claude Opus 5.5 prices, that is typically a few pence per CV.
