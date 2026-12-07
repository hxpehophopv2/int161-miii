// ADDED: whole file. Zod schemas for brand body and query
// CHANGED: nothing
// REMOVED: nothing
import {z} from 'zod';
import {text, paginationFields, nonEmptyPatch} from './common-schema.js';

export const brandCreateSchema = z.strictObject({
    name: text(100),
    countryOfOrigin: text(100),
    website: text(255).nullable().optional(),
    isActive: z.boolean().optional(),
});

export const brandUpdateSchema = nonEmptyPatch(brandCreateSchema);

export const brandQuerySchema = z.strictObject({
    name: text(100).optional(),
    country: text(100).optional(),
    ...paginationFields,
});
