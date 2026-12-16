<template>
  <section class="auth-card">
    <h1>AlMadar Bank</h1>
    <p class="muted">Sign in to your accounts.</p>
    <form @submit.prevent="submit">
      <label>Email<input v-model.trim="form.email" type="email" required autocomplete="email" /></label>
      <label>Password<input v-model="form.password" type="password" required autocomplete="current-password" /></label>
      <p v-if="error" class="alert error" role="alert">{{ error }}</p>
      <button class="btn primary" :disabled="loading">{{ loading ? 'Signing in...' : 'Sign in' }}</button>
    </form>
    <p class="muted">No account yet? <router-link to="/register">Register</router-link></p>
  </section>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { bank } from '../services/bank.js'
import { errorMessage } from '../services/errors.js'
import { useAuthStore } from '../store/auth.js'

const form = reactive({ email: '', password: '' })
const loading = ref(false)
const error = ref('')
const router = useRouter()
const auth = useAuthStore()

async function submit() {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { error.value = 'Enter a valid email address'; return }
  loading.value = true; error.value = ''
  try {
    const result = await bank.login(form)
    auth.setAuthData(result.token, result.user)
    router.push('/dashboard')
  } catch (err) { error.value = errorMessage(err, 'Login failed') }
  finally { loading.value = false }
}
</script>
