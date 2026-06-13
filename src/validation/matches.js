import { z } from 'zod';

const MATCH_STATUS = {
  SCHEDULED: 'scheduled',
  LIVE: 'live',
  FINISHED: 'finished',
};

const listMatchesQuerySchema = z.object({
  limit: z.coerce.number().int().positive().max(100).optional(),
});

const matchIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const isIsoString = (val) => {
  try {
    const d = new Date(val);
    return !Number.isNaN(d.getTime()) && d.toISOString() === val;
  } catch (e) {
    return false;
  }
};

const createMatchSchema = z
  .object({
    sport: z.string().nonempty(),
    homeTeam: z.string().nonempty(),
    awayTeam: z.string().nonempty(),
    startTime: z.string().refine(isIsoString, { message: 'startTime must be a valid ISO date string' }),
    endTime: z.string().refine(isIsoString, { message: 'endTime must be a valid ISO date string' }),
    homeScore: z.coerce.number().int().min(0).optional(),
    awayScore: z.coerce.number().int().min(0).optional(),
  })
  .superRefine((data, ctx) => {
    const start = new Date(data.startTime);
    const end = new Date(data.endTime);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return;
    if (end.getTime() <= start.getTime()) {
      ctx.addIssue({
        path: ['endTime'],
        code: z.ZodIssueCode.custom,
        message: 'endTime must be after startTime',
      });
    }
  });

const updateScoreSchema = z.object({
  homeScore: z.coerce.number().int().min(0),
  awayScore: z.coerce.number().int().min(0),
});

export {
  listMatchesQuerySchema,
  MATCH_STATUS,
  matchIdParamSchema,
  createMatchSchema,
  updateScoreSchema,
};
