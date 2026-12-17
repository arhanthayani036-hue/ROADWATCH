import type { AIAnalyzerService, DataService } from './contracts';
import { DemoDataService } from './demo/demoDataService';
import { MockGeminiAnalyzer } from './demo/mockGeminiAI';

// Phase 1 runs exclusively on the local DemoDataService and MockGeminiAnalyzer.
// Phase 6 will swap these implementations via environment flags when Supabase & Edge Functions are connected.
export const dataService: DataService = new DemoDataService();
export const aiAnalyzer: AIAnalyzerService = new MockGeminiAnalyzer();
