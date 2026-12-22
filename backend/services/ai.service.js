
import { GoogleGenAI } from "@google/genai";
import { ApiError } from "../utils/ApiError.js";

let client = null;
const DEFAULT_MODEL = "gemini-3.5-flash-lite";

// Gemini client ko initialize karta hai aur API key check karta hai
const getAIClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
        throw new ApiError(
            503,
            "Google GenAI API key is not set in environment variables."
        );
    }

    if (!client) {
        client = new GoogleGenAI({ apiKey });
    }

    return client;
};

export const getAIModel = () =>
    process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;

export const isAIConfigured = () =>
    Boolean(process.env.GEMINI_API_KEY);


// Gemini se JSON response generate karta hai
export const generateJSON = async (prompt, schema) => {
    const ai = getAIClient();
    let response;

    try {
        response = await ai.interactions.create({
            model: getAIModel(),
            input: prompt,
            response_format: {
                type: "text",
                mime_type: "application/json",
                schema,
            },
            store: false,
        });
    } catch (error) {
        const status = error?.status ?? error?.response?.status;
        const code = error?.error?.status ?? error?.error?.code;
        console.error("Gemini Interactions API request failed", { status, code });

        if (status === 404 || code === "NOT_FOUND") {
            throw new ApiError(
                502,
                "The configured Gemini model is unavailable. Check GEMINI_MODEL and model access."
            );
        }
        if (status === 400) {
            throw new ApiError(
                502,
                "Gemini rejected the request. Check the model settings and structured-output schema."
            );
        }
        if (status === 401 || status === 403) {
            throw new ApiError(
                502,
                "Gemini authentication failed. Check the backend API key and project access."
            );
        }
        if (status === 429) {
            throw new ApiError(503, "Gemini rate limit reached. Please try again later.");
        }
        throw new ApiError(502, "Gemini request failed. Please try again in a moment.");
    }

    const outputText = response?.output_text;
    if (typeof outputText !== "string" || !outputText.trim()) {
        throw new ApiError(502, "Gemini returned an empty or non-text response.");
    }

    const jsonText = outputText
        .trim()
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, "");

    let result;
    try {
        result = JSON.parse(jsonText);
    } catch {
        throw new ApiError(502, "Gemini returned invalid JSON. Please retry the request.");
    }

    if (!result || typeof result !== "object" || Array.isArray(result)) {
        throw new ApiError(502, "Gemini returned JSON in an unexpected format.");
    }

    return result;
};


// Lead ka AI summary generate karta hai
export const generateLeadSummary = async (lead) => {
    const prompt = `
You are an expert in B2B sales analyst for a CRM called WorkBase.
Analyze the following sales lead and produce a concise assessment.

Lead details:
- Name: ${lead.name || "N/A"}
- Company: ${lead.company || "N/A"}
- Email: ${lead.email || "N/A"}
- Current pipeline stage: ${lead.status || "New"}
- Potential deal value: ${lead.value || 0}
- Source: ${lead.source || "Unknown"}
- Notes: ${lead.notes || "None"}

Return JSON only.
`;

    const schema = {
        type: "object",
        properties: {
            summary: {
                type: "string",
                description: "2-3 sentence executive summary of the lead",
            },
            riskScore: {
                type: "integer",
                description: "Risk of losing this deal, 0 (safe) to 100 (high risk)",
            },
            suggestedPriority: {
                type: "string",
                enum: ["Low", "Medium", "High"],
            },
            nextBestAction: {
                type: "string",
                description: "One concrete recommended step",
            },
        },
        required: [
            "summary",
            "riskScore",
            "suggestedPriority",
            "nextBestAction",
        ],
    };

    return generateJSON(prompt, schema);
};


// Sales email generate karta hai
export const generateEmail = async ({ lead, purpose, tone, sender }) => {
    const prompt = `
You are a senior sales rep writing on behalf of ${sender?.name || "our team"}${sender?.company ? ` at ${sender.company}` : ""}.

Write a professional sales email.

Purpose: ${purpose || "follow-up"}
Desired tone: ${tone || "friendly and professional"}

Recipient:
- Name: ${lead?.name || "there"}
- Company: ${lead?.company || "N/A"}
- Pipeline stage: ${lead?.status || "New"}
- Context / notes: ${lead?.notes || "None"}

Return JSON only with a compelling subject line and a complete email body.
Use line breaks (\\n) in the body. Keep it under 180 words.
Sign off as ${sender?.name || "the WorkBase team"}.
`;

    const schema = {
        type: "object",
        properties: {
            subject: { type: "string" },
            body: { type: "string" },
        },
        required: ["subject", "body"],
    };

    return generateJSON(prompt, schema);
};


const asInsightList = (value) =>
    Array.isArray(value)
        ? value
              .filter((item) => typeof item === "string")
              .map((item) => item.trim())
              .filter(Boolean)
        : [];

// Sales pipeline ke insights generate karta hai
export const generateSalesInsights = async (pipelineStats) => {
    const prompt = `
You are a revenue operations advisor for the WorkBase CRM.
Given this snapshot of the signed-in user's sales pipeline, identify what is working,
what is at risk, and concrete actions to improve conversion.

Use only the numbers in the snapshot. Do not invent leads, companies, or metrics.
Definitions:
- stages use the CRM names New, Qualified, Proposal, Won, and Lost
- winRate is the percentage of closed deals that were Won: wonCount / (wonCount + lostCount)
- values are deal amounts, not currency-formatted strings
- staleOpenLeads counts open deals (not Won or Lost) with no update in 14 days
- healthScore is an integer from 0 to 100 for overall pipeline health

Pipeline snapshot (JSON):
${JSON.stringify(pipelineStats, null, 2)}

Return JSON only.
insights: 3 to 5 observations that cite figures from the snapshot.
recommendations: 3 to 5 specific next actions a salesperson can take.
`;

    const schema = {
        type: "object",
        properties: {
            headline: {
                type: "string",
                description: "One-sentence summary of pipeline health",
            },
            insights: {
                type: "array",
                items: { type: "string" },
            },
            recommendations: {
                type: "array",
                items: { type: "string" },
            },
            healthScore: {
                type: "integer",
                description: "Overall pipeline health, 0-100",
            },
        },
        required: ["headline", "insights", "recommendations", "healthScore"],
    };

    const result = await generateJSON(prompt, schema);
    const headline =
        typeof result.headline === "string" ? result.headline.trim() : "";
    const insights = asInsightList(result.insights);
    const recommendations = asInsightList(result.recommendations);
    const healthScore = Number(result.healthScore);

    if (
        !headline ||
        insights.length === 0 ||
        recommendations.length === 0 ||
        !Number.isFinite(healthScore)
    ) {
        throw new ApiError(
            502,
            "Gemini returned an incomplete sales insights response. Please try again."
        );
    }

    return {
        headline,
        insights,
        recommendations,
        healthScore: Math.max(0, Math.min(100, Math.round(healthScore))),
    };
};
