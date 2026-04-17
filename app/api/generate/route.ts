import Anthropic from "@anthropic-ai/sdk";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const SYSTEM_PROMPT = `You are a world-class PR copywriter specializing in press releases optimized for SEO and GEO (generative engine optimization). Your releases get brands cited in ChatGPT, Perplexity, Google AI Overviews, and Apple News. Write with authority and precision. Every release must include: FOR IMMEDIATE RELEASE header, city/date dateline, powerful headline, subheadline, 4-6 body paragraphs with natural keyword integration, embedded quote from spokesperson, boilerplate About section, and media contact block. Optimize for E-E-A-T signals.`;

type Hyperlink = { anchor: string; url: string };

type Body = {
  mode?: "generate" | "refine";
  industry: string;
  releaseType: string;
  headline: string;
  talkingPoints: string;
  quoteName: string;
  quoteTitle: string;
  audience: string;
  ctaUrl: string;
  hyperlinks?: Hyperlink[];
  tone: string;
  wordCountTarget: number;
  previousContent?: string;
  refineInstruction?: string;
};

function buildUserPrompt(body: Body): string {
  if (body.mode === "refine" && body.previousContent && body.refineInstruction) {
    return `Here is the current press release:\n\n---\n${body.previousContent}\n---\n\nRevise it according to these instructions:\n${body.refineInstruction}\n\nPreserve the overall structure (FOR IMMEDIATE RELEASE, dateline, quote, boilerplate, media contact) unless the instructions say otherwise. Target approximately ${body.wordCountTarget} words.`;
  }

  const links =
    body.hyperlinks
      ?.filter((l) => l.anchor?.trim() && l.url?.trim())
      .map((l) => `- "${l.anchor.trim()}" → ${l.url.trim()}`)
      .join("\n") || "None specified";

  return `Write a complete press release with the following brief:

Industry: ${body.industry}
Release type: ${body.releaseType}
Headline / main announcement: ${body.headline}

Key talking points:
${body.talkingPoints}

Spokesperson quote — Name: ${body.quoteName}, Title: ${body.quoteTitle}

Target audience: ${body.audience}
Website / CTA URL to weave in naturally: ${body.ctaUrl}

Hyperlinks to embed naturally in the body (anchor text → URL):
${links}

Tone: ${body.tone}
Target length: approximately ${body.wordCountTarget} words.

Output only the press release text, no preamble.`;
}

export async function POST(req: Request) {
  const { userId } = auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    return NextResponse.json(
      { error: "Server misconfiguration: ANTHROPIC_API_KEY is not set." },
      { status: 500 },
    );
  }

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.headline?.trim() && body.mode !== "refine") {
    return NextResponse.json({ error: "Headline is required" }, { status: 400 });
  }

  if (body.mode === "refine" && (!body.previousContent?.trim() || !body.refineInstruction?.trim())) {
    return NextResponse.json(
      { error: "Refine mode requires previousContent and refineInstruction" },
      { status: 400 },
    );
  }

  const anthropic = new Anthropic({ apiKey: key });

  try {
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 8192,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: buildUserPrompt(body),
        },
      ],
    });

    const textBlock = message.content.find((b) => b.type === "text");
    const text = textBlock && textBlock.type === "text" ? textBlock.text : "";

    if (!text) {
      return NextResponse.json({ error: "Empty response from model" }, { status: 502 });
    }

    return NextResponse.json({ content: text });
  } catch (e: unknown) {
    const err = e as { message?: string; status?: number };
    console.error("[api/generate]", e);
    return NextResponse.json(
      {
        error:
          err.message ??
          "Generation failed. Check your API key, model access, and try again.",
      },
      { status: err.status && err.status >= 400 && err.status < 600 ? err.status : 502 },
    );
  }
}
