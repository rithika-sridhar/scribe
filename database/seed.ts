/**
 * Seed script — populates MongoDB with demo data.
 * Run: npx ts-node database/seed.ts (from project root, with backend deps)
 */
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const MONGODB_URI = process.env.MONGODB_URI ?? 'mongodb://localhost:27017/annotation-suite'

async function seed() {
  await mongoose.connect(MONGODB_URI)
  console.log('Connected to MongoDB')

  const db = mongoose.connection.db!
  await db.dropDatabase()
  console.log('Dropped existing database')

  const users = await db.collection('users').insertMany([
    {
      name: 'Admin User',
      email: 'admin@demo.com',
      password: await bcrypt.hash('demo', 12),
      role: 'admin',
      assignedProjects: [],
      createdAt: new Date(),
    },
    {
      name: 'Alex Kim',
      email: 'annotator@demo.com',
      password: await bcrypt.hash('demo', 12),
      role: 'annotator',
      assignedProjects: [],
      createdAt: new Date(),
    },
    {
      name: 'Priya Sharma',
      email: 'reviewer@demo.com',
      password: await bcrypt.hash('demo', 12),
      role: 'reviewer',
      assignedProjects: [],
      createdAt: new Date(),
    },
  ])

  const adminId = users.insertedIds[0]
  const annotatorId = users.insertedIds[1]

  const projects = await db.collection('projects').insertMany([
    {
      name: 'SWE-bench Evaluation',
      description: 'Annotate real-world GitHub PRs for correctness and quality',
      type: 'swe',
      users: [adminId, annotatorId],
      workflows: { requiresReview: true },
      createdBy: adminId,
      createdAt: new Date(),
    },
    {
      name: 'GPT-4 RLHF Dataset',
      description: 'Preference annotation for LLM alignment research',
      type: 'rlhf',
      users: [adminId, annotatorId],
      workflows: { requiresReview: false },
      createdBy: adminId,
      createdAt: new Date(),
    },
  ])

  const sweProjectId = projects.insertedIds[0]

  await db.collection('tasks').insertMany([
    {
      projectId: sweProjectId,
      type: 'swe',
      queue: 'L0',
      status: 'pending',
      data: {
        kind: 'swe',
        prTitle: 'Fix memory leak in connection pool',
        prDescription: 'Resolves memory leak when queries time out.',
        diff: `--- a/src/db/pool.py\n+++ b/src/db/pool.py\n@@ -45,8 +45,12 @@ class ConnectionPool:\n     async def acquire(self):\n+        await self._pool.release(conn)`,
        language: 'Python',
      },
      assignedTo: annotatorId,
      createdAt: new Date(),
    },
  ])

  console.log('Seed complete!')
  await mongoose.disconnect()
}

seed().catch(console.error)
