import { z } from 'zod';
export const comparisonOutputs = { create_agent_handoff_receipt: z.record(z.string(), z.json()) };
