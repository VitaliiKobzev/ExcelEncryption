<script setup>
import { computed } from 'vue'
import { CRYPTO_METHODS } from '../utils/crypto.js'

const methodId = defineModel({ type: String, default: 'aes256' })
const mode = defineModel('mode', { type: String, default: 'encode' })

const selected = computed(() => CRYPTO_METHODS.find((m) => m.id === methodId.value))
</script>

<template>
  <div class="card glass method-card">
    <h2 class="card-title">
      <span class="title-icon">🔐</span>
      Метод и режим
    </h2>

    <div class="control-row">
      <div class="control-group flex-1">
        <label class="field-label">Алгоритм</label>
        <select v-model="methodId" class="select-input">
          <option v-for="m in CRYPTO_METHODS" :key="m.id" :value="m.id">
            {{ m.label }}{{ m.reversible ? '' : ' (хэш)' }}{{ m.fast ? ' ⚡' : '' }}
          </option>
        </select>
      </div>

      <div class="control-group flex-1">
        <label class="field-label">Режим работы</label>
        <div class="mode-toggle">
          <button
            class="mode-btn"
            :class="{ 'mode-btn--active': mode === 'encode' }"
            @click="mode = 'encode'"
          >
            🔒 Шифрование
          </button>
          <button
            class="mode-btn"
            :class="{ 'mode-btn--active': mode === 'decode', 'mode-btn--disabled': !selected?.reversible }"
            :disabled="!selected?.reversible"
            @click="mode = 'decode'"
          >
            🔓 Расшифровка
          </button>
        </div>
      </div>
    </div>

    <p v-if="selected" class="method-desc">
      {{ selected.description }}
      <span v-if="selected.fast" class="fast-badge">⚡ Высокая скорость</span>
    </p>
  </div>
</template>

<style scoped>
.method-card {
  height: 100%;
}

.title-icon {
  margin-right: 0.35rem;
}

.control-row {
  display: flex;
  gap: 1rem;
  align-items: flex-start;
}

.flex-1 {
  flex: 1;
}

.field-label {
  display: block;
  font-size: 0.8rem;
  color: var(--text-muted);
  margin-bottom: 0.4rem;
  font-weight: 500;
}

.select-input {
  height: 38px;
}

.method-desc {
  font-size: 0.78rem;
  color: var(--text-muted);
  margin-top: 0.65rem;
  line-height: 1.4;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.fast-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.1rem 0.5rem;
  background: rgba(59, 130, 246, 0.2);
  color: #93c5fd;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 600;
  border: 1px solid rgba(59, 130, 246, 0.3);
}

.mode-toggle {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.4rem;
  height: 38px;
}

.mode-btn {
  background: rgba(10, 22, 45, 0.7);
  color: var(--text-muted);
  border: 1px solid rgba(96, 165, 250, 0.18);
  padding: 0.45rem 0.6rem;
  font-size: 0.8rem;
  transition: all 0.2s;
  border-radius: var(--radius);
}

.mode-btn--active {
  background: linear-gradient(135deg, rgba(37, 99, 235, 0.45), rgba(59, 130, 246, 0.3));
  border-color: var(--accent-light);
  color: var(--text);
  box-shadow: 0 0 10px rgba(59, 130, 246, 0.25);
  font-weight: 600;
}

.mode-btn--disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

@media (max-width: 640px) {
  .control-row {
    flex-direction: column;
    gap: 0.75rem;
  }
}
</style>
