
export const validateEmail = (email) => {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  if (!email.trim()) {
    return 'Email is required'
  }

  if (!emailPattern.test(email)) {
    return 'Please enter a valid email address'
  }

  return ''
}

export const validatePassword = (password) => {
  if (!password) {
    return 'Password is required'
  }

  if (password.length < 8) {
    return 'Password must contain at least 8 characters'
  }

  if (!/[A-Z]/.test(password)) {
    return 'Password must contain an uppercase letter'
  }

  if (!/[a-z]/.test(password)) {
    return 'Password must contain a lowercase letter'
  }

  if (!/[^A-Za-z0-9]/.test(password)) {
    return 'Password must contain a special character'
  }

  return ''
}

export const validateRegistration = (form) => {
  const errors = {}

  if (!form.name.trim()) {
    errors.name = 'Name is required'
  }

  const emailError = validateEmail(form.email)

  if (emailError) {
    errors.email = emailError
  }

  const passwordError = validatePassword(form.password)

  if (passwordError) {
    errors.password = passwordError
  }

  const age = Number(form.age)

  if (
    form.age === '' ||
    !Number.isInteger(age) ||
    age < 18
  ) {
    errors.age = 'Age must be a whole number of 18 or above'
  }

  return errors
}

export const validateLogin = (form) => {
  const errors = {}

  const emailError = validateEmail(form.email)

  if (emailError) {
    errors.email = emailError
  }

  if (!form.password) {
    errors.password = 'Password is required'
  }

  return errors
}
