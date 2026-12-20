
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { Lead } from "../models/lead.js";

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


// Generate sales pipeline insights
export const salesInsights = asyncHandler(async (req, res) => {
    let stats = req.body.stats;

    if (!stats) {
        const leads = await Lead.find({
            owner: req.user._id,
        });

        const byStage = {};
        let totalValue = 0;

        for (const lead of leads) {
            byStage[lead.status] = byStage[lead.status] || {
                count: 0,
                value: 0,
            };

            byStage[lead.status].count += 1;
            byStage[lead.status].value += lead.value || 0;
            totalValue += lead.value || 0;
        }

        const won = byStage.won?.count || 0;
        const lost = byStage.lost?.count || 0;
        const closed = won + lost;

        stats = {
            totalLeads: leads.length,
            totalPipelineValue: totalValue,
            winRate: closed ? Math.round((won / closed) * 100) : 0,
            stages: byStage,
        };
    }

    const result = await generateSalesInsights(stats);

    res.json({
        success: true,
        data: result,
    });
});
