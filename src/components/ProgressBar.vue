<script setup>
defineProps({
  progress: { type: Number, default: 0 },
})
</script>

<template>
  <div class="progress-wrap">
    <div class="progress-track">
      <div class="progress-fill" :style="{ width: `${Math.round(progress * 100)}%` }" />
    </div>
    <span class="progress-label">{{ Math.round(progress * 100) }}%</span>
  </div>
</template>

<style scoped>
.progress-wrap {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
  padding: 0.75rem 1rem;
  background: rgba(15, 35, 70, 0.6);
  border: 1px solid rgba(96, 165, 250, 0.2);
  border-radius: var(--radius);
  backdrop-filter: blur(8px);
}

.progress-track {
  flex: 1;
  height: 6px;
  background: rgba(30, 58, 95, 0.8);
  border-radius: 999px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #1d4ed8, #3b82f6, #60a5fa, #3b82f6);
  background-size: 200% 100%;
  animation: shimmer 2s linear infinite;
  border-radius: 999px;
  transition: width 0.15s ease;
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.progress-label {
  font-size: 0.8rem;
  color: #93c5fd;
  font-variant-numeric: tabular-nums;
  min-width: 3rem;
  text-align: right;
}
</style>
