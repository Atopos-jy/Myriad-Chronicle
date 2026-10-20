/** 注册页。注册成功即视为登录，直接进入世界列表。 */

import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { AuthLayout } from '../components/auth/AuthLayout'
import { Button } from '../components/ui/Button'
import { Field, TextInput } from '../components/ui/Field'
import { useAuthStore } from '../stores/useAuthStore'

export function RegisterPage() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const ready = useAuthStore((s) => s.ready)
  const register = useAuthStore((s) => s.register)

  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (ready && user) navigate('/worlds', { replace: true })
  }, [ready, user, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    // 两次密码不一致时不要浪费一次请求
    if (password !== confirm) {
      setError('两次输入的密码不一致')
      return
    }
    if (password.length < 8) {
      setError('密码至少 8 位')
      return
    }

    setSubmitting(true)
    try {
      await register({ email: email.trim(), username: username.trim(), password })
      navigate('/worlds', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : '注册失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="注册"
      subtitle="创建账号，开始构建你的故事世界"
      footer={
        <>
          已有账号？
          <Link to="/login" className="ml-1 text-stone-800 underline underline-offset-2">
            登录
          </Link>
        </>
      }
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <Field label="邮箱">
          <TextInput
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            autoFocus
          />
        </Field>
        <Field label="昵称">
          <TextInput
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="如：说书人"
            autoComplete="nickname"
          />
        </Field>
        <Field label="密码" hint="至少 8 位">
          <TextInput
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete="new-password"
          />
        </Field>
        <Field label="确认密码">
          <TextInput
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="••••••••"
            autoComplete="new-password"
          />
        </Field>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <Button type="submit" loading={submitting} className="w-full">
          注册
        </Button>
      </form>
    </AuthLayout>
  )
}
