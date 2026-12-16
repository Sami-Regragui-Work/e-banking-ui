<template>
  <section>
    <router-link to="/dashboard">&larr; All accounts</router-link>
    <p v-if="error" class="alert error" role="alert">{{ error }}</p>
    <p v-if="success" class="alert success">{{ success }}</p>
    <div v-if="loading" class="muted">Loading account...</div>
    <template v-else-if="account">
      <h1>{{ account.type?.name || 'Account' }} account</h1>
      <div class="card total">
        <span class="muted">Balance &middot; {{ account.status }}</span>
        <strong>{{ money(balance) }}</strong>
        <span class="muted mono">RIB {{ account.rib }}</span>
      </div>

      <div class="grid2">
        <form class="card" @submit.prevent="move('deposit')">
          <h2>Deposit</h2>
          <label>Amount<input v-model.number="depositAmount" type="number" min="0.01" step="0.01" required /></label>
          <button class="btn primary" :disabled="busy">{{ busy ? 'Working...' : 'Deposit' }}</button>
        </form>
        <form class="card" @submit.prevent="move('withdraw')">
          <h2>Withdraw</h2>
          <label>Amount<input v-model.number="withdrawAmount" type="number" min="0.01" step="0.01" required /></label>
          <button class="btn" :disabled="busy">{{ busy ? 'Working...' : 'Withdraw' }}</button>
        </form>
      </div>
      <p><router-link class="btn ghost" to="/transfers">Make a transfer</router-link></p>

      <h2>History</h2>
      <div class="card table-wrap">
        <table v-if="history.length">
          <thead><tr><th>Date</th><th>Type</th><th>Direction</th><th>Status</th><th class="right">Amount</th></tr></thead>
          <tbody>
            <tr v-for="entry in history" :key="`${entry.type}-${entry.id}`">
              <td>{{ dateTime(entry.created_at) }}</td>
              <td>{{ entry.type }}</td>
              <td>{{ entry.direction }}</td>
              <td>{{ entry.status }}</td>
              <td class="right" :class="entry.direction === 'CREDIT' ? 'credit' : 'debit'">{{ money(entry.amount) }}</td>
            </tr>
          </tbody>
        </table>
        <p v-else class="muted">No operations yet.</p>
      </div>
    </template>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { bank } from '../services/bank.js'
import { errorMessage } from '../services/errors.js'
import { money, dateTime } from '../utils/format.js'

const route = useRoute()
const id = route.params.id
const account = ref(null)
const balance = ref(0)
const history = ref([])
const loading = ref(true)
const busy = ref(false)
const depositAmount = ref(null)
const withdrawAmount = ref(null)
const error = ref('')
const success = ref('')

async function load() {
  loading.value = true
  try {
    ;[account.value, balance.value, history.value] = await Promise.all([
      bank.account(id),
      bank.balance(id).then((b) => b.balance),
      bank.history(id),
    ])
  } catch (err) { error.value = errorMessage(err, 'Could not load account') }
  finally { loading.value = false }
}
async function move(kind) {
  const amount = kind === 'deposit' ? depositAmount.value : withdrawAmount.value
  if (!(amount > 0)) { error.value = 'Enter an amount greater than zero'; return }
  busy.value = true; error.value = ''; success.value = ''
  try {
    if (kind === 'deposit') { await bank.deposit(id, amount); depositAmount.value = null }
    else { await bank.withdraw(id, amount); withdrawAmount.value = null }
    success.value = kind === 'deposit' ? 'Deposit completed.' : 'Withdrawal completed.'
    await load()
  } catch (err) { error.value = errorMessage(err, 'Operation failed') }
  finally { busy.value = false }
}
onMounted(load)
</script>
