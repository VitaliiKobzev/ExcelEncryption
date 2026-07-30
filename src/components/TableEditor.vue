<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  tables: { type: Array, required: true },
  selectedColumns: { type: Object, required: true },
  processed: { type: Boolean, default: false },
})

const emit = defineEmits(['toggle-column', 'select-all', 'clear-columns'])

const activeTab = ref(props.tables[0]?.name ?? '')

watch(
  () => props.tables,
  (newTables) => {
    if (newTables.length > 0 && !newTables.some((t) => t.name === activeTab.value)) {
      activeTab.value = newTables[0].name
    }
  },
  { immediate: true, deep: true }
)

const activeTable = computed(() => props.tables.find((t) => t.name === activeTab.value))
const previewRows = computed(() => (activeTable.value?.rows ?? []).slice(0, 10))

function formatCell(value) {
  const str = value == null ? '' : String(value)
  return str.length > 48 ? str.slice(0, 48) + '…' : str
}

function isSelected(tableName, col) {
  return (props.selectedColumns[tableName] ?? []).includes(col)
}

function isEncryptedCol(col) {
  return (props.selectedColumns[activeTab.value] ?? []).includes(col)
}
</script>

<template>
  <div class="card glass table-editor">
    <div class="editor-header">
      <h2 class="card-title">
        <span class="title-icon">📊</span>
        Столбцы
      </h2>
      <span v-if="processed" class="badge badge-success">Обработано</span>
      <span v-if="activeTable" class="row-count">
        {{ activeTable.rows.length.toLocaleString('ru-RU') }} строк
      </span>
    </div>

    <div v-if="activeTable" class="columns-panel">
      <div class="columns-header">
        <span>Выберите столбцы для шифрования (названия не меняются):</span>
        <div class="col-actions">
          <button class="btn-secondary btn-sm" @click="emit('select-all', activeTab)">Все</button>
          <button class="btn-secondary btn-sm" @click="emit('clear-columns', activeTab)">Сброс</button>
        </div>
      </div>
      <div class="columns-grid">
        <label
          v-for="col in activeTable.columns"
          :key="col"
          class="col-chip"
          :class="{ 'col-chip--selected': isSelected(activeTab, col) }"
        >
          <input
            type="checkbox"
            :checked="isSelected(activeTab, col)"
            @change="emit('toggle-column', activeTab, col)"
          />
          {{ col }}
        </label>
      </div>
    </div>

    <div v-if="activeTable" class="preview">
      <p class="preview-title">Предпросмотр (первые 10 строк)</p>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th v-for="col in activeTable.columns" :key="col" :class="{ 'col-encrypted': isEncryptedCol(col) }">
                {{ col }}
                <span v-if="isEncryptedCol(col)" class="lock-mark">🔒</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, i) in previewRows" :key="i">
              <td
                v-for="col in activeTable.columns"
                :key="col"
                :class="{ 'cell-encrypted': isEncryptedCol(col) }"
                :title="String(row[col] ?? '')"
              >
                {{ formatCell(row[col]) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="activeTable.rows.length > 10" class="more-rows">
        … и ещё {{ (activeTable.rows.length - 10).toLocaleString('ru-RU') }} строк
      </p>
    </div>
  </div>
</template>

<style scoped>
.title-icon {
  margin-right: 0.35rem;
}

.editor-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.5rem;
  flex-wrap: wrap;
}

.editor-header .card-title {
  margin-bottom: 0;
}

.row-count {
  margin-left: auto;
  font-size: 0.8rem;
  color: var(--text-muted);
}

.columns-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
  font-size: 0.85rem;
  color: var(--text-muted);
}

.col-actions {
  display: flex;
  gap: 0.4rem;
}

.btn-sm {
  padding: 0.3rem 0.6rem;
  font-size: 0.78rem;
}

.columns-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-bottom: 1rem;
}

.col-chip {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.35rem 0.65rem;
  background: rgba(10, 25, 50, 0.5);
  border: 1px solid rgba(96, 165, 250, 0.15);
  border-radius: 999px;
  font-size: 0.82rem;
  cursor: pointer;
  user-select: none;
  transition: all 0.15s;
}

.col-chip--selected {
  background: rgba(37, 99, 235, 0.25);
  border-color: var(--accent);
  box-shadow: 0 0 8px rgba(59, 130, 246, 0.15);
}

.col-chip input {
  width: auto;
  accent-color: var(--accent);
}

.preview-title {
  font-size: 0.85rem;
  color: var(--text-muted);
  margin-bottom: 0.5rem;
}

.table-wrap {
  overflow-x: auto;
  border: 1px solid rgba(96, 165, 250, 0.12);
  border-radius: var(--radius);
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.8rem;
}

th,
td {
  padding: 0.5rem 0.75rem;
  text-align: left;
  border-bottom: 1px solid rgba(96, 165, 250, 0.08);
  white-space: nowrap;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
}

th {
  background: rgba(15, 35, 70, 0.8);
  font-weight: 600;
}

.col-encrypted {
  color: #93c5fd;
}

.lock-mark {
  margin-left: 0.2rem;
  font-size: 0.65rem;
}

.cell-encrypted {
  font-family: 'Consolas', monospace;
  font-size: 0.75rem;
  color: #7dd3fc;
}

.more-rows {
  margin-top: 0.5rem;
  font-size: 0.78rem;
  color: var(--text-muted);
}
</style>
