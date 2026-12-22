<script setup lang="ts">
// DEV ONLY. Hapus setelah selesai tes.
if (!import.meta.dev) await navigateTo("/");

const { $api } = useNuxtApp();
const count = ref(5);
const running = ref(false);
const results = ref<{ no: number; ok: boolean; status?: number }[]>([]);
const info = ref("");

async function run(mode: "expired" | "invalid") {
  running.value = true;
  results.value = [];
  info.value = "";

  // 1) rusak-kan access token di cookie
  await $fetch("/api/_debug/break-access", { method: "POST", query: { mode } });

  // 2) tembak N request bersamaan, semuanya membawa cookie yang sama
  const t0 = performance.now();
  const settled = await Promise.allSettled(
    Array.from({ length: count.value }, () =>
      $api("/api/admin/users", { query: { limit: 1 } }),
    ),
  );

  results.value = settled.map((r, i) =>
    r.status === "fulfilled"
      ? { no: i + 1, ok: true }
      : {
          no: i + 1,
          ok: false,
          status: (r.reason as any)?.status ?? (r.reason as any)?.statusCode,
        },
  );
  info.value = `${Math.round(performance.now() - t0)} ms`;
  running.value = false;
}
</script>

<template>
  <div class="space-y-4 p-6">
    <h1 class="text-xl font-semibold">
      Tes request bersamaan saat token habis
    </h1>

    <label class="flex items-center gap-2">
      Jumlah request:
      <input
        v-model.number="count"
        type="number"
        min="2"
        max="20"
        class="w-20 rounded border px-2 py-1"
      />
    </label>

    <div class="flex gap-2">
      <SV-Button :disabled="running" @click="run('expired')"
        >Tes: token expired</SV-Button
      >
      <SV-Button :disabled="running" @click="run('invalid')"
        >Tes: token invalid (401)</SV-Button
      >
    </div>

    <p v-if="info">Selesai dalam {{ info }}</p>

    <ul class="space-y-1">
      <li
        v-for="r in results"
        :key="r.no"
        :class="r.ok ? 'text-green-600' : 'text-red-600'"
      >
        Request {{ r.no }}: {{ r.ok ? "OK" : `GAGAL (${r.status})` }}
      </li>
    </ul>
  </div>
</template>
