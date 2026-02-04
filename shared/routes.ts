
import { z } from 'zod';
import { insertAnalysisRequestSchema, analysisRequests } from './schema';

export const api = {
  analysis: {
    create: {
      method: 'POST' as const,
      path: '/api/analyze',
      input: z.object({ input: z.string() }),
      responses: {
        201: z.custom<typeof analysisRequests.$inferSelect>(),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  return path;
}
