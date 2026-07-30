<script setup>
import { ref } from 'vue'
import { generateSalt } from '../utils/crypto.js'

const salt = defineModel({ type: String, default: '' })
const copied = ref(false)

function generate() {
  salt.value = generateSalt()
}

function copy() {
  if (!salt.value) return
  navigator.clipboard.writeText(salt.value)
  copied.value = true
  setTimeout(() => { copied.value = false }, 1800)
}
</script>

<template>
  <div class="card glass salt-card">
    <h2 class="card-title">
      <span class="title-icon">🔑</span>
      Ключ Salt
    </h2>

    <div class="salt-input-group">
      <input
        v-model="salt"
        type="text"
        placeholder="Укажите или сгенерируйте salt…"
        spellcheck="false"
        class="salt-input"
      />
      <div class="salt-actions">
        <button class="btn-secondary btn-icon" title="Сгенерировать случайный salt" @click="generate">
          🎲
        </button>
        <button
          class="btn-secondary btn-icon"
          :title="copied ? 'Скопировано!' : 'Копировать salt'"
          :disabled="!salt"
          @click="copy"
        >
          {{ copied ? '✅' : '📋' }}
        </button>
      </div>
    </div>

    <p class="salt-note">
      ⚠️ Salt сохраняется в браузере. Запишите его, если вам потребуется расшифровать файл позже.
    </p>
  </div>
</template>

<style scoped>
.salt-card {
  height: 100%;
}

.title-icon {
  margin-right: 0.35rem;
}

.salt-input-group {
  display: flex;
  gap: 0.4rem;
  align-items: center;
}

.salt-input {
  flex: 1;
  font-family: 'Consolas', 'Courier New', monospace;
  font-size: 0.8rem;
  height: 38px;
}

.salt-actions {
  display: flex;
  gap: 0.35rem;
}

.btn-icon {
  width: 38px;
  height: 38px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.95rem;
}

.salt-note {
  font-size: 0.76rem;
  color: var(--text-muted);
  margin-top: 0.65rem;
  line-height: 1.35;
}
</style>
