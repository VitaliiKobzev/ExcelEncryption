<script setup>
import { ref } from 'vue'
import { parseCsvFile } from '../utils/fileParser.js'

defineProps({
  currentFileName: { type: String, default: '' },
})

const emit = defineEmits(['loaded'])

const dragOver = ref(false)
const loading = ref(false)

async function handleFiles(files) {
  if (!files?.length) return
  const file = files[0]

  if (!file.name.toLowerCase().endsWith('.csv')) {
    alert('Поддерживаются только CSV-файлы (.csv).')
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
      CSV-файл
    </h2>

    <div
      class="dropzone"
      :class="{ 'dropzone--active': dragOver, 'dropzone--loading': loading, 'dropzone--loaded': !!currentFileName }"
      @dragover.prevent="dragOver = true"
      @dragleave.prevent="dragOver = false"
      @drop.prevent="onDrop"
    >
      <div class="dropzone-content">
        <div class="dropzone-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M12 16V8M12 8L8 12M12 8L16 12" stroke="#60a5fa" stroke-width="2" stroke-linecap="round" />
            <path d="M4 16V18C4 19.1 4.9 20 6 20H18C19.1 20 20 19.1 20 18V16" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" />
          </svg>
        </div>

        <p v-if="loading" class="text">Чтение файла…</p>
        <div v-else-if="currentFileName" class="loaded-info">
          <span class="file-badge">📁 {{ currentFileName }}</span>
          <label class="file-label">
            Заменить
            <input type="file" accept=".csv,text/csv" @change="onInput" />
          </label>
        </div>
        <div v-else class="prompt-info">
          <span class="text">Перетащите CSV сюда или </span>
          <label class="file-label">
            выберите файл
            <input type="file" accept=".csv,text/csv" @change="onInput" />
          </label>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.upload-card {
  height: 100%;
}

.title-icon {
  margin-right: 0.35rem;
}

.dropzone {
  border: 1px dashed rgba(96, 165, 250, 0.25);
  border-radius: var(--radius);
  padding: 0.75rem 1rem;
  background: rgba(10, 22, 45, 0.5);
  transition: all 0.2s ease;
}

.dropzone--active {
  border-color: var(--accent-light);
  background: rgba(37, 99, 235, 0.15);
  box-shadow: 0 0 16px rgba(59, 130, 246, 0.2);
}

.dropzone--loaded {
  border-style: solid;
  border-color: rgba(96, 165, 250, 0.3);
}

.dropzone-content {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.dropzone-icon {
  width: 38px;
  height: 38px;
  border-radius: 8px;
  background: rgba(37, 99, 235, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.text {
  font-size: 0.82rem;
  color: var(--text-muted);
}

.loaded-info,
.prompt-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  font-size: 0.82rem;
}

.file-badge {
  color: #93c5fd;
  font-weight: 500;
  background: rgba(59, 130, 246, 0.15);
  padding: 0.2rem 0.6rem;
  border-radius: 6px;
  word-break: break-all;
}

.file-label {
  color: var(--accent-light);
  cursor: pointer;
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 3px;
  font-size: 0.82rem;
}

.file-label input {
  display: none;
}
</style>
