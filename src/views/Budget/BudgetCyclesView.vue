<template>
  <main class="space-y-6">
    <header class="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div><h1 class="text-2xl font-bold text-slate-800">دوره‌های بودجه‌ریزی</h1><p class="mt-1 text-sm text-slate-500">تعریف سال مالی و بازکردن چرخه تهیه بودجه</p></div>
      <button v-if="can('budget.cycles.create')" class="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700" @click="showForm = !showForm">{{ showForm ? 'بستن فرم' : 'ایجاد دوره' }}</button>
    </header>
    <form v-if="showForm" class="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-3" @submit.prevent="createCycle">
      <label class="space-y-1 text-sm font-medium text-slate-700"><span>عنوان دوره</span><input v-model.trim="form.name" required maxlength="150" class="w-full rounded-lg border border-slate-300 px-3 py-2" placeholder="بودجه سالانه شرکت" /></label>
      <label class="space-y-1 text-sm font-medium text-slate-700"><span>سال مالی</span><input v-model.trim="form.fiscal_year" required maxlength="10" class="w-full rounded-lg border border-slate-300 px-3 py-2" placeholder="۱۴۰۶" /></label>
      <div class="flex items-end"><button :disabled="saving" class="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{{ saving ? 'در حال ثبت…' : 'ثبت دوره' }}</button></div>
    </form>
    <p v-if="error" class="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{{ error }}</p>
    <section class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div v-if="loading" class="p-10 text-center text-slate-500">در حال دریافت اطلاعات…</div>
      <div v-else-if="!cycles.length" class="p-10 text-center text-slate-500">هنوز دوره بودجه‌ای تعریف نشده است.</div>
      <div v-else class="overflow-x-auto"><table class="w-full text-right text-sm">
        <thead class="bg-slate-50 text-slate-600"><tr><th class="px-5 py-3">عنوان دوره</th><th class="px-5 py-3">سال مالی</th><th class="px-5 py-3">وضعیت</th><th class="px-5 py-3">تاریخ ایجاد</th><th class="px-5 py-3">عملیات</th></tr></thead>
        <tbody class="divide-y divide-slate-100"><tr v-for="cycle in cycles" :key="cycle.id" class="hover:bg-slate-50">
          <td class="px-5 py-4 font-medium text-slate-800">{{ cycle.name }}</td><td class="px-5 py-4">{{ cycle.fiscal_year }}</td>
          <td class="px-5 py-4"><span class="rounded-full px-3 py-1 text-xs font-medium" :class="statusClass(cycle.status)">{{ statusLabel(cycle.status) }}</span></td>
          <td class="px-5 py-4 text-slate-500">{{ formatDate(cycle.created_at) }}</td><td class="px-5 py-4">
            <button v-if="can('budget.cycles.update') && cycle.status !== 'closed'" class="ml-3 text-indigo-600 hover:text-indigo-800" @click="toggleStatus(cycle)">{{ cycle.status === 'open' ? 'بستن دوره' : 'بازکردن دوره' }}</button>
            <button v-if="can('budget.cycles.delete') && cycle.status === 'draft'" class="text-rose-600 hover:text-rose-800" @click="removeCycle(cycle)">حذف</button>
          </td>
        </tr></tbody>
      </table></div>
    </section>
  </main>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import budgetService from '@/services/budgetService'

const auth = useAuthStore()
const can = (permission) => auth.can(permission)
const cycles = ref([])
const loading = ref(true)
const saving = ref(false)
const showForm = ref(false)
const error = ref('')
const form = reactive({ name: '', fiscal_year: '' })

async function loadCycles() {
  loading.value = true
  error.value = ''
  try { cycles.value = await budgetService.getCycles() }
  catch { error.value = 'دریافت دوره‌های بودجه با خطا مواجه شد.' }
  finally { loading.value = false }
}
async function createCycle() {
  saving.value = true
  error.value = ''
  try { await budgetService.createCycle(form); form.name = ''; form.fiscal_year = ''; showForm.value = false; await loadCycles() }
  catch (e) { error.value = e.response?.data?.message || 'ثبت دوره انجام نشد.' }
  finally { saving.value = false }
}
async function toggleStatus(cycle) {
  const status = cycle.status === 'open' ? 'closed' : 'open'
  try { await budgetService.updateCycle(cycle.id, { status }); await loadCycles() }
  catch (e) { error.value = e.response?.data?.message || 'تغییر وضعیت دوره انجام نشد.' }
}
async function removeCycle(cycle) {
  if (!window.confirm(`دوره «${cycle.name}» حذف شود؟`)) return
  try { await budgetService.deleteCycle(cycle.id); await loadCycles() }
  catch (e) { error.value = e.response?.data?.message || 'حذف دوره انجام نشد.' }
}
const statusLabels = { draft: 'پیش‌نویس', open: 'باز', closed: 'بسته' }
const statusLabel = (status) => statusLabels[status] || status
const statusClass = (status) => ({ draft: 'bg-slate-100 text-slate-700', open: 'bg-emerald-100 text-emerald-700', closed: 'bg-amber-100 text-amber-800' }[status] || '')
const formatDate = (value) => value ? new Intl.DateTimeFormat('fa-IR').format(new Date(value)) : '—'
onMounted(loadCycles)
</script>
