<script setup lang="ts">
const color = defineModel<string>({ default: '#2878a8' })
</script>

<template>
  <label class="color-picker">
    Accent Color
    <input aria-label="Node color" type="color" v-model="color" />
  </label>
</template>

<style scoped>
.color-picker {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #557087;
  font-size: 13px;
  font-weight: 700;
}
.color-picker input {
  width: 42px;
  height: 30px;
  padding: 3px;
  border: 1px solid #c6d5df;
  border-radius: 7px;
  background: white;
  cursor: pointer;
}
</style>
