<template>
  <div class="shell">
    <header v-if="auth.isAuthenticated" class="topbar">
      <router-link to="/dashboard" class="brand">AlMadar Bank</router-link>
      <nav class="nav">
        <router-link to="/dashboard">Dashboard</router-link>
        <router-link to="/transfers">Transfers</router-link>
        <router-link to="/beneficiaries">Beneficiaries</router-link>
        <router-link to="/settings">Settings</router-link>
      </nav>
      <div class="session">
        <span class="who">{{ auth.displayName }}</span>
        <button class="btn ghost" :disabled="loggingOut" @click="logout">
          {{ loggingOut ? 'Logging out...' : 'Log out' }}
        </button>
      </div>
    </header>
    <main class="main"><router-view /></main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from './store/auth.js'
import { bank } from './services/bank.js'

const auth = useAuthStore()
const router = useRouter()
const loggingOut = ref(false)

async function logout() {
  loggingOut.value = true
  try { await bank.logout() } catch { /* local cleanup always happens */ }
  auth.clearAuth()
  loggingOut.value = false
  router.push('/login')
}
</script>
