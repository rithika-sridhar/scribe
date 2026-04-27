import type { Project, Task, DashboardStats } from '../../../shared/types'

export const mockProjects: Project[] = [
  {
    id: 'p1',
    name: 'SWE-bench Evaluation',
    description: 'Annotate real-world GitHub PRs for correctness and quality',
    type: 'swe',
    users: ['u1', 'u2', 'u3'],
    workflows: { requiresReview: true },
    createdAt: '2025-03-01T00:00:00Z',
    createdBy: 'u1',
  },
  {
    id: 'p2',
    name: 'GPT-4 RLHF Dataset',
    description: 'Preference annotation for LLM alignment research',
    type: 'rlhf',
    users: ['u1', 'u2'],
    workflows: { requiresReview: false },
    createdAt: '2025-03-10T00:00:00Z',
    createdBy: 'u1',
  },
  {
    id: 'p3',
    name: 'Multilingual NLP',
    description: 'Cross-language comparison and translation quality',
    type: 'multilingual',
    users: ['u1', 'u3'],
    workflows: { requiresReview: true },
    createdAt: '2025-04-01T00:00:00Z',
    createdBy: 'u1',
  },
  {
    id: 'p4',
    name: 'Medical Imaging Labels',
    description: 'Bounding box and classification for radiology images',
    type: 'media',
    users: ['u1'],
    workflows: { requiresReview: true },
    createdAt: '2025-04-10T00:00:00Z',
    createdBy: 'u1',
  },
]

export const mockTasks: Task[] = [
  {
    id: 't1',
    projectId: 'p1',
    type: 'swe',
    queue: 'L0',
    status: 'pending',
    data: {
      kind: 'swe',
      prTitle: 'Fix memory leak in connection pool',
      prDescription:
        'This PR addresses the long-standing memory leak in the database connection pool. The issue was caused by connections not being properly released when queries timed out.',
      diff: `--- a/src/db/pool.py
+++ b/src/db/pool.py
@@ -45,8 +45,12 @@ class ConnectionPool:
     async def acquire(self, timeout=30):
         try:
             conn = await asyncio.wait_for(
-                self._pool.acquire(), timeout=timeout
+                self._pool.acquire(), timeout=timeout,
             )
+            return conn
+        except asyncio.TimeoutError:
+            await self._pool.release(conn)
+            raise
-            return conn
         except Exception as e:
             logger.error(f"Failed to acquire connection: {e}")
             raise`,
      language: 'Python',
    },
    annotations: [],
    assignedTo: 'u2',
    createdAt: '2025-04-01T00:00:00Z',
  },
  {
    id: 't2',
    projectId: 'p2',
    type: 'rlhf',
    queue: 'L0',
    status: 'pending',
    data: {
      kind: 'rlhf',
      prompt: 'Explain the difference between supervised and unsupervised learning in machine learning.',
      responses: [
        {
          id: 'r1',
          model: 'GPT-4',
          content:
            'Supervised learning uses labeled training data where the algorithm learns to map inputs to known outputs. Examples include classification (spam detection) and regression (house price prediction). Unsupervised learning works with unlabeled data to find hidden patterns or structure, such as clustering customers by behavior or reducing data dimensionality with PCA.',
        },
        {
          id: 'r2',
          model: 'Claude-3',
          content:
            'In supervised learning, you train a model on examples with correct answers (labels). The model learns the relationship between inputs and outputs. In unsupervised learning, the model receives data without labels and must discover structure on its own — common tasks include clustering, dimensionality reduction, and anomaly detection.',
        },
        {
          id: 'r3',
          model: 'Gemini-Pro',
          content:
            'Supervised learning = labeled data + known outputs. The model is "supervised" because it has a teacher providing correct answers during training. Unsupervised learning = no labels. The algorithm figures out the data structure independently. Think of supervised as studying with an answer key, and unsupervised as exploring data without one.',
        },
      ],
    },
    annotations: [],
    assignedTo: 'u2',
    createdAt: '2025-04-02T00:00:00Z',
  },
  {
    id: 't3',
    projectId: 'p3',
    type: 'multilingual',
    queue: 'L0',
    status: 'pending',
    data: {
      kind: 'multilingual',
      sourceLanguage: 'English',
      targetLanguage: 'Spanish',
      sourceText:
        'The quick brown fox jumps over the lazy dog. This sentence contains every letter of the English alphabet.',
      targetText:
        'El rápido zorro marrón salta sobre el perro perezoso. Esta oración contiene todas las letras del alfabeto español.',
    },
    annotations: [],
    assignedTo: 'u3',
    createdAt: '2025-04-03T00:00:00Z',
  },
  {
    id: 't4',
    projectId: 'p4',
    type: 'media',
    queue: 'L0',
    status: 'pending',
    data: {
      kind: 'media',
      mediaType: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800',
      transcript: undefined,
    },
    annotations: [],
    assignedTo: 'u1',
    createdAt: '2025-04-04T00:00:00Z',
  },
]

export const mockStats: DashboardStats = {
  totalProjects: 4,
  totalTasks: 48,
  completedTasks: 31,
  pendingTasks: 17,
  activeUsers: 3,
  totalTimeTrackedSeconds: 86400,
  recentActivity: [
    {
      userId: 'u2',
      userName: 'Alex Kim',
      action: 'submitted annotation for',
      target: 'Fix memory leak in connection pool',
      timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
    },
    {
      userId: 'u3',
      userName: 'Priya Sharma',
      action: 'completed review of',
      target: 'GPT-4 vs Claude comparison',
      timestamp: new Date(Date.now() - 42 * 60000).toISOString(),
    },
    {
      userId: 'u1',
      userName: 'Admin User',
      action: 'created project',
      target: 'Medical Imaging Labels',
      timestamp: new Date(Date.now() - 3 * 3600000).toISOString(),
    },
  ],
}
