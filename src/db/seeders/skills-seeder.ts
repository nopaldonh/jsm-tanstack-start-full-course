import { inArray } from 'drizzle-orm'
import { randomUUID } from 'node:crypto'
import { user } from '../auth-schema'
import { skills } from '../schema'
import { db } from '..'

export type SeedSkill = {
  title: string
  description: string
  tags: string[]
  installCommand: string
  createdAt: string
  authorEmail: string
}

export const seedSkills: SeedSkill[] = [
  {
    title: 'Write Code',
    description:
      'Generate clean TypeScript snippets and scaffold common app patterns.',
    tags: ['typescript', 'react', 'boilerplate'],
    installCommand: 'npx skild add write-code',
    createdAt: '2026-04-14T09:30:00.000Z',
    authorEmail: 'dev1@example.com',
  },
  {
    title: 'Refactor Safely',
    description:
      'Improve structure while preserving behavior with focused, low-risk edits.',
    tags: ['refactor', 'maintainability', 'clean-code'],
    installCommand: 'npx skild add refactor-safely',
    createdAt: '2026-04-14T09:45:00.000Z',
    authorEmail: 'dev2@example.com',
  },
  {
    title: 'Test Coverage Boost',
    description:
      'Create unit and integration test cases for edge paths and regressions.',
    tags: ['vitest', 'testing-library', 'coverage'],
    installCommand: 'npx skild add test-coverage-boost',
    createdAt: '2026-04-14T10:00:00.000Z',
    authorEmail: 'dev3@example.com',
  },
  {
    title: 'API Contract Builder',
    description:
      'Draft typed request and response contracts for REST endpoints.',
    tags: ['api', 'zod', 'contracts'],
    installCommand: 'npx skild add api-contract-builder',
    createdAt: '2026-04-14T10:15:00.000Z',
    authorEmail: 'dev4@example.com',
  },
  {
    title: 'Performance Tuner',
    description:
      'Identify render bottlenecks and optimize expensive client-side work.',
    tags: ['profiling', 'memoization', 'web-vitals'],
    installCommand: 'npx skild add performance-tuner',
    createdAt: '2026-04-14T10:30:00.000Z',
    authorEmail: 'dev5@example.com',
  },
]

async function main() {
  const emails = [...new Set(seedSkills.map((s) => s.authorEmail))]

  try {
    await db.transaction(async (tx) => {
      // Deleting seeded users also deletes their skills (ON DELETE CASCADE),
      // so running the seeder twice does not create duplicates
      await tx.delete(user).where(inArray(user.email, emails))

      const users = emails.map((email) => ({
        id: randomUUID(),
        name: email.split('@')[0],
        email,
        emailVerified: true,
      }))
      await tx.insert(user).values(users)

      const idByEmail = new Map(users.map((u) => [u.email, u.id]))

      await tx.insert(skills).values(
        seedSkills.map((s) => ({
          authorId: idByEmail.get(s.authorEmail)!,
          title: s.title,
          description: s.description,
          tags: s.tags,
          installCommand: s.installCommand,
          // Placeholder content: the dummy data has no value for these required columns
          promptConfig: `You are an assistant specialized in "${s.title}". ${s.description}`,
          usageExample: `Ask your agent to use the "${s.title}" skill on your project.`,
          createdAt: new Date(s.createdAt),
        })),
      )
    })

    console.log(`Seeded ${emails.length} users and ${seedSkills.length} skills`)
  } catch (error) {
    console.error('Seeding failed:', error)
    process.exitCode = 1
  } finally {
    await db.$client.end()
  }

  process.exit(0)
}

main()
