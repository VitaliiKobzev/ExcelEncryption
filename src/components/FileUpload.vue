<script setup>
import { ref } from 'vue'
import { parseCsvFile } from '../utils/fileParser.js'

const emit = defineEmits(['loaded'])

const dragOver = ref(false)
const loading = ref(false)

async function handleFiles(files) {
  if (!files?.length) return
  const file = files[0]

  if (!file.name.toLowerCase().endsWith('.csv')) {
    alert('Поддерживаются только CSV-файлы (.csv). Конвертируйте Excel в CSV для быстрой обработки.')
    return
  }

  loading.value = true
  try {
    const table = await parseCsvFile(file)
    emit('loaded', table)
  } catch (e) {
    alert(e.message)
  } finally {
    loading.value = false
  }
}

function onDrop(e) {
  dragOver.value = false
  handleFiles(e.dataTransfer.files)
}

function onInput(e) {
  handleFiles(e.target.files)
  e.target.value = ''
}
</script>

<template>
  <div class="card glass upload-card">
    <h2 class="card-title">
      <span class="title-icon">📄</span>
      Загрузка CSV
    </h2>
    <p class="csv-note">
      <strong>CSV обрабатывается в разы быстрее</strong> Excel-файлов (.xlsx/.xls).
      Для больших таблиц (60k+ строк) сохраните данные как CSV в Excel: «Файл → Сохранить как → CSV».
    </p>
    <div
      class="dropzone"
      :class="{ 'dropzone--active': dragOver, 'dropzone--loading': loading }"
      @dragover.prevent="dragOver = true"
      @dragleave.prevent="dragOver = false"
      @drop.prevent="onDrop"
    >
      <div class="dropzone-icon">
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
          <path d="M20 28V12M20 12L14 18M20 12L26 18" stroke="url(#grad)" stroke-width="2.5" stroke-linecap="round" />
          <path d="M8 28V32C8 33.1 8.9 34 10 34H30C31.1 34 32 33.1 32 32V28" stroke="#60a5fa" stroke-width="2" stroke-linecap="round" />
          <defs>
            <linearGradient id="grad" x1="14" y1="12" x2="26" y2="28">
              <stop stop-color="#3b82f6" />
              <stop offset="1" stop-color="#60a5fa" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      <p v-if="loading" class="loading-text">Чтение CSV…</p>
      <template v-else>
        <p>Перетащите CSV сюда или</p>
        <label class="file-label">
          выберите файл
          <input type="file" accept=".csv,text/csv" @change="onInput" />
        </label>
      </template>
      <span class="formats">Только .csv</span>
    </div>
  </div>
</template>

<style scoped>
.upload-card {
  margin-bottom: 0;
}

.title-icon {
  margin-right: 0.35rem;
}

.csv-note {
  font-size: 0.82rem;
  color: var(--text-muted);
  margin: -0.5rem 0 1rem;
  padding: 0.65rem 0.85rem;
  background: rgba(37, 99, 235, 0.12);
  border-left: 3px solid var(--accent);
  border-radius: 0 var(--radius) var(--radius) 0;
  line-height: 1.5;
}

.csv-note strong {
  color: #93c5fd;
}

.dropzone {
  border: 2px dashed rgba(96, 165, 250, 0.3);
  border-radius: var(--radius);
  padding: 2rem;
  text-align: center;
  transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
  cursor: pointer;
}

.dropzone--active {
  border-color: var(--accent-light);
  background: rgba(37, 99, 235, 0.1);
  box-shadow: 0 0 24px rgba(59, 130, 246, 0.15);
}

.dropzone--loading {
  opacity: 0.7;
}

.dropzone-icon {
  margin-bottom: 0.5rem;
}

.dropzone p,
.loading-text {
  margin: 0.5rem 0;
  color: var(--text-muted);
}

.file-label {
  color: var(--accent-light);
  cursor: pointer;
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.file-label input {
  display: none;
}

.formats {
  display: block;
  margin-top: 0.75rem;
  font-size: 0.75rem;
  color: var(--text-muted);
  opacity: 0.7;
}
</style>
