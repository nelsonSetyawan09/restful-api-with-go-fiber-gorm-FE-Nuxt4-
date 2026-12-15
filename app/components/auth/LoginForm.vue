<script setup lang="ts">
import { Eye, EyeOff } from "lucide-vue-next";
import { authService } from "~/services/auth";
import type { LoginPayload } from "~/types/auth";
import { useAuthStore } from "~/stores/user";

const dataLogin = ref<LoginPayload>({
  email: "",
  password: "",
});

const showPassword = ref(false);
const isLoading = ref(false);
const errorMessage = ref("");
const userStore = useAuthStore();

async function handleSubmit() {
  if (isLoading.value) return;
  isLoading.value = true;
  errorMessage.value = "";

  try {
    const response = await authService.login(dataLogin.value);

    userStore.setUser(response.data.user);
    await navigateTo("/users-table");
  } catch (error: any) {
    errorMessage.value =
      error.data?.message || error.message || "Email atau password salah.";
  } finally {
    isLoading.value = false;
  }
}
</script>

<template>
  <div
    class="w-full max-w-md space-y-6 rounded-xl border bg-background p-8 shadow-sm -mt-20"
  >
    <div>
      <div class="space-y-2 text-center">
        <h1 class="text-2xl font-bold">Selamat Datang</h1>

        <p class="text-sm text-muted-foreground">Silakan login ke akun Anda</p>
      </div>
    </div>
    <form @submit.prevent="handleSubmit" class="space-y-5">
      <!-- Identifier -->
      <div class="space-y-2">
        <SV-Label for="identifier"> Email</SV-Label>

        <SV-Input
          id="identifier"
          v-model="dataLogin.email"
          type="email"
          placeholder="Masukkan email"
          autocomplete="username"
          :disabled="isLoading"
        />
      </div>

      <!-- Password -->
      <div class="space-y-2">
        <div class="flex items-center justify-between">
          <SV-Label for="password"> Password </SV-Label>
        </div>

        <div class="relative">
          <SV-Input
            id="password"
            v-model="dataLogin.password"
            :type="showPassword ? 'text' : 'password'"
            placeholder="Masukkan password"
            autocomplete="current-password"
            class="pr-10"
            :disabled="isLoading"
          />

          <SV-button
            type="button"
            class="absolute right-0 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            @click="showPassword = !showPassword"
            :aria-label="
              showPassword ? 'Sembunyikan password' : 'Tampilkan password'
            "
          >
            <EyeOff v-if="showPassword" class="size-4 text-white" />
            <Eye v-else class="size-4 text-white" />
          </SV-button>
        </div>
      </div>

      <!-- Error Message -->
      <p v-if="errorMessage" class="text-sm text-destructive">
        {{ errorMessage }}
      </p>

      <!-- Submit -->
      <SV-Button type="submit" class="w-full" :disabled="isLoading">
        <SV-Spinner v-if="isLoading" />
        <span>Login</span>
      </SV-Button>
    </form>
  </div>
</template>
