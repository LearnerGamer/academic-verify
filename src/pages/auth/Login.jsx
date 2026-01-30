import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../../components/layout/AuthLayout.jsx'
import Card from '../../components/common/Card.jsx'
import Input from '../../components/common/Input.jsx'
import Button from '../../components/common/Button.jsx'
import Alert from '../../components/common/Alert.jsx'
import { useAuth } from '../../hooks/useAuth.js'

export default function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [errorMsg, setErrorMsg] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { email: '', password: '' } })

  async function onSubmit(values) {
    setErrorMsg('')
    try {
      await signIn(values)
      navigate('/app', { replace: true })
    } catch (e) {
      setErrorMsg(e?.message ?? 'Login failed')
    }
  }

  return (
    <AuthLayout>
      <Card className="p-6">
        <div className="text-xl font-bold text-slate-900 dark:text-white">
          Login
        </div>
        <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Access your dashboard based on your role.
        </div>

        {errorMsg ? (
          <div className="mt-4">
            <Alert tone="danger" title="Could not sign in">
              {errorMsg}
            </Alert>
          </div>
        ) : null}

        <form className="mt-5 space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@university.edu"
            error={errors.email?.message}
            {...register('email', { required: 'Email is required' })}
          />
          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register('password', { required: 'Password is required' })}
          />
          <Button className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>

        <div className="mt-4 flex items-center justify-between gap-3 text-sm text-slate-600 dark:text-slate-300">
          <Link className="font-semibold text-indigo-600 dark:text-indigo-300" to="/forgot-password">
            Forgot password?
          </Link>
          New here?{' '}
          <Link className="font-semibold text-indigo-600 dark:text-indigo-300" to="/register">
            Create an account
          </Link>
        </div>
      </Card>
    </AuthLayout>
  )
}

