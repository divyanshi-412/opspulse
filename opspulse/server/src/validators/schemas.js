const { z } = require('zod');

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');

const register = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8, 'Password must be at least 8 characters').max(72),
});

const login = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

const service = z.object({
  name: z.string().trim().min(2).max(80),
  environment: z.enum(['production', 'staging', 'development']).default('production'),
  description: z.string().trim().max(500).optional().default(''),
});

const incidentCreate = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().max(2000).optional().default(''),
  severity: z.enum(['low', 'medium', 'high', 'critical']).default('medium'),
  service: objectId,
});

const incidentUpdate = incidentCreate.partial().refine((o) => Object.keys(o).length > 0, {
  message: 'Provide at least one field to update',
});

const timelineUpdate = z.object({
  message: z.string().trim().min(1, 'Message is required').max(1000),
  status: z.enum(['open', 'investigating', 'resolved']).optional(),
});

const incidentQuery = z.object({
  status: z.enum(['open', 'investigating', 'resolved']).optional(),
  severity: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  service: objectId.optional(),
  q: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

module.exports = { objectId, register, login, service, incidentCreate, incidentUpdate, timelineUpdate, incidentQuery };
