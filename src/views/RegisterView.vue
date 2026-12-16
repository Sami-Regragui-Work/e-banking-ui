<template>
  <section class="auth-card">
    <h1>Create your AlMadar account</h1>
    <form @submit.prevent="submit">
      <label>Username<input v-model.trim="form.username" required minlength="3" autocomplete="username" /></label>
      <div class="grid2">
        <label>First name<input v-model.trim="form.first_name" required autocomplete="given-name" /></label>
        <label>Last name<input v-model.trim="form.last_name" required autocomplete="family-name" /></label>
      </div>
      <label>Email<input v-model.trim="form.email" type="email" required autocomplete="email" /></label>
      <label>Birthdate<input v-model="form.birthdate" type="date" required /></label>
      <label>Password<input v-model="form.password" type="password" required minlength="8" autocomplete="new-password" /></label>
      <label>Confirm password<input v-model="form.password_confirmation" type="password" required autocomplete="new-password" /></label>
      <p v-if="error" class="alert error" role="alert">{{ error }}</p>
      <button class="btn primary" :disabled="loading">{{ loading ? 'Creating account...' : 'Register' }}</button>
    </form>
    <p class="muted">Already registered? <router-link to="/login">Sign in</router-link></p>
  </section>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { bank } from '../services/bank.js'
import { errorMessage } from '../services/errors.js'
import { useAuthStore } from '../store/auth.js'

const form = reactive({ username: '', first_name: '', last_name: '', email: '', birthdate: '', password: '', password_confirmation: '' })
const loading = ref(false)
const error = ref('')
const router = useRouter()
const auth = useAuthStore()

async function submit() {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { error.value = 'Enter a valid email address'; return }
  if (form.password.length < 8) { error.value = 'Password must be at least 8 characters'; return }
  if (form.password !== form.password_confirmation) { error.value = 'Passwords do not match'; return }
  loading.value = true; error.value = ''
  try {
    const result = await bank.register(form)
    auth.setAuthData(result.token, result.user)
    router.push('/dashboard')
  } catch (err) { error.value = errorMessage(err, 'Registration failed') }
  finally { loading.value = false }
}
</script>
