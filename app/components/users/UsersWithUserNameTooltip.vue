<!-- components/table/UserNameWithTooltip.vue -->

<script setup lang="ts">
import { AlertCircle } from "lucide-vue-next";
import {
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "~/components/ui/tooltip";

defineProps<{
  id: number;
  name: string;
  email: string;
}>();
</script>

<template>
  <div class="flex items-center gap-2">
    <span>{{ name }}</span>
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger as-child>
          <AlertCircle
            class="w-4 h-4 cursor-pointer text-neutral-500 hover:text-neutral-700"
          />
        </TooltipTrigger>
        <TooltipContent
          class="tooltip-name max-w-[200px] bg-white text-balck shadow-md spaye-y-1 border border-neutral-300"
        >
          <div>ID: {{ id }}</div>
          <div>name: {{ name }}</div>
          <div>Email: {{ email }}</div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  </div>
</template>

<style>
.tooltip-name span > svg {
  background-color: white;
  fill: white;
  border: 1px soild #d4d4d4;
}
</style>
