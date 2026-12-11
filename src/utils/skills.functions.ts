import { createServerFn } from '@tanstack/react-start'
import { getSkillsInput } from './schemas'
import { findSkills } from './skills.server'

export const getSkills = createServerFn({ method: 'GET' })
  .validator(getSkillsInput)
  .handler(({ data }) => findSkills(data))

export type GetSkills = Awaited<ReturnType<typeof getSkills>>
export type Skill = GetSkills[number]
