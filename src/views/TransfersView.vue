<template>
  <section>
    <h1>Transfers</h1>
    <p v-if="error" class="alert error" role="alert">{{ error }}</p>
    <p v-if="success" class="alert success">{{ success }}</p>
    <form class="card" @submit.prevent="submit">
      <label>From account
        <select v-model="form.from" required>
          <option value="" disabled>Choose an account</option>
          <option v-for="a in accounts" :key="a.id" :value="a.id">
            {{ a.type?.name || 'Account' }} &middot; {{ money(a.balance) }} &middot; RIB {{ a.rib }}
          </option>
        </select>
      </label>
      <label>Destination
        <select v-model="mode">
          <option value="beneficiary">Saved beneficiary</option>
          <option value="account">Account number (id)</option>
        </select>
      </label>
      <label v-if="mode === 'beneficiary'">Beneficiary
        <select v-model="form.beneficiary_id" required>
          <option value="" disabled>Choose a beneficiary</option>
          <option v-for="b in beneficiaries" :key="b.id" :value="b.id">{{ b.name }} &middot; {{ b.rib }}</option>
        </select>
      </label>
      <label v-else>Receiver account id
        <input v-model.number="form.receiver_account_id" type="number" min="1" required />
      </label>
      <label>Amount<input v-model.number="form.amount" type="number" min="0.01" step="0.01" required /></label>
      <button class="btn primary" :disabled="loading">{{ loading ? 'Sending...' : 'Send transfer' }}</button>
      <p class="muted">No beneficiary yet? <router-link to="/beneficiaries">Add one</router-link>. Transfers are checked against balance and daily/monthly limits by the API.</p>
    </form>
  </section>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { bank } from '../services/bank.js'
import { errorMessage } from '../services/errors.js'
import { money } from '../utils/format.js'

const accounts = ref([])
const beneficiaries = ref([])
const mode = ref('beneficiary')
const form = reactive({ from: '', beneficiary_id: '', receiver_account_id: null, amount: null })
const loading = ref(false)
const error = ref('')
const success = ref('')

async function load() {
  try {
    ;[accounts.value, beneficiaries.value] = await Promise.all([bank.accounts(), bank.beneficiaries()])
    if (!beneficiaries.value.length) mode.value = 'account'
  } catch (err) { error.value = errorMessage(err, 'Could not load transfer data') }
}
async function submit() {
  if (!(form.amount > 0)) { error.value = 'Enter an amount greater than zero'; return }
  if (mode.value === 'account' && Number(form.receiver_account_id) === Number(form.from)) {
    error.value = 'You cannot transfer to the same account'; return
  }
  loading.value = true; error.value = ''; success.value = ''
  try {
    const payload = mode.value === 'beneficiary'
      ? { beneficiary_id: Number(form.beneficiary_id), amount: form.amount }
      : { receiver_account_id: Number(form.receiver_account_id), amount: form.amount }
    await bank.transfer(form.from, payload)
    success.value = 'Transfer completed.'
    form.amount = null
    await load()
  } catch (err) { error.value = errorMessage(err, 'Transfer failed') }
  finally { loading.value = false }
}
onMounted(load)
</script>
