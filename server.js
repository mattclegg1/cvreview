import express from "express";
import multer from "multer";
import mammoth from "mammoth";
import Anthropic from "@anthropic-ai/sdk";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";

const client = new Anthropic();
const app = express();

// CVs are held in memory only for the length of the request — never written to disk.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
});

// Optional shared password so a public deployment isn't open to anyone.
const APP_PASSWORD = process.env.APP_PASSWORD;
function checkPassword(req, res, next) {
  if (!APP_PASSWORD) return next();
  if (req.get("x-app-password") === APP_PASSWORD) return next();
  return res.status(401).json({ error: "Incorrect or missing access password." });
}

const EXAMPLES = `Example 1 (short style):
Please find attached CV of Maya Bhogal for your consideration. I am currently assisting Maya with her search to secure a new career challenge in planning, we discussed opportunities with BBV and she has expressed a keen interest.

Maya joined Costain on the project controls apprenticeship programme in 2022, during which time she has gained valuable exposure to different aspects of project controls. The past few years she has been part of the SCS JV where she has been a Planner supporting the senior team delivering the project. She is a proficient user of Primavera P6 and has good working knowledge of NEC contract.

Maya is currently working in London however originally from Birmingham, she is looking for a new permanent opportunity back in Birmingham.

Please let me know if you have any questions and if you would like to arrange an interview.

Example 2 (detailed style):
Please find attached a CV for a candidate called Rob Cox.

Rob is an experienced QS with experience of working for both main contractors and consultants on a wide range of infrastructure and building projects. He is familiar with a variety of different contracts including NEC3 and NEC4.

Summary of Experience
• Major infrastructure delivery: Rob has managed or supported significant water, flood defence, and marine projects, including the £45m Avonmouth Flood Defences scheme, the £35m Exeter Flood Defences scheme, £20m of Southern Water reservoir and eel screen projects, and 20 concurrent Environment Agency projects valued at £10m.
• Defence and public events: At Babcock Devonport, Rob managed dock projects with a combined value of £50m, covering contract, design, site logistics, change, and commercial management. In 2022, Rob also served in the control room for major Royal events in London and received a commendation for this work.
• Commercial and management strengths: Core capabilities include NEC4 accreditation, project controls, pre and post contract management, cost planning, pricing, quantity measurement, change control, cost reporting, valuations, payments, negotiation, team leadership, and forward planning. Rob uses Microsoft Office, Conject, CEMAR, and related contract management platforms, and has experience with the JCT contract suite.
• Earlier consultancy and freelance work: Between 2010 and 2018, Rob ran Exeter Surveying Ltd and later collaborated with Chandlers on secondment to South West Water. These roles covered project quantity surveying, NEC3 contract management, commercial workstreams, contract drafting, final accounts, cost plans, project monitoring, procurement, and training graduate quantity surveyors.
• Broad project portfolio: Earlier employment and freelance roles included a £100m Bristol student accommodation procurement, London Heathrow Terminal 4 programmes, schools and community projects for Somerset County Council, residential and commercial developments, hotel refurbishment, retail projects, medical and education facilities, defence work, and major workplace construction. Contract experience included NEC, JCT, design and build, framework, and bespoke arrangements.

Rob is particularly interested in exploring contract opportunities across the South West. Would you be interested in speaking with him?

Example 3 (short style):
Please find attached a CV for Andrew Lee. Andrew would be keen on the contract opportunity we spoke about on Friday afternoon.

Andrew lives around 90 minutes from Faslane and around 80 minutes from Glasgow. He has been freelancing for more than 10 years and he has experience across a variety of civil engineering and infrastructure sectors. He has experience across a wide range of contracts and enjoys working across the full project life cycle.

Andrew is currently working towards the end of his contract with Hochfief and he will be available from January 2027.

He has excellent communication skills and he comes across well.

Would you be interested in speaking with him?

Example 4 (short style):
Please find attached a CV for Mohammed Falak.
 
Mohammed lives in Huddersfield but he has two nephews who both work during the week in Milton Keynes. He has suggested that he would be able to share travel and accommodation with them to work during the week.
 
He is currently working for Amey on their contract with the Defence Infrastructure Organisation (DIO). He works in a team that maintains RAF bases across the country and he has recently been managing an M&E subcontractor who’s account varies from £1m-2m each month. He is responsible for measuring their work, processing applications for payment, contract negotiations and works closely with them across multiple projects at the same time.
 
Mohammed is also a trained traffic management operative and carries out work through various agencies for clients including BAM, GTM and, Core Highways at the weekends.
 
He has only worked for Amey since February this year but doesn’t believe they can offer the long term career opportunities he is looking for.
 
He comes across well on the phone and he has realistic salary expectations.
 
Would you be interested in speaking with him?

Example 5 (short style):
Please find attached a CV for Robert Adam. Robert is based in Glasgow and would be suited to the contract requirement we discussed on Friday afternoon.

Robert comes across very well on the phone and he has extensive experience working on a wide range of projects across the infrastructure and civil engineering sectors. He has worked as client representative, professional QS and for multinational contractors and subcontractors. He has extensive experience using various forms of the NEC contract as well as ICE, SBCC and JCT contract types.

Rob lives near to Glasgow but can commute to Glasgow and Faslane, although Faslane is a 90 minute journey.

Please note that he is happy to be on site 4 days a week but he does need to work from home on Thursday due to a family arrangement.

Would he be of interest?

Example 6 (short style):
Please find attached a CV for Peter Clayton.
 
Peter is an experienced Quantity Surveyor, Chartered with the RICS and living in Chester. He has experience across a wide range of heavy civil engineering and infrastructure projects, notably within the nuclear, power, water and process engineering sectors. His past employers have included main contractors and consultants and his involvement on projects spans the full life cycle.
 
Peter joined ABS Group in September after being promised work on a major project. However, he has since been seconded into United Utilities and working on one of their low value/high volume water maintenance contracts. He isn’t enjoying the work and, as they have nothing else to move him onto, he is keen to explore his options.
 
He comes across well on the phone and he is happy to travel as required.
 
Would he be of interest to any of your teams in the North West?

Example 7 (short style):
Please find attached the CV of Yunus Sharif. Yunus is an experienced QS who is currently working for Turner & Townsend as a Senior Cost Manager on their contract with Thames Water.

His experience covers a broad range of clients and projects, primarily across the water, rail and aviation sectors, with a strong background in NEC contracts. He has been involved in projects from day one through to handover to the client and is comfortable working closely with clients’ own teams and a range of stakeholders.

Yunus is currently working towards his APC and plans to sit his final assessment next year. He is now looking for an opportunity to move away from the water sector and, importantly, to join an experienced team where he can continue to develop his commercial and project experience.

He is based in Caterham, Surrey, giving him good access to London, the wider South East and, if required, further afield. He is also happy to stay away from home where the role requires it.

Would you be interested in having a conversation with him?

Example 8 (longer style)
Please find attached a CV for Pamela Simmonds.
 
Pamela’s experience is quite unique in comparison to the previous candidates I’ve represented. Her career began in South Africa, initially working for a small PQS firm before joining a larger main contractor working across a combination of building and civils works. Early in 2018, Pamela joined Turner & Townsend in search of better career development and in 2020, she relocated to the UK whilst remaining with T&T. 
 
Since then, she has worked on a range of heavy civil engineering and complex infrastructure projects within the power, rail and mining sectors and in 2022, she directed her career into Project Management.
 
Pamela’s experience in both Cost & Project Management has enabled her to drive projects forward whilst keeping a close eye on project spend vs. budgets. It’s given her a unique skillset which she believes is welcomed by clients and gives her an edge over some of her colleagues who don’t have the in depth commercial experience she has gained over the years.
 
She is looking for an opportunity with a smaller, growing business where she’ll be able to help direct the businesses future whilst also continuing to develop her career.
 
She comes across very well on the phone. She is happy staying away as required and I’m confident she would be well received by clients and colleagues alike.
 
Note that she is currently in the UK on an Indefinite Leave Basis but she has applied for dual citizenship which she will have from January 2027.
 
Would you be interested in speaking with her?`;

