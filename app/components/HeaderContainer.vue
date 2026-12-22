<script setup lang="ts">
import { Settings } from "lucide-vue-next";

const isLoadingLogout = ref(false);
const useAuth = useAuthStore();

async function handlerLogout() {
  if (isLoadingLogout.value) return;
  isLoadingLogout.value = true;
  try {
    await useAuth.logout();
  } catch {
  } finally {
    isLoadingLogout.value = false;
  }
}
</script>

<template>
  <SV-DropdownMenu>
    <SV-DropdownMenuTrigger as-child>
      <div class="border p-1.5 rounded bg-neutral-50 cursor-pointer">
        <Settings :size="22" />
      </div>
    </SV-DropdownMenuTrigger>
    <SV-DropdownMenuContent class="w-56" align="start">
      <SV-DropdownMenuLabel>My Account</SV-DropdownMenuLabel>
      <SV-DropdownMenuGroup>
        <SV-DropdownMenuItem class="cursor-pointer">
          Profile
        </SV-DropdownMenuItem>
        <SV-DropdownMenuItem class="cursor-pointer">
          Settings
        </SV-DropdownMenuItem>
      </SV-DropdownMenuGroup>

      <SV-DropdownMenuSeparator />
      <SV-DropdownMenuItem class="cursor-pointer" @click="handlerLogout">
        Log out
      </SV-DropdownMenuItem>
    </SV-DropdownMenuContent>
  </SV-DropdownMenu>
</template>
