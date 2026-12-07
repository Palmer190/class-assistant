<template>
  <label
    class="upload-zone"
    :for="inputId"
    tabindex="0"
    @keydown.enter.prevent="openPicker"
    @keydown.space.prevent="openPicker"
  >
    <input
      :id="inputId"
      ref="input"
      class="upload-zone__input"
      type="file"
      :multiple="multiple"
      :accept="accept"
      @change="onChange"
    />
    <span class="upload-zone__icon" aria-hidden="true">＋</span>
    <span class="upload-zone__title">{{ title }}</span>
    <span class="upload-zone__hint">{{ hint }}</span>
    <slot />
  </label>
</template>

<script setup>
import { ref, useId } from 'vue'

const inputId = useId()
const props = defineProps({
  multiple: { type: Boolean, default: true },
  accept: { type: String, default: '' },
  title: { type: String, default: '点击选择文件' },
  hint: { type: String, default: '点击此处或按 Enter / 空格 打开文件选择器' }
})
const emit = defineEmits(['files'])
const input = ref(null)

function openPicker() {
  input.value?.click()
}
function onChange(event) {
  // 扩展名 / 大小 / 数量的校验由调用方完成，这里只做透传。
  emit('files', event.target.files)
}
</script>

<style scoped>
.upload-zone {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 150px;
  padding: 18px;
  border: 2px dashed var(--line);
  background: var(--surface);
  color: var(--ink);
  text-align: center;
  cursor: pointer;
}
.upload-zone:hover,
.upload-zone:focus-visible {
  border-color: var(--accent);
  outline: none;
}
.upload-zone__input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}
.upload-zone__icon { font-size: 30px; color: var(--accent); }
.upload-zone__title { font-weight: 600; }
.upload-zone__hint { color: var(--muted); font-size: 12px; }
</style>
