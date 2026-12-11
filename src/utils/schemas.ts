import { z } from 'zod'

export const getSkillsInput = z.object({
  searchTerm: z.string().default(''),
  limit: z.number().int().min(1).max(50).default(10),
})

export type GetSkillsInput = z.infer<typeof getSkillsInput>
