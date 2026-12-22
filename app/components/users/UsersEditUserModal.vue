<!-- components/Users/EditUserModal -->
<script setup lang="ts">
import type { UserEditItem } from "~/types/user";

const props = defineProps<{
  isEditOpen: boolean;
  userData: UserEditItem | null;
}>();

const emit = defineEmits<{
  (e: "update:open", v: boolean): void;
  (e: "handleEditUser"): void;
}>();

const handleEditUser = () => {
  emit("handleEditUser");
};

const closeDialog = () => emit("update:open", false);
</script>

<template>
  <SV-Dialog :open="isEditOpen" @update:open="emit('update:open', $event)">
    <SV-DialogContent :showCloseButton="false">
      <SV-DialogHeader>
        <SV-DialogTitle>Edit User</SV-DialogTitle>
        <SV-DialogDescription />
      </SV-DialogHeader>
      <SV-DialogClose as-child class="">
        <SV-Button
          size="icon"
          aria-label="Close"
          class="absolute top-3 right-3 p-1 bg-transparent hover:bg-transparent cursor-pointer"
          @click="closeDialog"
        >
          <Icon
            icon="mdi:close"
            class="w-5 h-5 text-neutral-700 hover:scale-[120%]"
          />
        </SV-Button>
      </SV-DialogClose>

      <UsersEditUserForm
        v-if="userData"
        :item="userData"
        @close="closeDialog"
        @saved="handleEditUser"
      />
    </SV-DialogContent>
  </SV-Dialog>
</template>
