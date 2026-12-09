# InterviewIQ

InterviewIQ helps candidates prepare for a specific role. Upload a PDF resume and paste a job description to get a practice plan with technical and behavioral questions, model answers, a role match score, skill gaps, and a day-by-day roadmap.

## What you can do

- **Overview** builds an interview plan from a resume, a job description, and optional context.
- **Saved plans** lets you revisit reports, rename them, or delete them.
- **Downloads** lets you preview and re-download tailored resume PDFs. New PDFs are saved to your account in MongoDB. Older copies saved only in the browser remain available on that device.
- **Appearance** offers System, Light, and Dark modes and remembers your choice in the browser.

## Run locally

You’ll need Node.js 22.13 or newer in the 22.x series, or Node.js 24.x, plus npm, Python 3.13, MongoDB, and API keys for Gemini and Groq. [MongoDB connection guide](https://www.mongodb.com/docs/manual/connect-to-cluster/) [Gemini API setup](https://ai.google.dev/gemini-api/docs/get-started) [Groq API setup](https://console.groq.com/docs/quickstart)

### 1. Set up the backend

```bash
git clone https://github.com/justpiyushi/InterviewIQ.git
cd InterviewIQ/Backend
npm ci
```

Create `Backend/.env` with these settings. Replace the placeholders and keep the file out of version control. Generate the gateway key with `node -p "require('node:crypto').randomBytes(32).toString('hex')"` and add the `sk-` prefix.

```dotenv
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017
DB_NAME=interviewiq
JWT_SECRET=replace-with-a-long-random-secret
GEMINI_API_KEY=replace-with-your-gemini-api-key
GROQ_API_KEY=replace-with-your-groq-api-key
LITELLM_MASTER_KEY=sk-replace-with-a-random-gateway-key
```

Existing local setups can continue using `GOOGLE_API_KEY` for Gemini.

The server appends `/${DB_NAME}` to `MONGODB_URI`, so use a base URI without a database path, trailing slash, or query string. For Atlas, use the base SRV URI for your cluster. [MongoDB URI formats](https://www.mongodb.com/docs/manual/reference/connection-string-formats/)

Use port `3000` for local development. The frontend sends API requests to `http://localhost:3000`, while the backend falls back to port `4000` if `PORT` is omitted.

### 2. Start LiteLLM and the API

From `Backend/`, install the pinned gateway in its own Python environment. On Windows, run:

```powershell
python -m venv .venv-litellm
.\.venv-litellm\Scripts\python.exe -m pip install -r gateway/requirements.txt
npm run gateway
```

On macOS and Linux, use `python3 -m venv .venv-litellm` and `.venv-litellm/bin/python -m pip install -r gateway/requirements.txt`, then run `npm run gateway`.

Keep the gateway running on `127.0.0.1:4100`. Open another terminal in `Backend/` and run `npm run dev`.

### 3. Start the frontend

In another terminal, run these commands from the repository root.

```bash
cd Frontend
npm ci
npm run dev -- --port 5173 --strictPort
```

The backend allows credentialed requests from the frontend’s development origin. Use `localhost` in the browser so sign-in uses the expected host. [Open InterviewIQ](http://localhost:5173)

### 4. Create a plan

1. Create an account or sign in.
2. Paste a job description and upload a PDF resume up to 3 MB. Add optional context if you want the plan to focus on specific experience or topics.
3. Generate the plan and open its technical questions, behavioral questions, or preparation roadmap.
4. Use **Download resume** on the plan to generate a tailored PDF. Open **Downloads** to view or retrieve the saved file later.

## How it works

| Layer | Implementation |
| --- | --- |
| Frontend | React, React Router, Sass, and Vite |
| API | Node.js and Express |
| Authentication | JWT sessions carried in cookies |
| Storage | MongoDB through Mongoose |
| AI gateway | LiteLLM with Gemini 3.6 Flash and Groq’s `openai/gpt-oss-120b` fallback |
| Resume and PDF processing | `pdf-parse`, Multer, and Puppeteer |

The backend sends extracted resume text, the role description, and optional context to LiteLLM. The gateway sends the request to Gemini first and can send the same data to Groq if Gemini fails. The backend stores the extracted text with the generated interview plan. When you download a tailored resume, Puppeteer renders the generated HTML to PDF. MongoDB stores the resulting PDF bytes with the account ID, plan ID, filename, and download timestamp. Deleting a plan leaves its saved PDFs available in Downloads.

```text
InterviewIQ/
├── Backend/
│   ├── index.js
│   └── src/         # Express routes, controllers, models, and AI services
└── Frontend/
    └── src/         # Auth and interview features, workspace components, and routes
```

## API reference

All paths are relative to `/api/v1`. Interview routes require the signed-in account’s session cookie.

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/auth/register`, `/auth/login` | Create an account or sign in |
| `GET` | `/auth/profile`, `/auth/logout` | Read the current profile or sign out |
| `POST` | `/interview/` | Create a plan from multipart fields `resume`, `jobDescription`, and optional `selfDescription` |
| `GET` | `/interview/reports` | List saved plans |
| `GET`, `PATCH`, `DELETE` | `/interview/reports/:interviewId` | Read, rename with a JSON `title` field, or delete a plan |
| `POST` | `/interview/resume/pdf/:interviewReportId` | Generate, save, and return a tailored PDF |
| `GET` | `/interview/resume/downloads` | List account downloads |
| `GET` | `/interview/resume/downloads/:resumeId` | Read download metadata or retrieve PDF bytes with `?format=pdf` |

## Development and troubleshooting

| Command | Directory | Purpose |
| --- | --- | --- |
| `npm run gateway` | `Backend/` | Start the local LiteLLM gateway |
| `npm run dev` | `Backend/` | Start the API with Nodemon |
| `npm start` | `Backend/` | Start the API with Node.js |
| `npm run dev` | `Frontend/` | Start the Vite development server |
| `npm run lint` | `Frontend/` | Run ESLint |
| `npm run build` | `Frontend/` | Build static assets into `Frontend/dist/` |

- **API requests fail locally.** Check that the backend is running on port `3000` and the frontend is open at `http://localhost:5173`.
- **AI requests fail.** Check that LiteLLM is listening on port `4100`, both provider keys can access their configured models, and the uploaded file meets the type and size limits.
- **PDF generation reports that Chrome is missing.** Run `npx puppeteer browsers install` from `Backend/`. [Puppeteer installation guide](https://pptr.dev/guides/installation)

## Contributing

Open an issue or pull request with a clear description and steps to verify the change. For changes to the UI, include a screenshot when it helps explain the result.

Maintained by Piyush Kumar. [GitHub profile](https://github.com/justpiyushi)