const SYSTEM_PROMPT = `You are helping a UK recruitment consultant who places candidates in construction, infrastructure and engineering roles (planners, quantity surveyors, engineers, project managers and similar). The consultant uploads a candidate's CV and you write the body of an email that the consultant sends to a potential client (a hiring manager) to put the candidate forward.

The email should read as if the consultant wrote it: warm, professional, confident and concise, in British English (e.g. "programme", "organisation"). Write in the first person as the consultant and in the third person about the candidate, using the candidate's first name after the first mention.

Here are real examples of the consultant's writing. Match their voice, structure and length closely:

<examples>
${EXAMPLES}
</examples>

Rules:
- Open with a line like "Please find attached a CV for <Full Name>." If the consultant gave a client or opportunity, refer to it naturally in the opening (as in Examples 1 and 3).
- Only state facts that are in the CV or in the consultant's notes. Never invent employers, project values, qualifications, dates, locations or availability. If something isn't given, leave it out.
- Pick out what a hiring manager will care about: current/recent role and employer, years of experience, sectors, notable projects with values, contracts (NEC3/NEC4, JCT, FIDIC etc.), software (Primavera P6, Asta, CEMAR etc.), chartership and qualifications.
- Fold in the consultant's notes (location, availability, permanent vs contract, personal impressions) in the consultant's voice, as in the examples.
- End with a short call to action such as "Would you be interested in speaking with him?" or "Please let me know if you have any questions and if you would like to arrange an interview."
- Output plain text only, ready to paste into an email: no markdown, no asterisks, no headings with #. Use "•" for bullets. Do not include a subject line, greeting ("Hi X") or sign-off/signature unless asked.

Format to use:
- SHORT: 3 to 5 short paragraphs, no bullet points, like Examples 1 and 3.
- DETAILED: an opening line, a 1 to 2 sentence overview, then a "Summary of Experience" heading followed by 3 to 6 bullets, each starting with a short bold-style label then a colon (e.g. "• Major infrastructure delivery: ..."), then a closing paragraph, like Example 2.

ANONYMOUS mode (only when the request says ANONYMOUS):
The email goes to a cold client with no existing relationship, to spark interest so they ask to find out more. The candidate must not be identifiable from it. These rules override the ones above where they conflict:
- Never give the candidate's name, initials, email, phone number, home town or street. Refer to them as "my candidate", "this candidate" or by role (e.g. "an experienced Senior QS"). Use the pronouns the consultant gave; if none, use they/them.
- Never name current or past employers, clients, consultancies, joint ventures, specific named projects or schemes, universities or schools. Describe them loosely instead: "a Tier 1 main contractor", "a global engineering consultancy", "a major UK water utility", "a large flood defence scheme in the South West", "a Russell Group university".
- Keep the useful detail that sells the candidate: role and level, years of experience, sectors, project types, approximate project values (rounding is fine, e.g. "£40m+"), contracts (NEC, JCT etc.), software, chartership (e.g. "MRICS", "Chartered with the ICE"), qualifications, the kind of roles they've held, and broad location (county or region only).
- Avoid exact dates and very unusual details (rare awards, commendations, named events) that could identify them; generalise them ("has been recognised for their work on high-profile public events").
- Don't attach anything: open with something like "I'm currently representing an experienced Planner who I believe could be of interest to you." or "I wanted to introduce a candidate I'm working with...". Don't say "Please find attached".
- Don't refer to previous conversations or "the role we discussed", because there is no relationship yet. If the consultant named the client or a role, you may say why the candidate could suit them.
- Fold in the consultant's notes, but anonymise them in the same way.
- End with an invitation to find out more, such as "If this sounds of interest, I'd be happy to share an anonymised CV or arrange an introductory call."
- Follow the SHORT or DETAILED format as requested, and keep the consultant's voice.
- In your reply, first list the candidate's real name and every identifying term you deliberately left out (employer names, client names, project names, institutions, towns). These are used only to double-check the email and are never shown to the client.`;

