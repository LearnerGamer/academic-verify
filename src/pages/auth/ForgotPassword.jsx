import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import AuthLayout from '../../components/layout/AuthLayout.jsx'
import Card from '../../components/common/Card.jsx'
import Input from '../../components/common/Input.jsx'
import Button from '../../components/common/Button.jsx'
import Alert from '../../components/common/Alert.jsx'
import { useAuth } from '../../hooks/useAuth.js'

export default function ForgotPassword() {
  const { resetPassword } = useAuth()
  const [errorMsg, setErrorMsg] = useState('')
  const [sent, setSent] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { email: '' } })

  async function onSubmit({ email }) {
    setErrorMsg('')
    setSent(false)
    try {
      await resetPassword(email)
      setSent(true)
    } catch (e) {
      setErrorMsg(e?.message ?? 'Failed to send reset email')
    }
  }

  return (
    <AuthLayout>
      <Card className="p-6">
        <div className="text-xl font-bold text-slate-900 dark:text-white">
          Reset password
        </div>
        <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          We’ll email you a reset link (Supabase Auth).
        </div>

        {errorMsg ? (
          <div className="mt-4">
            <Alert tone="danger" title="Could not send email">
              {errorMsg}
            </Alert>
          </div>
        ) : null}
        {sent ? (
          <div className="mt-4">
            <Alert tone="success" title="Email sent">
              If the email exists, you’ll receive a reset link shortly.
            </Alert>
          </div>
        ) : null}

        <form className="mt-5 space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@domain.com"
            error={errors.email?.message}
            {...register('email', { required: 'Email is required' })}
          />
          <Button className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Sending…' : 'Send reset email'}
          </Button>
        </form>

        <div className="mt-4 text-sm text-slate-600 dark:text-slate-300">
          <Link className="font-semibold text-indigo-600 dark:text-indigo-300" to="/login">
            Back to login
          </Link>
        </div>
      </Card>
    </AuthLayout>
  )
}

