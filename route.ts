// POST /api/ai/generate-copy
// Replaces the prototype's hardcoded template strings with real AI generation.
// Requires ANTHROPIC_API_KEY in your environment.

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  pidgin: "Nigerian Pidgin",
  yoruba: "Yorùbá",
  igbo: "Igbo",
  hausa: "Hausa",
};

const SEASONAL_CONTEXT: Record<string, string> = {
  none: "",
  sallah: "Tie the copy naturally to the Sallah (Eid) shopping season.",
  december: "Tie the copy naturally to the 'Detty December' end-of-year shopping and travel season in Nigeria.",
  valentine: "Tie the copy naturally to Valentine's Day.",
  easter: "Tie the copy naturally to the Easter holiday season.",
  backtoschool: "Tie the copy naturally to the back-to-school shopping period.",
  owambe: "Tie the copy naturally to Owambe/wedding party season.",
  blackfriday: "Tie the copy naturally to Black Friday / year-end sales.",
};

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { productName, platform, language, season, campaignId } = await req.json();

  if (!productName || !platform || !language) {
    return NextResponse.json({ error: "productName, platform, and language are required" }, { status: 400 });
  }

  const seasonInstruction = SEASONAL_CONTEXT[season] || "";
  const languageName = LANGUAGE_NAMES[language] || "English";

  const prompt = `You are an expert Nigerian performance-marketing copywriter for DOZZAA, an ad platform for Nigerian SMEs.

Write 3 distinct ad copy variations for "${productName}" to run on ${platform}, written naturally in ${languageName} (use authentic, native-sounding phrasing — not a literal translation from English).

Variation 1: Standard — clear, benefit-led.
Variation 2: Urgency — scarcity/urgency angle.
Variation 3: ${season && season !== "none" ? "Seasonal — " + seasonInstruction : "Social proof — trust and popularity angle."}

Each variation needs: a headline (under 12 words), a body (2-3 sentences, mention Nigeria-relevant delivery/trust cues like Paystack or nationwide delivery where natural), and a short CTA (2-4 words).

Respond ONLY with valid JSON, no markdown fences, no preamble, in this exact shape:
{"variants":[{"variantLabel":"Standard","headline":"...","body":"...","cta":"..."},{"variantLabel":"Urgency","headline":"...","body":"...","cta":"..."},{"variantLabel":"...","headline":"...","body":"...","cta":"..."}]}`;

  const anthropicRes = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY as string,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!anthropicRes.ok) {
    const errText = await anthropicRes.text();
    return NextResponse.json({ error: "AI generation failed", detail: errText }, { status: 502 });
  }

  const data = await anthropicRes.json();
  const rawText = data.content?.find((b: any) => b.type === "text")?.text || "{}";

  let parsed;
  try {
    const cleaned = rawText.replace(/```json|```/g, "").trim();
    parsed = JSON.parse(cleaned);
  } catch {
    return NextResponse.json({ error: "Could not parse AI response" }, { status: 502 });
  }

  const variants = (parsed.variants || []).map((v: any) => ({
    ...v,
    platform,
    language,
  }));

  // Persist for the "saved copy library" feature
  await Promise.all(
    variants.map((v: any) =>
      prisma.adCopy.create({
        data: {
          userId: session.user.id,
          campaignId: campaignId || null,
          platform: v.platform,
          language: v.language,
          variantLabel: v.variantLabel,
          headline: v.headline,
          body: v.body,
          cta: v.cta,
          isApproved: false,
        },
      })
    )
  ).catch(() => {
    // Non-fatal — still return the generated copy even if persistence fails
  });

  return NextResponse.json({ variants });
}
