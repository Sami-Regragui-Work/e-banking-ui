<template>
  <section>
    <h1>Beneficiaries</h1>
    <p v-if="error" class="alert error" role="alert">{{ error }}</p>
    <p v-if="success" class="alert success">{{ success }}</p>

    <form class="card" @submit.prevent="save">
      <h2>{{ editingId ? 'Edit beneficiary' : 'Add beneficiary' }}</h2>
      <label>Name<input v-model.trim="form.name" required maxlength="100" /></label>
      <label>RIB<input v-model.trim="form.rib" required minlength="8" maxlength="24" pattern="[A-Za-z0-9]+" title="Letters and digits only" /></label>
      <label>Bank (optional)<input v-model.trim="form.bank_name" maxlength="100" /></label>
      <div class="row">
        <button class="btn primary" :disabled="saving">{{ saving ? 'Saving...' : editingId ? 'Save changes' : 'Add beneficiary' }}</button>
        <button v-if="editingId" type="button" class="btn ghost" @click="reset">Cancel</button>
      </div>
    </form>

    <div v-if="loading" class="muted">Loading beneficiaries...</div>
    <div v-else-if="!beneficiaries.length" class="card"><p class="muted">No beneficiaries saved yet.</p></div>
    <div v-else class="cards">
      <article v-for="b in beneficiaries" :key="b.id" class="card">
        <h3>{{ b.name }}</h3>
        <p class="muted mono">RIB {{ b.rib }}</p>
        <p v-if="b.bank_name" class="muted">{{ b.bank_name }}</p>
        <div class="row">
          <button class="btn ghost" @click="edit(b)">Edit</button>
          <button class="btn danger" :disabled="deletingId === b.id" @click="remove(b)">
            {{ deletingId === b.id ? 'Deleting...' : 'Delete' }}
          </button>
        </div>
      </article>
    </div>
  </section>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { bank } from '../services/bank.js'
import { errorMessage } from '../services/errors.js'

const beneficiaries = ref([])
const loading = ref(true)
const saving = ref(false)
const deletingId = ref(null)
const editingId = ref(null)
const form = reactive({ name: '', rib: '', bank_name: '' })
const error = ref('')
const success = ref('')

async function load() {
  loading.value = true
  try { beneficiaries.value = await bank.beneficiaries() }
  catch (err) { error.value = errorMessage(err, 'Could not load beneficiaries') }
  finally { loading.value = false }
}
function reset() { editingId.value = null; form.name = ''; form.rib = ''; form.bank_name = '' }
function edit(b) { editingId.value = b.id; form.name = b.name; form.rib = b.rib; form.bank_name = b.bank_name || '' }
async function save() {
  saving.value = true; error.value = ''; success.value = ''
  const payload = { name: form.name, rib: form.rib, bank_name: form.bank_name || null }
  try {
    if (editingId.value) await bank.updateBeneficiary(editingId.value, payload)
    else await bank.createBeneficiary(payload)
    success.value = 'Beneficiary saved.'
    reset()
    await load()
  } catch (err) { error.value = errorMessage(err, 'Could not save beneficiary') }
  finally { saving.value = false }
}
async function remove(b) {
  if (!window.confirm(`Delete beneficiary ${b.name}?`)) return
  deletingId.value = b.id; error.value = ''; success.value = ''
  try {
    await bank.deleteBeneficiary(b.id)
    success.value = 'Beneficiary deleted.'
    if (editingId.value === b.id) reset()
    await load()
  } catch (err) { error.value = errorMessage(err, 'Could not delete beneficiary') }
  finally { deletingId.value = null }
}
onMounted(load)
</script>
