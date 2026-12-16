<template>
  <section>
    <h1>Profile &amp; settings</h1>
    <p v-if="error" class="alert error" role="alert">{{ error }}</p>
    <p v-if="success" class="alert success">{{ success }}</p>
    <div v-if="loading" class="muted">Loading profile...</div>
    <template v-else>
      <form class="card" @submit.prevent="saveProfile">
        <h2>Profile</h2>
        <p class="muted">{{ profile?.username }} &middot; {{ profile?.email }}</p>
        <div class="grid2">
          <label>First name<input v-model.trim="form.first_name" required /></label>
          <label>Last name<input v-model.trim="form.last_name" required /></label>
        </div>
        <label>Birthdate<input v-model="form.birthdate" type="date" /></label>
        <button class="btn primary" :disabled="saving">{{ saving ? 'Saving...' : 'Save profile' }}</button>
      </form>

      <form class="card" @submit.prevent="savePassword">
        <h2>Change password</h2>
        <label>Current password<input v-model="password.current_password" type="password" required autocomplete="current-password" /></label>
        <label>New password<input v-model="password.password" type="password" required minlength="8" autocomplete="new-password" /></label>
        <label>Confirm new password<input v-model="password.password_confirmation" type="password" required autocomplete="new-password" /></label>
        <button class="btn" :disabled="savingPassword">{{ savingPassword ? 'Updating...' : 'Update password' }}</button>
      </form>
    </template>
  </section>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { bank } from '../services/bank.js'
import { errorMessage } from '../services/errors.js'
import { useAuthStore } from '../store/auth.js'

const auth = useAuthStore()
const profile = ref(null)
const form = reactive({ first_name: '', last_name: '', birthdate: '' })
const password = reactive({ current_password: '', password: '', password_confirmation: '' })
const loading = ref(true)
const saving = ref(false)
const savingPassword = ref(false)
const error = ref('')
const success = ref('')

onMounted(async () => {
  try {
    profile.value = await bank.profile()
    auth.setUser(profile.value)
    form.first_name = profile.value.first_name || ''
    form.last_name = profile.value.last_name || ''
    form.birthdate = profile.value.birthdate || ''
  } catch (err) { error.value = errorMessage(err, 'Could not load profile') }
  finally { loading.value = false }
})
async function saveProfile() {
  saving.value = true; error.value = ''; success.value = ''
  try {
    profile.value = await bank.updateProfile({ ...form, birthdate: form.birthdate || null })
    auth.setUser(profile.value)
    success.value = 'Profile updated.'
  } catch (err) { error.value = errorMessage(err, 'Could not update profile') }
  finally { saving.value = false }
}
async function savePassword() {
  if (password.password.length < 8) { error.value = 'New password must be at least 8 characters'; return }
  if (password.password !== password.password_confirmation) { error.value = 'New passwords do not match'; return }
  if (password.password === password.current_password) { error.value = 'New password must differ from the current password'; return }
  savingPassword.value = true; error.value = ''; success.value = ''
  try {
    await bank.changePassword(password)
    password.current_password = ''; password.password = ''; password.password_confirmation = ''
    success.value = 'Password updated.'
  } catch (err) { error.value = errorMessage(err, 'Could not update password') }
  finally { savingPassword.value = false }
}
</script>
