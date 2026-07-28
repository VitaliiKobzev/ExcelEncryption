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

const method = computed(() => getMethodById(methodId.value))
const hasTables = computed(() => tables.value.length > 0)
const displayTables = computed(() =>
  processedTables.value.length > 0 ? processedTables.value : tables.value
)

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
    error.value = 'Выберите хотя бы один столбец для шифрования.'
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
  success.value = 'Параметры из истории применены. Загрузите CSV и нажмите «Зашифровать».'
}
</script>

<template>
  <div class="app">
    <div class="bg-gradient" aria-hidden="true" />

    <header class="header">
      <div class="header-inner">
        <div class="logo">
          <div class="logo-icon">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <rect x="3" y="3" width="9" height="9" rx="2" fill="currentColor" opacity="0.9" />
              <rect x="16" y="3" width="9" height="9" rx="2" fill="currentColor" opacity="0.6" />
              <rect x="3" y="16" width="9" height="9" rx="2" fill="currentColor" opacity="0.6" />
              <rect x="16" y="16" width="9" height="9" rx="2" fill="currentColor" opacity="0.9" />
            </svg>
          </div>
          <div>
            <h1>Excel Encryption</h1>
            <p>Шифрование столбцов CSV-таблиц локально в браузере</p>
          </div>
        </div>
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

      <div class="grid grid-2">
        <div class="column">
          <FileUpload @loaded="onFileLoaded" />
          <SaltManager v-model="salt" />
          <MethodSelector v-model="methodId" v-model:mode="mode" />
        </div>
        <div class="column">
          <HistoryPanel
            :history="history"
            @update="onHistoryUpdate"
            @apply="applyHistoryEntry"
          />
        </div>
      </div>

      <TableEditor
        v-if="hasTables"
        :tables="displayTables"
        :selected-columns="selectedColumns"
        :processed="processedTables.length > 0"
        @toggle-column="toggleColumn"
        @select-all="selectAllColumns"
        @clear-columns="clearColumns"
      />

      <div v-if="hasTables" class="actions card glass">
        <div class="actions-left">
          <span class="mode-label">
            Режим:
            <span class="badge" :class="mode === 'encode' ? 'badge-info' : 'badge-warning'">
              {{ mode === 'encode' ? 'Шифрование' : 'Расшифровка' }}
            </span>
          </span>
          <span v-if="method.fast" class="hint hint-fast">⚡ {{ method.label }} — быстрый метод для больших файлов</span>
          <span v-else-if="method.reversible" class="hint">Метод поддерживает обратное преобразование</span>
        </div>
        <div class="actions-right">
          <button class="btn-secondary" :disabled="processedTables.length === 0" @click="resetProcessed">
            Сбросить результат
          </button>
          <button class="btn-success" :disabled="processedTables.length === 0" @click="downloadResult">
            Скачать CSV
          </button>
          <button class="btn-primary" :disabled="loading" @click="processTables">
            {{ loading ? 'Обработка…' : mode === 'encode' ? 'Зашифровать' : 'Расшифровать' }}
          </button>
        </div>
      </div>
    </main>

    <footer class="footer">
      <p>CSV обрабатывается значительно быстрее Excel-форматов. Все данные остаются на вашем устройстве.</p>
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
  background: rgba(10, 22, 40, 0.75);
  backdrop-filter: blur(16px);
  border-bottom: 1px solid rgba(96, 165, 250, 0.15);
  padding: 1.5rem 1.5rem;
}

.header-inner {
  max-width: 1200px;
  margin: 0 auto;
}

.logo {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.logo-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: linear-gradient(135deg, #1d4ed8, #3b82f6, #60a5fa);
  background-size: 200% 200%;
  animation: gradientShift 6s ease infinite;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: 0 4px 20px rgba(37, 99, 235, 0.4);
}

.logo h1 {
  font-size: 1.5rem;
  font-weight: 700;
  background: linear-gradient(90deg, #e0f2fe, #93c5fd, #60a5fa);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.logo p {
  font-size: 0.85rem;
  color: var(--text-muted);
}

.main {
  position: relative;
  z-index: 1;
  flex: 1;
  max-width: 1200px;
  margin: 0 auto;
  padding: 1.5rem;
  width: 100%;
}

.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.25rem;
  margin-bottom: 1.25rem;
}

.column {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.glass {
  background: rgba(15, 35, 70, 0.55) !important;
  backdrop-filter: blur(12px);
}

.actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 1.25rem;
}

.actions-left {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.mode-label {
  font-size: 0.9rem;
}

.hint {
  font-size: 0.8rem;
  color: var(--text-muted);
}

.hint-fast {
  color: #93c5fd;
}

.actions-right {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.footer {
  position: relative;
  z-index: 1;
  text-align: center;
  padding: 1.5rem;
  color: var(--text-muted);
  font-size: 0.8rem;
  border-top: 1px solid rgba(96, 165, 250, 0.1);
  background: rgba(6, 16, 32, 0.5);
}
</style>
