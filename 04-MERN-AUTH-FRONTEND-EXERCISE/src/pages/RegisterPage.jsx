
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { validateRegistration } from '../utils/validators'

const RegisterPage = () => {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    age: '',
  })

  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setErrors({})
    setServerError('')

    const validationErrors = validateRegistration(form)

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setLoading(true)

    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        age: Number(form.age),
      })

      navigate('/login', {
        replace: true,
        state: {
          message: 'Registration successful. Please log in.',
        },
      })
    } catch (error) {
      const data = error.response?.data

      if (!error.response) {
        setServerError(
          'Cannot reach the server. Please try again.'
        )
      } else {
        const messages = [
          data?.message || 'Registration failed',
          ...(Array.isArray(data?.errors)
            ? data.errors.map((item) =>
                typeof item === 'string'
                  ? item
                  : item.message || JSON.stringify(item)
              )
            : []),
        ]

        setServerError(messages.join('\n'))
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <h1>Create Account</h1>

      <form onSubmit={handleSubmit}>
        <label>Name</label>
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Enter your name"
        />
        {errors.name && <p className="error">{errors.name}</p>}

        <label>Email</label>
        <input
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          placeholder="Enter your email"
        />
        {errors.email && <p className="error">{errors.email}</p>}

        <label>Password</label>
        <input
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          placeholder="Enter your password"
        />
        {errors.password && (
          <p className="error">{errors.password}</p>
        )}

        <label>Age</label>
        <input
          name="age"
          type="number"
          value={form.age}
          onChange={handleChange}
          placeholder="Enter your age"
        />
        {errors.age && <p className="error">{errors.age}</p>}

        {serverError && (
          <p className="error" style={{ whiteSpace: 'pre-line' }}>
            {serverError}
          </p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? 'Please wait...' : 'Register'}
        </button>
      </form>

      <p>
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  )
}

export default RegisterPage
