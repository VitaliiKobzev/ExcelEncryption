<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import FileUpload from './components/FileUpload.vue'
import SaltManager from './components/SaltManager.vue'
import MethodSelector from './components/MethodSelector.vue'
import TableEditor from './components/TableEditor.vue'
import HistoryPanel from './components/HistoryPanel.vue'
import ProgressBar from './components/ProgressBar.vue'
import { transformTable, getMethodById } from './utils/crypto.js'
import { loadSalt, saveSalt, addHistoryEntry, loadHistory } from './utils/storage.js'
import { exportTableCsv } from './utils/fileParser.js'

const tables = ref([])
const processedTables = ref([])
const currentFileName = ref('')
const salt = ref('')
const methodId = ref('aes256')
const mode = ref('encode')
const selectedColumns = ref({})
const loading = ref(false)
const progress = ref(0)
const error = ref('')
const success = ref('')
const history = ref([])
const historyDrawerOpen = ref(false)

const method = computed(() => getMethodById(methodId.value))
const hasTables = computed(() => tables.value.length > 0)
const displayTables = computed(() =>
  processedTables.value.length > 0 ? processedTables.value : tables.value
)

const activeTableName = computed(() => tables.value[0]?.name ?? '')
const selectedColumnCount = computed(() => (selectedColumns.value[activeTableName.value] ?? []).length)

onMounted(() => {
  salt.value = loadSalt()
  history.value = loadHistory()
})

watch(salt, (val) => saveSalt(val))

function onFileLoaded(table) {
  tables.value = [table]
  processedTables.value = []
  currentFileName.value = table.fileName
  selectedColumns.value = { [table.name]: [] }
  error.value = ''
  success.value = `Загружен файл «${table.fileName}» — ${table.rows.length.toLocaleString('ru-RU')} строк`
}

function toggleColumn(tableName, column) {
  const cols = selectedColumns.value[tableName] ?? []
  const idx = cols.indexOf(column)
  if (idx >= 0) {
    selectedColumns.value[tableName] = cols.filter((c) => c !== column)
  } else {
    selectedColumns.value[tableName] = [...cols, column]
  }
}

function selectAllColumns(tableName) {
  const table = tables.value.find((t) => t.name === tableName)
  if (table) {
    selectedColumns.value[tableName] = [...table.columns]
  }
}

function clearColumns(tableName) {
  selectedColumns.value[tableName] = []
}

async function processTables() {
  error.value = ''
  success.value = ''
  progress.value = 0

  if (!salt.value.trim()) {
    error.value = 'Укажите или сгенерируйте salt перед обработкой.'
    return
  }

  const hasSelection = Object.values(selectedColumns.value).some((cols) => cols.length > 0)
  if (!hasSelection) {
    error.value = 'Выберите хотя бы один столбец для обработки.'
    return
  }

  if (mode.value === 'decode' && !method.value.reversible) {
    error.value = 'SHA-256 — односторонний хэш. Для расшифровки выберите AES, 3DES или Blowfish.'
    return
  }

  loading.value = true
  const startTime = performance.now()

  try {
    const result = []

    for (const table of tables.value) {
      const cols = selectedColumns.value[table.name] ?? []
      if (cols.length === 0) {
        result.push({ ...table, rows: table.rows.map((r) => ({ ...r })) })
        continue
      }

      const rows = await transformTable(
        table,
        cols,
        salt.value,
        methodId.value,
        mode.value,
        (p) => { progress.value = p }
      )
      result.push({ name: table.name, fileName: table.fileName, columns: table.columns, rows })
    }

    processedTables.value = result

    const elapsed = ((performance.now() - startTime) / 1000).toFixed(1)

    history.value = addHistoryEntry({
      fileName: currentFileName.value,
      salt: salt.value,
      method: methodId.value,
      mode: mode.value,
      columns: { ...selectedColumns.value },
    })

    success.value =
      mode.value === 'encode'
        ? `Шифрование завершено за ${elapsed} с.`
        : `Расшифровка завершена за ${elapsed} с.`
  } catch (e) {
    error.value = e.message ?? 'Ошибка при обработке файла.'
  } finally {
    loading.value = false
    progress.value = 0
  }
}

function resetProcessed() {
  processedTables.value = []
  success.value = ''
  error.value = ''
}

function downloadResult() {
  const data = displayTables.value
  if (data.length === 0) return
  const suffix = mode.value === 'encode' ? 'encrypted' : 'decrypted'
  const base = currentFileName.value.replace(/\.csv$/i, '') || 'data'
  exportTableCsv(data[0], `${base}_${suffix}.csv`)
}

function onHistoryUpdate(updated) {
  history.value = updated
}

function applyHistoryEntry(entry) {
  salt.value = entry.salt
  methodId.value = entry.method
  mode.value = entry.mode
  if (entry.columns) {
    selectedColumns.value = { ...entry.columns }
  }
  success.value = 'Параметры из истории применены. Загрузите CSV и нажмите запуск.'
}
</script>

