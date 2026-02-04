
import { z } from 'zod';
import { insertItemSchema, insertBatchSchema, insertTransactionSchema, items, batches, transactions } from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

// ============================================
// API CONTRACT
// ============================================
export const api = {
  items: {
    list: {
      method: 'GET' as const,
      path: '/api/items',
      responses: {
        200: z.array(z.custom<typeof items.$inferSelect & { totalStock: number }>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/items/:id',
      responses: {
        200: z.custom<typeof items.$inferSelect & { totalStock: number }>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/items',
      input: insertItemSchema,
      responses: {
        201: z.custom<typeof items.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/items/:id',
      input: insertItemSchema.partial(),
      responses: {
        200: z.custom<typeof items.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/items/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  batches: {
    list: {
      method: 'GET' as const,
      path: '/api/items/:itemId/batches',
      responses: {
        200: z.array(z.custom<typeof batches.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/batches',
      input: insertBatchSchema,
      responses: {
        201: z.custom<typeof batches.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: { // Usually for manual adjustments or corrections
       method: 'PUT' as const,
       path: '/api/batches/:id',
       input: insertBatchSchema.partial(),
       responses: {
         200: z.custom<typeof batches.$inferSelect>(),
         404: errorSchemas.notFound,
       },
    }
  },
  transactions: {
    list: {
      method: 'GET' as const,
      path: '/api/transactions',
      input: z.object({
         itemId: z.string().optional(),
         type: z.enum(['IN', 'OUT', 'ADJUSTMENT']).optional()
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof transactions.$inferSelect & { itemName: string, batchLot?: string }>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/transactions',
      input: insertTransactionSchema,
      responses: {
        201: z.custom<typeof transactions.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  analysis: {
    get: {
      method: 'GET' as const,
      path: '/api/analysis/:itemId',
      responses: {
        200: z.object({
          item: z.custom<typeof items.$inferSelect>(),
          currentStock: z.number(),
          averageConsumption: z.number(),
          expiringSoon: z.number(),
          recommendedPurchase: z.number(),
          aiAnalysis: z.string(),
          riskAssessment: z.string(),
        }),
        404: errorSchemas.notFound,
      },
    },
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
