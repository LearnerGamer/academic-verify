import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../../components/layout/AuthLayout.jsx'
import Card from '../../components/common/Card.jsx'
import Input from '../../components/common/Input.jsx'
import Button from '../../components/common/Button.jsx'
import Alert from '../../components/common/Alert.jsx'
import { useAuth } from '../../hooks/useAuth.js'

export default function ResetPassword() {
  const { updatePassword } = useAuth()
  const navigate = useNavigate()
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { password: '', confirmPassword: '' } })

  async function onSubmit(values) {
    setErrorMsg('')
    setSuccessMsg('')
    if (values.password !== values.confirmPassword) {
      setErrorMsg('Passwords do not match.')
      return
    }
    try {
      await updatePassword(values.password)
      setSuccessMsg('Password updated. You can now log in.')
      setTimeout(() => navigate('/login', { replace: true }), 800)
    } catch (e) {
      setErrorMsg(e?.message ?? 'Could not update password')
    }
  }

  return (
    <AuthLayout>
      <Card className="p-6">
        <div className="text-xl font-bold text-slate-900 dark:text-white">
          Choose a new password
        </div>
        <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Opened from your email reset link.
        </div>

        {errorMsg ? (
          <div className="mt-4">
            <Alert tone="danger" title="Could not update password">
              {errorMsg}
            </Alert>
          </div>
        ) : null}
        {successMsg ? (
          <div className="mt-4">
            <Alert tone="success" title="Done">
              {successMsg}
            </Alert>
          </div>
        ) : null}

        <form className="mt-5 space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <Input
            label="New password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            error={errors.password?.message}
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 8, message: 'Minimum 8 characters' },
            })}
          />
          <Input
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            placeholder="Repeat password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword', { required: 'Please confirm password' })}
          />
          <Button className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Updating…' : 'Update password'}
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

