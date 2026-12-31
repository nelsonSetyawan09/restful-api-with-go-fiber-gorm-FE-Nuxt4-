<!-- Components/Users/EditUserForm.vue -->
<script setup lang="ts">
import type { UserEditItem, UserEditForm } from "~/types/user";

const props = defineProps<{
  item: UserEditItem; // wajib: data yang diedit
}>();

const emit = defineEmits<{
  saved: [user?: User];
  close: [];
}>();

const useUsers = useUsersStore();
const ready = ref(false);
const serverError = ref("");

const {
  form,
  errors,
  isSaving,
  isFormValid,
  isDirty,
  touchField,
  startEdit,
  validateForm,
} = useForm<UserEditForm>({
  name: {
    default: "",
    rules: [(v) => (v.trim() ? null : "Name is required")],
  },
  address: {
    default: "",
    rules: [(v) => (v?.trim() ? null : "Address is required")],
  },
  status: {
    default: "active",
    rules: [(v) => (v ? null : "Status is required")],
  },
});

// isi form dari item; jalan lagi kalau item berganti
watch(
  () => props.item,
  async (item) => {
    await startEdit(item, item.id);
    ready.value = true;
  },
  { immediate: true },
);

// di destructuring useForm: hapus saveForm, tambahkan validateForm

const submit = async () => {
  if (isSaving.value) return;

  validateForm();
  if (!isFormValid.value) return;

  const next = {
    name: form.name.trim(),
    address: form.address?.trim() || null,
    status: form.status,
  };
  const payload: Partial<UpdateUserByAdminPayload> = {};
  if (next.name !== props.item.name) payload.name = next.name;
  if (next.address !== (props.item.address || null))
    payload.address = next.address;
  if (next.status !== props.item.status) payload.status = next.status;

  isSaving.value = true;
  serverError.value = "";
  try {
    let user: User | null = null;
    if (Object.keys(payload).length) {
      const res = await useUsers.updateUser(props.item.id, payload);
      user = res.data;
    }
    emit("saved", user as User);
  } catch (e: any) {
    serverError.value = e?.data?.statusMessage ?? "Gagal menyimpan perubahan";
  } finally {
    isSaving.value = false;
  }
};

const close = () => emit("close");
</script>

<template>
  <div v-if="ready" class="max-w-md space-y-5">
    <form @submit.prevent="submit" class="space-y-5">
      <!-- NAME -->
      <div class="space-y-2">
        <SV-Label for="name">Name</SV-Label>
        <SV-Input
          id="name"
          v-model="form.name"
          type="text"
          :class="errors.name ? 'border-red-500' : ''"
          @blur="touchField('name')"
        />
        <p v-if="errors.name" class="text-sm text-red-500">
          {{ errors.name }}
        </p>
      </div>

      <!-- ADDRESS -->
      <div class="space-y-2">
        <SV-Label for="address">Address</SV-Label>
        <SV-Input
          id="address"
          v-model="form.address"
          type="text"
          :class="errors.address ? 'border-red-500' : ''"
          @blur="touchField('address')"
        />
        <p v-if="errors.address" class="text-sm text-red-500">
          {{ errors.address }}
        </p>
      </div>

      <!-- STATUS -->
      <div class="space-y-2">
        <SV-Label>Status</SV-Label>
        <SV-Select
          v-model="form.status"
          @update:model-value="touchField('status')"
        >
          <SV-SelectTrigger
            class="w-full"
            :class="errors.status ? 'border-red-500' : ''"
          >
            <SV-SelectValue placeholder="Select status" class="font-semibold" />
          </SV-SelectTrigger>
          <SV-SelectContent>
            <SV-SelectGroup>
              <SV-SelectItem value="active" class="font-semibold">
                Active
              </SV-SelectItem>
              <SV-SelectItem value="inactive" class="font-semibold">
                Inactive
              </SV-SelectItem>
              <SV-SelectItem value="pending" class="font-semibold">
                Pending
              </SV-SelectItem>
            </SV-SelectGroup>
          </SV-SelectContent>
        </SV-Select>
        <p v-if="errors.status" class="text-sm text-red-500">
          {{ errors.status }}
        </p>
      </div>

      <p v-if="serverError" class="text-sm text-red-500">
        {{ serverError }}
      </p>

      <!-- BUTTONS -->
      <div class="flex justify-end gap-2 pt-4">
        <SV-Button variant="outline" type="button" @click="close">
          Close
        </SV-Button>

        <SV-Button
          type="submit"
          :disabled="!isFormValid || isSaving || !isDirty"
        >
          <span v-if="isSaving">Saving...</span>
          <span v-else>Save changes</span>
        </SV-Button>
      </div>
    </form>
  </div>
</template>
