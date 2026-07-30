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
const previewRows = computed(() => (activeTable.value?.rows ?? []).slice(0, 15))

const selectedCount = computed(() => (props.selectedColumns[activeTab.value] ?? []).length)

function formatCell(value) {
  const str = value == null ? '' : String(value)
  return str.length > 60 ? str.slice(0, 60) + '…' : str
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
      <div class="title-group">
        <h2 class="card-title">
          <span class="title-icon">📊</span>
          Данные таблицы
        </h2>
        <span v-if="processed" class="badge badge-success">✓ Обработано</span>
        <span v-if="selectedCount > 0" class="badge badge-info">
          Выбрано столбцов: {{ selectedCount }} из {{ activeTable?.columns.length }}
        </span>
      </div>
      <span v-if="activeTable" class="row-count">
        Всего строк: <strong>{{ activeTable.rows.length.toLocaleString('ru-RU') }}</strong>
      </span>
    </div>

    <div v-if="activeTable" class="columns-panel">
      <div class="columns-header">
        <span class="section-label">Выберите столбцы для обработки:</span>
        <div class="col-actions">
          <button class="btn-secondary btn-sm" @click="emit('select-all', activeTab)">Выбрать все</button>
          <button class="btn-secondary btn-sm" @click="emit('clear-columns', activeTab)">Сбросить выбор</button>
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
          <span class="col-name">{{ col }}</span>
          <span v-if="isSelected(activeTab, col)" class="chip-lock">🔒</span>
        </label>
      </div>
    </div>

    <div v-if="activeTable" class="preview">
      <div class="preview-header">
        <span class="preview-title">Предпросмотр данных (первые {{ previewRows.length }} строк)</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th v-for="col in activeTable.columns" :key="col" :class="{ 'col-encrypted': isEncryptedCol(col) }">
                <div class="th-content">
                  <span>{{ col }}</span>
                  <span v-if="isEncryptedCol(col)" class="lock-mark" title="Столбец выбран для обработки">🔒</span>
                </div>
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
      <div v-if="activeTable.rows.length > previewRows.length" class="more-rows">
        Показано {{ previewRows.length }} из {{ activeTable.rows.length.toLocaleString('ru-RU') }} строк
      </div>
    </div>
  </div>
</template>

<style scoped>
.table-editor {
  margin-top: 1rem;
}

.title-icon {
  margin-right: 0.35rem;
}

.editor-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid rgba(96, 165, 250, 0.12);
}

.title-group {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  flex-wrap: wrap;
}

.editor-header .card-title {
  margin-bottom: 0;
}

.row-count {
  font-size: 0.85rem;
  color: var(--text-muted);
}

.row-count strong {
  color: var(--text);
}

.columns-panel {
  margin-bottom: 1.25rem;
}

.columns-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 0.65rem;
}

.section-label {
  font-size: 0.85rem;
  color: var(--text-muted);
  font-weight: 500;
}

.col-actions {
  display: flex;
  gap: 0.4rem;
}

.btn-sm {
  padding: 0.28rem 0.65rem;
  font-size: 0.78rem;
}

.columns-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.col-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.35rem 0.75rem;
  background: rgba(10, 22, 45, 0.6);
  border: 1px solid rgba(96, 165, 250, 0.16);
  border-radius: 999px;
  font-size: 0.82rem;
  cursor: pointer;
  user-select: none;
  transition: all 0.18s ease;
}

.col-chip:hover {
  border-color: rgba(96, 165, 250, 0.35);
  background: rgba(15, 30, 60, 0.8);
}

.col-chip--selected {
  background: rgba(37, 99, 235, 0.25);
  border-color: var(--accent-light);
  box-shadow: 0 0 10px rgba(59, 130, 246, 0.2);
  color: #f0f9ff;
}

.col-chip input {
  width: auto;
  accent-color: var(--accent-light);
}

.chip-lock {
  font-size: 0.75rem;
}

.preview-header {
  margin-bottom: 0.5rem;
}

.preview-title {
  font-size: 0.83rem;
  color: var(--text-muted);
  font-weight: 500;
}

.table-wrap {
  overflow-x: auto;
  max-height: 420px;
  overflow-y: auto;
  border: 1px solid rgba(96, 165, 250, 0.16);
  border-radius: var(--radius);
  background: rgba(8, 16, 32, 0.5);
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.82rem;
}

th,
td {
  padding: 0.55rem 0.85rem;
  text-align: left;
  border-bottom: 1px solid rgba(96, 165, 250, 0.08);
  white-space: nowrap;
  max-width: 260px;
  overflow: hidden;
  text-overflow: ellipsis;
}

th {
  background: rgba(15, 30, 60, 0.95);
  position: sticky;
  top: 0;
  z-index: 2;
  font-weight: 600;
  backdrop-filter: blur(8px);
}

.th-content {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.col-encrypted {
  color: #93c5fd;
}

.lock-mark {
  font-size: 0.75rem;
}

.cell-encrypted {
  font-family: 'Consolas', monospace;
  font-size: 0.78rem;
  color: #7dd3fc;
}

.more-rows {
  margin-top: 0.5rem;
  font-size: 0.78rem;
  color: var(--text-muted);
  text-align: right;
}
</style>