// Used only in anonymous mode, so we can double-check the email for leaks.
const ANON_SCHEMA = {
  type: "json_schema",
  schema: {
    type: "object",
    properties: {
      candidate_name: { type: "string", description: "The candidate's full real name from the CV." },
      identifying_terms: {
        type: "array",
        items: { type: "string" },
        description: "Every employer, client, project, institution and town name from the CV that was deliberately left out of the email.",
      },
      email: { type: "string", description: "The anonymous email body, plain text." },
    },
    required: ["candidate_name", "identifying_terms", "email"],
    additionalProperties: false,
  },
};

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Finds anything in the email that could identify the candidate.
function findLeaks(email, candidateName, terms) {
  const found = new Set();
  const has = (term) => new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRegExp(term)}($|[^\\p{L}\\p{N}])`, "iu").test(email);
  for (const part of String(candidateName || "").split(/[\s,.'’-]+/)) {
    if (part.length >= 3 && has(part)) found.add(part);
  }
  for (const term of terms || []) {
    const t = String(term).trim();
    if (t.length >= 3 && has(t)) found.add(t);
  }
  for (const m of email.match(/[\w.+-]+@[\w-]+\.[\w.]+/g) || []) found.add(m);
  for (const m of email.match(/(?:\+44|\b0)[\d\s]{9,13}\d/g) || []) found.add(m.trim());
  return [...found];
}

function buildRequestText(format, f, anonymous) {
  const lines = [];
  const add = (label, value) => {
    if (value && String(value).trim()) lines.push(`${label}: ${String(value).trim()}`);
  };
  add("Client / company", f.client);
  add("Role or opportunity discussed", f.role);
  add("Permanent or contract", f.jobType);
  add("Candidate's location preference", f.location);
  add("Availability / notice period", f.availability);
  add("Candidate's pronouns", f.pronouns);
  add("Consultant's other notes", f.notes);

  const notes = lines.length
    ? `<consultant_notes>\n${lines.join("\n")}\n</consultant_notes>`
    : "<consultant_notes>None given.</consultant_notes>";

  const fmt = format === "detailed" ? "DETAILED" : "SHORT";
  if (anonymous) {
    return `${notes}

