<script setup>
import { getMethodById } from '../utils/crypto.js'
import { clearHistory, removeHistoryEntry } from '../utils/storage.js'

defineProps({
  open: { type: Boolean, default: false },
  history: { type: Array, default: () => [] },
})

const emit = defineEmits(['close', 'update', 'apply'])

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
  if (confirm('Очистить всю историю операций?')) {
    clearHistory()
    emit('update', [])
  }
}

function onRemove(id) {
  emit('update', removeHistoryEntry(id))
}

function truncateSalt(s) {
  if (!s) return '—'
  return s.length > 20 ? s.slice(0, 20) + '…' : s
}

function fileLabel(entry) {
  return entry.fileName ?? entry.tableNames?.join(', ') ?? '—'
}

function handleApply(entry) {
  emit('apply', entry)
  emit('close')
}
</script>

<template>
  <Transition name="drawer">
    <div v-if="open" class="drawer-overlay" @click.self="emit('close')">
      <div class="drawer-panel card glass">
        <div class="drawer-header">
          <h2 class="card-title">
            <span class="title-icon">📋</span>
            История операций
          </h2>
          <div class="header-actions">
            <button v-if="history.length" class="btn-danger btn-sm" @click="onClear">Очистить всё</button>
            <button class="btn-icon" title="Закрыть" @click="emit('close')">✕</button>
          </div>
        </div>

        <p v-if="!history.length" class="empty">История пуста. Записи появятся после первого шифрования или расшифровки.</p>

        <ul v-else class="history-list">
          <li v-for="entry in history" :key="entry.id" class="history-item">
            <div class="history-top">
              <span class="history-date">{{ formatDate(entry.timestamp) }}</span>
              <span class="badge" :class="entry.mode === 'encode' ? 'badge-info' : 'badge-warning'">
                {{ entry.mode === 'encode' ? 'Шифрование' : 'Расшифровка' }}
              </span>
            </div>
            <p class="history-file">
              <span class="label">Файл:</span>
              <span class="file-name">{{ fileLabel(entry) }}</span>
            </p>
            <div class="history-meta">
              <span><span class="label">Метод:</span> {{ methodLabel(entry.method) }}</span>
              <span><span class="label">Salt:</span> <code>{{ truncateSalt(entry.salt) }}</code></span>
            </div>
            <div class="history-actions">
              <button class="btn-primary btn-sm" @click="handleApply(entry)">Применить параметры</button>
              <button class="btn-danger btn-sm" @click="onRemove(entry.id)">Удалить</button>
            </div>
          </li>
        </ul>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.drawer-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(2, 8, 23, 0.7);
  backdrop-filter: blur(4px);
  display: flex;
  justify-content: flex-end;
}

.drawer-panel {
  width: 100%;
  max-width: 440px;
  height: 100vh;
  border-radius: 0;
  border-left: 1px solid rgba(96, 165, 250, 0.25);
  display: flex;
  flex-direction: column;
  padding: 1.5rem;
  box-shadow: -8px 0 32px rgba(0, 0, 0, 0.5);
}

.drawer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.25rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid rgba(96, 165, 250, 0.15);
}

.drawer-header .card-title {
  margin-bottom: 0;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-icon {
  background: transparent;
  border: 1px solid rgba(96, 165, 250, 0.2);
  color: var(--text-muted);
  width: 32px;
  height: 32px;
  padding: 0;
  border-radius: 50%;
  font-size: 1rem;
}

.btn-icon:hover {
  background: rgba(96, 165, 250, 0.15);
  color: var(--text);
}

.btn-sm {
  padding: 0.35rem 0.75rem;
  font-size: 0.8rem;
}

.empty {
  color: var(--text-muted);
  font-size: 0.9rem;
  margin-top: 2rem;
  text-align: center;
}

.history-list {
  list-style: none;
  overflow-y: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding-right: 0.25rem;
}

.history-item {
  padding: 0.9rem;
  border: 1px solid rgba(96, 165, 250, 0.15);
  border-radius: var(--radius);
  background: rgba(10, 22, 45, 0.6);
  transition: all 0.2s;
}

.history-item:hover {
  border-color: var(--accent-light);
  background: rgba(15, 30, 60, 0.8);
}

.history-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.history-date {
  font-size: 0.78rem;
  color: var(--text-muted);
}

.history-file {
  font-size: 0.85rem;
  margin-bottom: 0.4rem;
}

.label {
  color: var(--text-muted);
  margin-right: 0.25rem;
}

.file-name {
  color: #93c5fd;
  font-weight: 500;
  word-break: break-all;
}

.history-meta {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  font-size: 0.8rem;
  margin-bottom: 0.75rem;
}

.history-meta code {
  font-family: 'Consolas', monospace;
  font-size: 0.78rem;
  color: #7dd3fc;
}

.history-actions {
  display: flex;
  gap: 0.5rem;
}

.drawer-enter-active,
.drawer-leave-active {
  transition: transform 0.25s ease, opacity 0.25s ease;
}

.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;
}

.drawer-enter-from .drawer-panel,
.drawer-leave-to .drawer-panel {
  transform: translateX(100%);
}
</style>
