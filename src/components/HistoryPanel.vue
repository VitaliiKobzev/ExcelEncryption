<script setup>
import { getMethodById } from '../utils/crypto.js'
import { clearHistory, removeHistoryEntry } from '../utils/storage.js'

defineProps({
  history: { type: Array, default: () => [] },
})

const emit = defineEmits(['update', 'apply'])

function formatDate(iso) {
  return new Date(iso).toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function methodLabel(id) {
  return getMethodById(id).label
}

function onClear() {
  if (confirm('Очистить всю историю?')) {
    clearHistory()
    emit('update', [])
  }
}

function onRemove(id) {
  emit('update', removeHistoryEntry(id))
}

function truncateSalt(s) {
  if (!s) return '—'
  return s.length > 16 ? s.slice(0, 16) + '…' : s
}

function fileLabel(entry) {
  return entry.fileName ?? entry.tableNames?.join(', ') ?? '—'
}
</script>

<template>
  <div class="card glass history-panel">
    <div class="history-header">
      <h2 class="card-title">
        <span class="title-icon">📋</span>
        История
      </h2>
      <button v-if="history.length" class="btn-secondary btn-sm" @click="onClear">Очистить</button>
    </div>

    <p v-if="!history.length" class="empty">История пуста. После шифрования записи появятся здесь.</p>

    <ul v-else class="history-list">
      <li v-for="entry in history" :key="entry.id" class="history-item">
        <div class="history-top">
          <span class="history-date">{{ formatDate(entry.timestamp) }}</span>
          <span class="badge" :class="entry.mode === 'encode' ? 'badge-info' : 'badge-warning'">
            {{ entry.mode === 'encode' ? 'Шифр.' : 'Расш.' }}
          </span>
        </div>
        <p class="history-file">
          <strong>Файл:</strong>
          <span class="file-name">{{ fileLabel(entry) }}</span>
        </p>
        <p class="history-meta">
          <span><strong>Метод:</strong> {{ methodLabel(entry.method) }}</span>
          <span><strong>Salt:</strong> <code>{{ truncateSalt(entry.salt) }}</code></span>
        </p>
        <div class="history-actions">
          <button class="btn-secondary btn-sm" @click="emit('apply', entry)">Применить</button>
          <button class="btn-secondary btn-sm" @click="onRemove(entry.id)">Удалить</button>
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.history-panel {
  max-height: 420px;
  display: flex;
  flex-direction: column;
}

.title-icon {
  margin-right: 0.35rem;
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.history-header .card-title {
  margin-bottom: 0;
}

.btn-sm {
  padding: 0.3rem 0.6rem;
  font-size: 0.78rem;
}

.empty {
  color: var(--text-muted);
  font-size: 0.85rem;
}

.history-list {
  list-style: none;
  overflow-y: auto;
  flex: 1;
  margin-top: 0.5rem;
}

.history-item {
  padding: 0.75rem;
  border: 1px solid rgba(96, 165, 250, 0.12);
  border-radius: var(--radius);
  margin-bottom: 0.5rem;
  background: rgba(10, 25, 50, 0.5);
  transition: border-color 0.2s;
}

.history-item:hover {
  border-color: rgba(96, 165, 250, 0.3);
}

.history-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.35rem;
}

.history-date {
  font-size: 0.78rem;
  color: var(--text-muted);
}

.history-file,
.history-meta {
  font-size: 0.82rem;
  margin-bottom: 0.25rem;
}

.file-name {
  color: #93c5fd;
  word-break: break-all;
}

.history-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  color: var(--text-muted);
}

.history-meta code {
  font-family: 'Consolas', monospace;
  font-size: 0.75rem;
  color: var(--text);
}

.history-actions {
  display: flex;
  gap: 0.4rem;
  margin-top: 0.5rem;
}
</style>
