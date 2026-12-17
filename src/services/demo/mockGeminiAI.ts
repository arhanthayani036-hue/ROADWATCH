import type { AIAnalyzerService } from '../contracts';
import type { AITriageSuggestion, IssueCategory, IssueSeverity } from '../../types/civic';

/**
 * Phase 1 Simulated Gemini Vision Triage.
 * Runs 100% locally in the browser with zero external API keys.
 */
export class MockGeminiAnalyzer implements AIAnalyzerService {
  async analyzeCivicPhoto(params: {
    fileName?: string;
    hintCategory?: IssueCategory;
    description?: string;
  }): Promise<AITriageSuggestion> {
    // Brief realistic UX delay
    await new Promise((resolve) => setTimeout(resolve, 650));

    const text = `${params.fileName ?? ''} ${params.description ?? ''}`.toLowerCase();

    let suggestedCategory: IssueCategory = params.hintCategory ?? 'pothole';
    let suggestedSeverity: IssueSeverity = 'high';
    let summary = 'Simulated AI detected road surface hazard requiring municipal inspection.';
    let safetyHazard = true;

    if (text.includes('light') || text.includes('lamp') || text.includes('dark')) {
      suggestedCategory = 'broken_streetlight';
      suggestedSeverity = 'high';
      summary = 'Simulated AI identified low-visibility lighting outage along public walkway.';
    } else if (text.includes('drain') || text.includes('sewer') || text.includes('manhole')) {
      suggestedCategory = 'open_drainage';
      suggestedSeverity = 'critical';
      summary = 'Simulated AI flagged exposed drainage hazard posing immediate pedestrian risk.';
    } else if (text.includes('garbage') || text.includes('trash') || text.includes('waste')) {
      suggestedCategory = 'garbage';
      suggestedSeverity = 'medium';
      summary = 'Simulated AI detected solid waste accumulation blocking public right-of-way.';
      safetyHazard = false;
    } else if (text.includes('crack') || text.includes('road') || text.includes('asphalt')) {
      suggestedCategory = 'damaged_road';
      suggestedSeverity = 'high';
      summary = 'Simulated AI detected structural pavement deterioration along roadway.';
    } else if (params.hintCategory && params.hintCategory !== 'pothole') {
      suggestedCategory = params.hintCategory;
      suggestedSeverity = params.hintCategory === 'garbage' ? 'medium' : 'high';
    }

    return {
      suggestedCategory,
      suggestedSeverity,
      confidence: 0.91,
      summary,
      safetyHazard,
      analyzedAt: new Date().toISOString(),
      modelLabel: 'Gemini Vision (Simulated Demo — No External API)',
    };
  }
}
