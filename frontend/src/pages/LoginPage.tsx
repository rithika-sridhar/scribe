import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useAuthStore } from '../stores/authStore'
import { Button } from '../components/ui/Button'

// Demo accounts — replace with real API call when backend is live
const DEMO_ACCOUNTS = [
  { email: 'admin@demo.com', password: 'demo', name: 'Admin User', role: 'admin' as const, id: 'u1', assignedProjects: [] },
  { email: 'annotator@demo.com', password: 'demo', name: 'Alex Kim', role: 'annotator' as const, id: 'u2', assignedProjects: ['p1', 'p2'] },
]

interface FormValues {
  email: string
  password: string
}

export default function LoginPage() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)
  const [error, setError] = useState('')
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<FormValues>()

  const onSubmit = async ({ email, password }: FormValues) => {
    setError('')
    // Try demo accounts first
    const account = DEMO_ACCOUNTS.find((a) => a.email === email && a.password === password)
    if (account) {
      const { password: _, ...user } = account
      setAuth(user, `demo-token-${user.id}`)
      navigate('/')
      return
    }
    setError('Invalid email or password. Try admin@demo.com / demo')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0b0f] px-4">
      {/* Background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-sm animate-fade-in">
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <span className="text-xl font-bold text-[#f1f2f5] tracking-tight">AnnotateAI</span>
        </div>

        <div className="bg-[#111318] border border-[#1a1d24] rounded-2xl p-8 shadow-2xl">
          <h2 className="text-lg font-semibold text-[#f1f2f5] mb-1">Welcome back</h2>
          <p className="text-sm text-[#555870] mb-6">Sign in to your workspace</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#8b8fa8] mb-1.5">Email</label>
              <input
                {...register('email', { required: true })}
                type="email"
                placeholder="you@example.com"
                className="w-full bg-[#0a0b0f] border border-[#232730] rounded-lg px-3 py-2.5 text-sm text-[#f1f2f5] placeholder-[#555870] focus:outline-none focus:border-indigo-500/60 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#8b8fa8] mb-1.5">Password</label>
              <input
                {...register('password', { required: true })}
                type="password"
                placeholder="••••••••"
                className="w-full bg-[#0a0b0f] border border-[#232730] rounded-lg px-3 py-2.5 text-sm text-[#f1f2f5] placeholder-[#555870] focus:outline-none focus:border-indigo-500/60 transition-colors"
              />
            </div>

            {error && (
              <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full mt-2" loading={isSubmitting}>
              Sign in
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#1a1d24]">
            <p className="text-xs text-[#555870] text-center mb-3">Demo accounts</p>
            <div className="space-y-2">
              <div className="px-3 py-2 bg-[#0a0b0f] rounded-lg border border-[#1a1d24]">
                <p className="text-xs text-[#8b8fa8]"><span className="text-[#f1f2f5]">Admin:</span> admin@demo.com / demo</p>
              </div>
              <div className="px-3 py-2 bg-[#0a0b0f] rounded-lg border border-[#1a1d24]">
                <p className="text-xs text-[#8b8fa8]"><span className="text-[#f1f2f5]">Annotator:</span> annotator@demo.com / demo</p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-[#555870] mt-4">
          Don't have an account?{' '}
          <Link to="/signup" className="text-indigo-400 hover:text-indigo-300 transition-colors">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  )
}
