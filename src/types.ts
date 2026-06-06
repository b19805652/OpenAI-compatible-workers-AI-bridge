/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ModelDetails {
  id: string;
  name: string;
  fullName: string;
  developer: string;
  executionTime: number; // in seconds
  qualityScore: number; // 1-10
  costPerGen: number; // Cloudflare neurons / estimation
  strengths: string[];
  weaknesses: string[];
  coldStartMs: number;
  recommendedSteps: number;
}

export interface EstimatorState {
  dailyGenerations: number;
  cacheHitPercent: number;
  concurrencyPeak: number;
  avgComputeTimeMs: number;
  isCustomModel: boolean;
  selectedModel: string;
}

export interface PlaygroundState {
  endpointUrl: string;
  apiKey: string;
  prompt: string;
  negativePrompt: string;
  size: "256x256" | "512x512" | "768x768" | "1024x1024";
  responseFormat: "b64_json" | "url";
  numImages: number;
  aspectRatio: "1:1" | "4:3" | "16:9" | "2:3";
  isGenerating: boolean;
  generatedImages: string[];
  errorMessage: string | null;
  logs: string[];
}