<template>
  <div class="app">
    <div class="bg-gradient" aria-hidden="true" />

    <header class="header">
      <div class="header-inner">
        <div class="logo">
          <div class="logo-icon">
            <svg width="26" height="26" viewBox="0 0 28 28" fill="none">
              <rect x="3" y="3" width="9" height="9" rx="2" fill="currentColor" opacity="0.95" />
              <rect x="16" y="3" width="9" height="9" rx="2" fill="currentColor" opacity="0.65" />
              <rect x="3" y="16" width="9" height="9" rx="2" fill="currentColor" opacity="0.65" />
              <rect x="16" y="16" width="9" height="9" rx="2" fill="currentColor" opacity="0.95" />
            </svg>
          </div>
          <div>
            <h1>Excel Encryption</h1>
            <p>Безопасное шифрование столбцов CSV-таблиц локально в браузере</p>
          </div>
        </div>

        <button class="btn-secondary history-btn" @click="historyDrawerOpen = true">
          📋 История
          <span v-if="history.length" class="history-count">{{ history.length }}</span>
        </button>
      </div>
    </header>

    <main class="main">
      <Transition name="fade">
        <div v-if="error" class="alert alert-error">{{ error }}</div>
      </Transition>
      <Transition name="fade">
        <div v-if="success" class="alert alert-success">{{ success }}</div>
      </Transition>

      <ProgressBar v-if="loading" :progress="progress" />

      <!-- Top Controls Row -->
      <div class="controls-grid">
        <FileUpload :current-file-name="currentFileName" @loaded="onFileLoaded" />
        <SaltManager v-model="salt" />
        <MethodSelector v-model="methodId" v-model:mode="mode" />
      </div>

      <!-- Main Workspace -->
      <TableEditor
        v-if="hasTables"
        :tables="displayTables"
        :selected-columns="selectedColumns"
        :processed="processedTables.length > 0"
        @toggle-column="toggleColumn"
        @select-all="selectAllColumns"
        @clear-columns="clearColumns"
      />

      <!-- Action Bar -->
      <div v-if="hasTables" class="actions card glass">
        <div class="actions-status">
          <span class="status-item">
            Режим:
            <span class="badge" :class="mode === 'encode' ? 'badge-info' : 'badge-warning'">
              {{ mode === 'encode' ? '🔒 Шифрование' : '🔓 Расшифровка' }}
            </span>
          </span>
          <span class="status-item text-muted">
            Выбрано столбцов: <strong>{{ selectedColumnCount }}</strong>
          </span>
        </div>

        <div class="actions-buttons">
          <button
            class="btn-secondary"
            :disabled="processedTables.length === 0"
            @click="resetProcessed"
          >
            Сбросить результат
          </button>
          <button
            class="btn-success"
            :disabled="processedTables.length === 0"
            @click="downloadResult"
          >
            📥 Скачать CSV
          </button>
          <button
            class="btn-primary btn-cta"
            :disabled="loading || selectedColumnCount === 0"
            @click="processTables"
          >
            {{ loading ? 'Обработка…' : mode === 'encode' ? 'Зашифровать столбцы' : 'Расшифровать столбцы' }}
          </button>
        </div>
      </div>
    </main>

    <HistoryPanel
      :open="historyDrawerOpen"
      :history="history"
      @close="historyDrawerOpen = false"
      @update="onHistoryUpdate"
      @apply="applyHistoryEntry"
    />

    <footer class="footer">
      <p>Все операции выполняются строго локально в вашем браузере. Данные не передаются на сервер.</p>
    </footer>
  </div>
</template>

<style scoped>
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
}

.bg-gradient {
  position: fixed;
  inset: 0;
  z-index: 0;
  background: linear-gradient(
    -45deg,
    #020817,
    #0a1628,
    #0c2340,
    #0f2d5c,
    #0a1628,
    #061020
  );
  background-size: 400% 400%;
  animation: gradientShift 14s ease infinite;
}

@keyframes gradientShift {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

.header {
  position: relative;
  z-index: 1;
  background: rgba(10, 22, 40, 0.8);
  backdrop-filter: blur(16px);
  border-bottom: 1px solid rgba(96, 165, 250, 0.15);
  padding: 1rem 2rem;
}

.header-inner {
  max-width: 1600px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  display: flex;
  align-items: center;
  gap: 0.85rem;
}

.logo-icon {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  background: linear-gradient(135deg, #1d4ed8, #3b82f6, #60a5fa);
  background-size: 200% 200%;
  animation: gradientShift 6s ease infinite;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: 0 4px 18px rgba(37, 99, 235, 0.35);
}

.logo h1 {
  font-size: 1.35rem;
  font-weight: 700;
  background: linear-gradient(90deg, #e0f2fe, #93c5fd, #60a5fa);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  line-height: 1.2;
}

.logo p {
  font-size: 0.8rem;
  color: var(--text-muted);
}

.history-btn {
  position: relative;
}

.history-count {
  background: var(--accent);
  color: white;
  font-size: 0.72rem;
  font-weight: 600;
  padding: 0.1rem 0.45rem;
  border-radius: 999px;
  margin-left: 0.2rem;
}

.main {
  position: relative;
  z-index: 1;
  flex: 1;
  max-width: 1600px;
  margin: 0 auto;
  padding: 1.5rem 2rem;
  width: 100%;
}

.controls-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1.3fr;
  gap: 1rem;
  margin-bottom: 1rem;
}

.glass {
  background: rgba(15, 30, 60, 0.55) !important;
  backdrop-filter: blur(14px);
}

.actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 1.25rem;
  padding: 1rem 1.25rem;
}

.actions-status {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  font-size: 0.875rem;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.text-muted {
  color: var(--text-muted);
}

.text-muted strong {
  color: var(--text);
}

.actions-buttons {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.btn-cta {
  padding: 0.65rem 1.4rem;
  font-size: 0.92rem;
  font-weight: 600;
}

.footer {
  position: relative;
  z-index: 1;
  text-align: center;
  padding: 1.25rem;
  color: var(--text-muted);
  font-size: 0.78rem;
  border-top: 1px solid rgba(96, 165, 250, 0.1);
  background: rgba(6, 16, 32, 0.5);
}

@media (max-width: 1024px) {
  .controls-grid {
    grid-template-columns: 1fr;
  }

  .main {
    padding: 1rem;
  }

  .header {
    padding: 1rem;
  }
}
</style>
