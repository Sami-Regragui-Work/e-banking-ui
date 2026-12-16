<template>
  <section>
    <h1>Dashboard</h1>
    <p v-if="error" class="alert error" role="alert">{{ error }}</p>
    <p v-if="success" class="alert success">{{ success }}</p>
    <div class="card total">
      <span class="muted">Total balance (all accounts)</span>
      <strong>{{ money(total) }}</strong>
    </div>

    <div v-if="loading" class="muted">Loading accounts...</div>
    <div v-else-if="!accounts.length" class="card">
      <p>You have no bank account yet. Open your first one below.</p>
    </div>
    <div v-else class="cards">
      <router-link v-for="account in accounts" :key="account.id" :to="`/accounts/${account.id}`" class="card account">
        <span class="badge">{{ account.type?.name || 'ACCOUNT' }}</span>
        <span class="badge soft">{{ account.status }}</span>
        <div class="balance">{{ money(account.balance) }}</div>
        <div class="muted mono">RIB {{ account.rib }}</div>
      </router-link>
    </div>

    <form class="card inline-form" @submit.prevent="create">
      <h2>Open an account</h2>
      <label>Type
        <select v-model="type">
          <option value="CURRENT">Current</option>
          <option value="SAVINGS">Savings</option>
        </select>
      </label>
      <button class="btn primary" :disabled="creating">{{ creating ? 'Opening...' : 'Open account' }}</button>
      <p class="muted">Minor accounts need a guardian and are opened through the API/admin process.</p>
    </form>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { bank } from '../services/bank.js'
import { errorMessage } from '../services/errors.js'
import { money } from '../utils/format.js'

const accounts = ref([])
const loading = ref(true)
const creating = ref(false)
const type = ref('CURRENT')
const error = ref('')
const success = ref('')
const total = computed(() => accounts.value.reduce((sum, a) => sum + Number(a.balance || 0), 0))

async function load() {
  loading.value = true
  try { accounts.value = await bank.accounts() }
  catch (err) { error.value = errorMessage(err, 'Could not load accounts') }
  finally { loading.value = false }
}
async function create() {
  creating.value = true; error.value = ''; success.value = ''
  try {
    await bank.createAccount(type.value)
    success.value = 'Account opened.'
    await load()
  } catch (err) { error.value = errorMessage(err, 'Could not open account') }
  finally { creating.value = false }
}
onMounted(load)
</script>
