<script setup lang="ts">
const props = defineProps<{ user: User }>();
const emit = defineEmits<{ edit: [user: User] }>();
</script>

<template>
  <SV-DropdownMenu>
    <SV-DropdownMenuTrigger
      class="inline-flex size-8 items-center justify-center rounded-md hover:bg-muted"
      aria-label="Buka menu aksi"
    >
      <SV-Button> More </SV-Button>
    </SV-DropdownMenuTrigger>

    <SV-DropdownMenuContent align="end" class="w-44">
      <SV-DropdownMenuLabel>Aksi</SV-DropdownMenuLabel>
      <SV-DropdownMenuSeparator />

      <SV-DropdownMenuItem @select="emit('edit', props.user)">
        <Icon name="lucide:pencil" class="mr-2 size-4" /> Edit user
      </SV-DropdownMenuItem>

      <SV-DropdownMenuItem as-child v-if="props.user.product_count">
        <NuxtLink
          :to="{
            path: '/products',
            query: { user_id: props.user.id, user_name: props.user.name },
          }"
        >
          <Icon name="lucide:package" class="mr-2 size-4" /> Lihat produk
        </NuxtLink>
      </SV-DropdownMenuItem>
    </SV-DropdownMenuContent>
  </SV-DropdownMenu>
</template>
