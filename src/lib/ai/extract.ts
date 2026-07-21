export interface ContractSuggestions {
  title?: string;
  counterparty?: string;
  category?: string;
  tags?: string;
  startDate?: string; // ISO date string
  endDate?: string;
  renewalDate?: string;
  noticeDays?: number;
  autoRenew?: boolean;
  value?: number;
  currency?: string;
  usedAi: boolean;
}

const DATE_PATTERNS: RegExp[] = [
  // e.g. January 5, 2026 / Jan 5 2026
  /\b(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\.?\s+(\d{1,2}),?\s+(\d{4})\b/gi,
  // e.g. 5 January 2026
  /\b(\d{1,2})\s+(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\.?,?\s+(\d{4})\b/gi,
  // e.g. 01/05/2026 or 2026-01-05
  /\b(\d{4})-(\d{1,2})-(\d{1,2})\b/g,
  /\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g,
];

function parseDateFromMatch(match: RegExpMatchArray): Date | null {
  const text = match[0];
  const parsed = new Date(text);
  if (!isNaN(parsed.getTime())) return parsed;
  return null;
}

function findAllDates(text: string): { date: Date; index: number; context: string }[] {
  const found: { date: Date; index: number; context: string }[] = [];
  for (const pattern of DATE_PATTERNS) {
    const regex = new RegExp(pattern.source, pattern.flags);
    let m: RegExpExecArray | null;
    while ((m = regex.exec(text)) !== null) {
      const date = parseDateFromMatch(m);
      if (date) {
        const start = Math.max(0, m.index - 80);
        const context = text.slice(start, m.index).toLowerCase();
        found.push({ date, index: m.index, context });
      }
    }
  }
  return found.sort((a, b) => a.index - b.index);
}

function pickDateNear(
  dates: { date: Date; index: number; context: string }[],
  keywords: string[],
): Date | undefined {
  for (const d of dates) {
    if (keywords.some((kw) => d.context.includes(kw))) return d.date;
  }
  return undefined;
}

function toISODate(d?: Date): string | undefined {
  if (!d) return undefined;
  return d.toISOString().slice(0, 10);
}

/**
 * Free, offline heuristic extraction: scans contract text for common phrases
 * around effective/start dates, expiration/end dates, renewal terms, and
 * notice periods. Good enough to pre-fill a form for the user to review.
 */
function heuristicExtract(text: string, fallbackTitle?: string): ContractSuggestions {
  const dates = findAllDates(text);

  const startDate = pickDateNear(dates, [
    "effective date",
    "effective as of",
    "commencement date",
    "start date",
    "begins on",
    "commencing on",
  ]);
  const endDate = pickDateNear(dates, [
    "expiration date",
    "expiry date",
    "end date",
    "termination date",
    "terminates on",
    "expires on",
  ]);
  const renewalDate = pickDateNear(dates, ["renewal date", "renews on", "renewal term"]);

  const autoRenew = /auto(?:matic(?:ally)?)?\s*-?\s*renew/i.test(text);

  const noticeMatch = text.match(
    /(\d{1,3})\s*(?:calendar\s*|business\s*)?days?(?:'|’)?\s*(?:prior\s*)?(?:written\s*)?notice/i,
  );
  const noticeDays = noticeMatch ? parseInt(noticeMatch[1], 10) : undefined;

  const valueMatch = text.match(/\$\s?([\d,]+(?:\.\d{2})?)/);
  const value = valueMatch ? parseFloat(valueMatch[1].replace(/,/g, "")) : undefined;

  let counterparty: string | undefined;
  const betweenMatch = text.match(
    /between\s+([A-Z][\w.,&'\- ]{2,60}?)\s+and\s+([A-Z][\w.,&'\- ]{2,60}?)[,.\n]/,
  );
  if (betweenMatch) {
    counterparty = betweenMatch[2].trim();
  }

  const dateFound = dates.length > 0;
  const anySignal = Boolean(startDate || endDate || renewalDate || autoRenew || noticeDays || value || counterparty);

  return {
    title: fallbackTitle,
    counterparty,
    startDate: toISODate(startDate),
    endDate: toISODate(endDate),
    renewalDate: toISODate(renewalDate),
    noticeDays,
    autoRenew,
    value,
    currency: value ? "USD" : undefined,
    usedAi: dateFound && anySignal,
  };
}

/**
 * Uses the Claude API for higher-quality extraction when ANTHROPIC_API_KEY is
 * configured. Falls back to the free heuristic parser otherwise (or if the
 * API call fails for any reason), so the feature always works without a key.
 */
export async function extractContractInfo(
  text: string,
  fallbackTitle?: string,
): Promise<ContractSuggestions> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey || !text.trim()) {
    return heuristicExtract(text, fallbackTitle);
  }

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-5",
        max_tokens: 1024,
        messages: [
          {
            role: "user",
            content: `Extract key contract metadata from the text below and respond with ONLY a JSON object (no markdown, no commentary) with these keys: title, counterparty, category, tags (comma-separated string), startDate (YYYY-MM-DD or null), endDate (YYYY-MM-DD or null), renewalDate (YYYY-MM-DD or null), noticeDays (number of days' notice required before non-renewal, or null), autoRenew (boolean), value (number or null), currency (3-letter code or null). Omit any key you cannot determine confidently.

CONTRACT TEXT:
${text.slice(0, 15000)}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      return heuristicExtract(text, fallbackTitle);
    }

    const data = (await response.json()) as {
      content?: { type: string; text?: string }[];
    };
    const raw = data.content?.find((c) => c.type === "text")?.text ?? "";
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return heuristicExtract(text, fallbackTitle);

    const parsed = JSON.parse(jsonMatch[0]) as Partial<ContractSuggestions>;
    return {
      title: parsed.title ?? fallbackTitle,
      counterparty: parsed.counterparty,
      category: parsed.category,
      tags: parsed.tags,
      startDate: parsed.startDate ?? undefined,
      endDate: parsed.endDate ?? undefined,
      renewalDate: parsed.renewalDate ?? undefined,
      noticeDays: parsed.noticeDays ?? undefined,
      autoRenew: parsed.autoRenew ?? undefined,
      value: parsed.value ?? undefined,
      currency: parsed.currency ?? undefined,
      usedAi: true,
    };
  } catch (err) {
    console.error("Claude extraction failed, falling back to heuristics:", err);
    return heuristicExtract(text, fallbackTitle);
  }
}
