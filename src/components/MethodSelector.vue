<script setup>
import { computed } from 'vue'
import { CRYPTO_METHODS } from '../utils/crypto.js'

const methodId = defineModel({ type: String, default: 'aes256' })
const mode = defineModel('mode', { type: String, default: 'encode' })

const selected = computed(() => CRYPTO_METHODS.find((m) => m.id === methodId.value))
</script>

<template>
  <div class="card glass">
    <h2 class="card-title">
      <span class="title-icon">🔐</span>
      Метод шифрования
    </h2>

    <label class="field-label">Алгоритм</label>
    <select v-model="methodId">
      <option v-for="m in CRYPTO_METHODS" :key="m.id" :value="m.id">
        {{ m.label }}{{ m.reversible ? '' : ' (хэш)' }}{{ m.fast ? ' ⚡' : '' }}
      </option>
    </select>

    <p v-if="selected" class="method-desc">
      {{ selected.description }}
      <span v-if="selected.fast" class="fast-badge">Быстрый</span>
    </p>

    <label class="field-label">Режим</label>
    <div class="mode-toggle">
      <button
        class="mode-btn"
        :class="{ 'mode-btn--active': mode === 'encode' }"
        @click="mode = 'encode'"
      >
        Зашифровать
      </button>
      <button
        class="mode-btn"
        :class="{ 'mode-btn--active': mode === 'decode', 'mode-btn--disabled': !selected?.reversible }"
        :disabled="!selected?.reversible"
        @click="mode = 'decode'"
      >
        Расшифровать
      </button>
    </div>
    <p v-if="!selected?.reversible && mode === 'decode'" class="warn">
      SHA-256 нельзя расшифровать. Выберите AES, 3DES или Blowfish.
    </p>
  </div>
</template>

<style scoped>
.title-icon {
  margin-right: 0.35rem;
}

.field-label {
  display: block;
  font-size: 0.85rem;
  color: var(--text-muted);
  margin: 0.75rem 0 0.4rem;
}

.field-label:first-of-type {
  margin-top: 0;
}

.method-desc {
  font-size: 0.8rem;
  color: var(--text-muted);
  margin-top: 0.5rem;
  line-height: 1.5;
}

.fast-badge {
  display: inline-block;
  margin-left: 0.4rem;
  padding: 0.1rem 0.45rem;
  background: rgba(96, 165, 250, 0.2);
  color: #93c5fd;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 600;
}

.mode-toggle {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
}

.mode-btn {
  background: rgba(20, 45, 85, 0.6);
  color: var(--text-muted);
  border: 1px solid rgba(96, 165, 250, 0.15);
  padding: 0.65rem;
  font-size: 0.82rem;
  transition: all 0.2s;
}

.mode-btn--active {
  background: linear-gradient(135deg, rgba(29, 78, 216, 0.4), rgba(59, 130, 246, 0.3));
  border-color: var(--accent);
  color: var(--text);
  box-shadow: 0 0 12px rgba(59, 130, 246, 0.2);
}

.mode-btn--disabled {
  opacity: 0.4;
}

.warn {
  margin-top: 0.5rem;
  font-size: 0.78rem;
  color: var(--warning);
}
</style>
