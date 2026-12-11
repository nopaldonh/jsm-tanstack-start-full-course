import { desc, eq, ilike, or } from 'drizzle-orm'
import { db } from '@/db'
import { skills, user } from '@/db/schema'
import type { GetSkillsInput } from './schemas'

export async function findSkills({ searchTerm, limit }: GetSkillsInput) {
  // Escape LIKE wildcards so "%" or "_" typed by the user match literally
  const pattern = `%${searchTerm.replace(/[\\%_]/g, '\\$&')}%`

  return db
    .select({
      id: skills.id,
      title: skills.title,
      description: skills.description,
      tags: skills.tags,
      createdAt: skills.createdAt,
      installCommand: skills.installCommand,
      // Nested object, same shape as `author { ... }` in the GraphQL query
      author: {
        name: user.name,
        email: user.email,
        image: user.image,
      },
    })
    .from(skills)
    .innerJoin(user, eq(skills.authorId, user.id))
    .where(or(ilike(skills.title, pattern), ilike(skills.description, pattern)))
    .orderBy(desc(skills.createdAt))
    .limit(limit)
}