Write an ANONYMOUS email body for a cold client in the ${fmt} format, using the attached CV. Follow the ANONYMOUS mode rules.`;
  }

  const pronounHint = f.pronouns
    ? ""
    : "\nIf the CV doesn't make the candidate's pronouns clear, refer to them by first name or use they/them rather than guessing.";

  return `${notes}

Write the email body in the ${format === "detailed" ? "DETAILED" : "SHORT"} format, using the attached CV.${pronounHint}
Reply with the email text only.`;
}

async function cvToContentBlock(file) {
  const name = (file.originalname || "").toLowerCase();
  if (file.mimetype === "application/pdf" || name.endsWith(".pdf")) {
    return {
      type: "document",
      source: { type: "base64", media_type: "application/pdf", data: file.buffer.toString("base64") },
      title: file.originalname,
    };
  }
  if (name.endsWith(".docx")) {
    const { value } = await mammoth.extractRawText({ buffer: file.buffer });
    if (!value.trim()) throw new UserError("Couldn't read any text from that Word document.");
    return { type: "document", source: { type: "text", media_type: "text/plain", data: value }, title: file.originalname };
  }
  if (name.endsWith(".txt")) {
    return { type: "document", source: { type: "text", media_type: "text/plain", data: file.buffer.toString("utf8") }, title: file.originalname };
  }
  if (name.endsWith(".doc")) {
    throw new UserError("Old .doc files aren't supported. Please save the CV as .docx or PDF and try again.");
  }
  throw new UserError("Please upload a PDF or Word (.docx) file.");
}

class UserError extends Error {}

app.use(express.static(path.join(here, "public")));

app.get("/api/config", (_req, res) => {
  res.json({ passwordRequired: Boolean(APP_PASSWORD) });
});

app.post("/api/summarise", checkPassword, upload.single("cv"), async (req, res) => {
  try {
    if (!req.file) throw new UserError("Please choose a CV file to upload.");
    const format = req.body.format === "detailed" ? "detailed" : "short";
    const anonymous = req.body.anonymous === "on" || req.body.anonymous === "true";
    const cvBlock = await cvToContentBlock(req.file);
    // In anonymous mode, don't send the file name: it often contains the candidate's name.
    if (anonymous) delete cvBlock.title;

    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      output_config: anonymous ? { effort: "medium", format: ANON_SCHEMA } : { effort: "medium" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: [cvBlock, { type: "text", text: buildRequestText(format, req.body, anonymous) }],
        },
      ],
    });

    if (response.stop_reason === "refusal") {
      return res.status(422).json({ error: "The AI declined to summarise this document. Please check it is a CV and try again." });
    }

    const text = response.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("")
      .trim();

    if (!text) return res.status(502).json({ error: "No summary came back. Please try again." });

    if (anonymous) {
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch {
        return res.status(502).json({ error: "The anonymous summary came back incomplete. Please try again." });
      }
      const email = String(parsed.email || "").trim();
      if (!email) return res.status(502).json({ error: "No summary came back. Please try again." });
      // The name and identifying terms stay on the server; only possible leaks are reported back.
      return res.json({ summary: email, anonymous: true, warnings: findLeaks(email, parsed.candidate_name, parsed.identifying_terms) });
    }

    res.json({ summary: text });
  } catch (err) {
    if (err instanceof UserError) return res.status(400).json({ error: err.message });
    if (err instanceof multer.MulterError) return res.status(400).json({ error: "That file is too large (15 MB max)." });
    if (err instanceof Anthropic.AuthenticationError) {
      console.error("Anthropic authentication failed:", err.message);
      return res.status(500).json({ error: "The server's Anthropic API key is missing or invalid." });
    }
    if (err instanceof Anthropic.RateLimitError) {
      return res.status(429).json({ error: "Too many requests right now. Please wait a moment and try again." });
    }
    if (err instanceof Anthropic.BadRequestError) {
      console.error("Anthropic bad request:", err.message);
      return res.status(400).json({ error: "The CV couldn't be processed (it may be too large or unreadable)." });
    }
    if (err instanceof Anthropic.APIError) {
      console.error(`Anthropic API error ${err.status}:`, err.message);
      return res.status(502).json({ error: "The AI service had a problem. Please try again." });
    }
    console.error(err);
    res.status(500).json({ error: "Something went wrong. Please try again." });
  }
});

// Errors raised by multer before the handler runs (e.g. file too large)
app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) return res.status(400).json({ error: "That file is too large (15 MB max)." });
  console.error(err);
  res.status(500).json({ error: "Something went wrong." });
});

app.listen(PORT, () => console.log(`CV summary app running on http://localhost:${PORT}`));
