<script setup>
import { generateSalt } from '../utils/crypto.js'

const salt = defineModel({ type: String, default: '' })

function generate() {
  salt.value = generateSalt()
}

function copy() {
  if (!salt.value) return
  navigator.clipboard.writeText(salt.value)
}
</script>

<template>
  <div class="card glass">
    <h2 class="card-title">
      <span class="title-icon">🧂</span>
      Salt
    </h2>
    <p class="desc">
      Salt участвует в шифровании и сохраняется в localStorage — не теряется при перезагрузке.
    </p>
    <div class="salt-row">
      <input v-model="salt" type="text" placeholder="Введите или сгенерируйте salt…" spellcheck="false" />
      <button class="btn-icon" title="Сгенерировать" @click="generate">🎲</button>
      <button class="btn-icon" title="Копировать" :disabled="!salt" @click="copy">📋</button>
    </div>
    <p class="hint">Без того же salt расшифровка невозможна. Сохраните salt отдельно.</p>
  </div>
</template>

<style scoped>
.title-icon {
  margin-right: 0.35rem;
}

.desc {
  font-size: 0.85rem;
  color: var(--text-muted);
  margin-bottom: 0.75rem;
}

.salt-row {
  display: flex;
  gap: 0.5rem;
}

.salt-row input {
  flex: 1;
  font-family: 'Consolas', 'Courier New', monospace;
  font-size: 0.8rem;
  background: rgba(10, 25, 50, 0.6);
  border-color: rgba(96, 165, 250, 0.2);
}

.btn-icon {
  padding: 0.6rem 0.8rem;
  flex-shrink: 0;
  background: rgba(20, 45, 85, 0.6);
  border: 1px solid rgba(96, 165, 250, 0.2);
  color: var(--text);
}

.btn-icon:hover:not(:disabled) {
  background: rgba(37, 99, 235, 0.3);
  border-color: var(--accent);
}

.hint {
  margin-top: 0.75rem;
  font-size: 0.78rem;
  color: var(--warning);
}
</style>
