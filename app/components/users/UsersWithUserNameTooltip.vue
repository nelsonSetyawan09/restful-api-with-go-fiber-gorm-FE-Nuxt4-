<!-- components/table/UserNameWithTooltip.vue -->

<script setup lang="ts">
import { AlertCircle } from "lucide-vue-next";
defineProps<User>();
</script>

<template>
  <div class="flex items-center gap-2">
    <span>{{ name }}</span>
    <SV-TooltipProvider>
      <SV-Tooltip>
        <SV-TooltipTrigger as-child>
          <AlertCircle
            class="w-4 h-4 cursor-pointer text-neutral-500 hover:text-neutral-700"
          />
        </SV-TooltipTrigger>
        <SV-TooltipContent
          class="tooltip-name font-semibold min-w-[200px] max-w-[360px] space-y-1.5 wrap-break-words border border-neutral-300 bg-white text-black shadow-md"
        >
          <div>ID: {{ id }}</div>
          <div>name: {{ name }}</div>
          <div>Email: {{ email }}</div>
          <div>Phone: {{ phone }}</div>
          <div>Status: {{ status }}</div>
        </SV-TooltipContent>
      </SV-Tooltip>
    </SV-TooltipProvider>
  </div>
</template>

<style>
.tooltip-name span > svg {
  background-color: white;
  fill: white;
  border: 1px soild #d4d4d4;
}
</style>
