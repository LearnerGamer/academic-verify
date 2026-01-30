import { forwardRef } from 'react'
import PropTypes from 'prop-types'

const Input = forwardRef(function Input(
  { label, hint, error, className = '', ...props },
  ref
) {
  return (
    <label className="block">
      {label ? (
        <div className="mb-1 text-sm font-medium text-slate-800 dark:text-slate-100">
          {label}
        </div>
      ) : null}
      <input
        ref={ref}
        className={[
          'w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20',
          'dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500',
          error ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200',
          className,
        ].join(' ')}
        {...props}
      />
      {error ? (
        <div className="mt-1 text-xs text-rose-600 dark:text-rose-300">
          {error}
        </div>
      ) : hint ? (
        <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {hint}
        </div>
      ) : null}
    </label>
  )
})

Input.propTypes = {
  label: PropTypes.string,
  hint: PropTypes.string,
  error: PropTypes.string,
  className: PropTypes.string,
}

export default Input

