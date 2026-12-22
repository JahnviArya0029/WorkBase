
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { Lead, LEAD_STATUSES } from "../models/lead.js";

import {
    isAIConfigured,
    getAIModel,
    generateLeadSummary,
    generateEmail,
    generateSalesInsights,
} from "../services/ai.service.js";


// Check AI configuration status
export const aiStatus = asyncHandler(async (req, res) => {
    res.json({
        success: true,
        configured: isAIConfigured(),
        model: getAIModel(),
    });
});


// Generate AI summary for a lead
export const leadSummary = asyncHandler(async (req, res) => {
    const { leadId } = req.body;

    if (!leadId) {
        throw new ApiError(400, "Lead ID is required.");
    }

    const lead = await Lead.findOne({
        _id: leadId,
        owner: req.user._id,
    });

    if (!lead) {
        throw new ApiError(404, "Lead not found.");
    }

    const result = await generateLeadSummary(lead);

    res.json({
        success: true,
        data: result,
    });
});


// Generate AI email draft
export const generateEmailDraft = asyncHandler(async (req, res) => {
    const { leadId, purpose, tone } = req.body;

    if (!leadId) {
        throw new ApiError(400, "Lead ID is required.");
    }

    const lead = await Lead.findOne({
        _id: leadId,
        owner: req.user._id,
    });

    if (!lead) {
        throw new ApiError(404, "Lead not found.");
    }

    const result = await generateEmail({
        lead,
        purpose,
        tone,
        sender: {
            name: req.user.name,
            company: req.user.company,
        },
    });

    res.json({
        success: true,
        data: result,
    });
});


const STALE_OPEN_LEAD_MS = 14 * 24 * 60 * 60 * 1000;

const stageName = (status) => {
    const raw = String(status || "").trim();
    const match = LEAD_STATUSES.find(
        (stage) => stage.toLowerCase() === raw.toLowerCase()
    );
    return match || raw || "Unknown";
};

// Aggregate the signed-in owner's leads. Stage names in Mongo are title case
// ("Won", "Lost"); lookups must use that casing or win rate stays at 0.
export const buildPipelineSnapshot = (leads) => {
    const byStage = Object.fromEntries(
        LEAD_STATUSES.map((stage) => [stage, { count: 0, value: 0 }])
    );
    const byPriority = {};
    const bySource = {};
    let totalValue = 0;
    let openPipelineValue = 0;
    let wonCount = 0;
    let lostCount = 0;
    let wonValue = 0;
    let lostValue = 0;
    let staleOpenLeads = 0;
    const staleBefore = Date.now() - STALE_OPEN_LEAD_MS;

    for (const lead of leads) {
        const stage = stageName(lead.status);
        const value = Number(lead.value) || 0;

        if (!byStage[stage]) byStage[stage] = { count: 0, value: 0 };
        byStage[stage].count += 1;
        byStage[stage].value += value;
        totalValue += value;

        const priority = lead.priority || "Unknown";
        byPriority[priority] = (byPriority[priority] || 0) + 1;
        const source = lead.source || "Unknown";
        bySource[source] = (bySource[source] || 0) + 1;

        const stageKey = stage.toLowerCase();
        if (stageKey === "won") {
            wonCount += 1;
            wonValue += value;
        } else if (stageKey === "lost") {
            lostCount += 1;
            lostValue += value;
        } else {
            openPipelineValue += value;
            const updatedAt = lead.updatedAt
                ? new Date(lead.updatedAt).getTime()
                : 0;
            if (updatedAt && updatedAt < staleBefore) staleOpenLeads += 1;
        }
    }

    const closed = wonCount + lostCount;

    return {
        totalLeads: leads.length,
        totalPipelineValue: totalValue,
        openPipelineValue,
        wonCount,
        lostCount,
        wonValue,
        lostValue,
        winRate: closed ? Math.round((wonCount / closed) * 100) : 0,
        staleOpenLeads,
        stages: byStage,
        priorityCounts: byPriority,
        sourceCounts: bySource,
    };
};

// Generate sales pipeline insights from the owner's CRM records.
export const salesInsights = asyncHandler(async (req, res) => {
    const leads = await Lead.find({ owner: req.user._id }).select(
        "status value priority source updatedAt"
    );
    const stats = buildPipelineSnapshot(leads);
    const result = await generateSalesInsights(stats);

    res.json({
        success: true,
        data: result,
    });
});
