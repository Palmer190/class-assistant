<template>
  <div v-if="modelValue" class="modal-mask" @click.self="close">
    <section class="modal" role="dialog" aria-modal="true">
      <header class="modal__head">
        <h2 class="modal__title">{{ title }}</h2>
        <button type="button" class="modal__close" aria-label="关闭" @click="close">×</button>
      </header>
      <div class="modal__body"><slot /></div>
      <footer v-if="$slots.footer" class="modal__footer"><slot name="footer" /></footer>
    </section>
  </div>
</template>

<script setup>
defineProps({
  modelValue: { type: Boolean, default: false },
  title: { type: String, default: '' }
})
const emit = defineEmits(['update:modelValue'])
function close() {
  emit('update:modelValue', false)
}
</script>

<style scoped>
.modal-mask {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(33, 31, 26, 0.55);
}
.modal {
  width: min(520px, 92vw);
  border: 1px solid var(--line);
  background: var(--surface);
  box-shadow: 0 12px 40px rgba(33, 31, 26, 0.25);
}
.modal__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 18px;
  border-bottom: 1px solid var(--line);
}
.modal__title { margin: 0; font-size: 18px; }
.modal__close { border: 0; background: none; font-size: 22px; cursor: pointer; }
.modal__body { padding: 18px; }
.modal__footer {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  padding: 12px 18px;
  border-top: 1px solid var(--line);
}
</style>
