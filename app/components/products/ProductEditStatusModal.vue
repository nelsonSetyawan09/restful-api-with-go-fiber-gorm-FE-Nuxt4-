<!-- components/Users/EditUserModal -->
<script setup lang="ts">
const props = defineProps<{
  isEditOpen: boolean;
  item: ProductEditItem;
}>();

const emit = defineEmits<{
  "update:open": [value: boolean];
  saved: [product: Product];
}>();

const closeDialog = () => emit("update:open", false);

const ready = ref(false);
const serverError = ref("");

const useProducts = useProductsStore();

const statusOptions = STATUS_PRODUCT_OPTIONS.filter(
  (option) => option.value !== "all",
);

const {
  form,
  errors,
  isSaving,
  isFormValid,
  isDirty,
  touchField,
  startEdit,
  validateForm,
} = useForm<ProductEditForm>({
  status: {
    default: "active",
    rules: [(v) => (v ? null : "Status is required")],
  },
});

const isStatusDisabled = (status: string) => {
  const currentStatus = props.item.status;

  if (currentStatus === "active" || currentStatus === "inactive") {
    return status !== "suspend" && status !== currentStatus;
  }

  if (currentStatus === "suspend") {
    return status !== "draft";
  }

  return false;
};

async function submit() {
  if (isSaving.value) return;

  validateForm();
  if (!isFormValid.value) return;

  const payload: Partial<UpdateProductStatusPayload> = {};

  if (form.status !== props.item.status) payload.status = form.status;

  isSaving.value = true;
  serverError.value = "";

  try {
    let product: Product | null = null;
    if (Object.keys(payload).length) {
      const res = await useProducts.updateProductStatus(
        props.item.id,
        payload as UpdateProductStatusPayload,
      );
      product = res?.data as Product;
    }
    emit("saved", product as Product);
  } catch (e: any) {
    serverError.value =
      e?.data?.status ?? e?.data?.statusMessage ?? "Gagal menyimpan perubahan";
  } finally {
    isSaving.value = false;
  }
}

// isi form dari item; jalan lagi kalau item berganti
watch(
  () => props.item,
  async (item) => {
    await startEdit(item, item.id);
    ready.value = true;
  },
  { immediate: true },
);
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

      <div v-if="ready" class="max-w-md space-y-5">
        <form @submit.prevent="submit" class="space-y-5">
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
                <SV-SelectValue
                  placeholder="Select status"
                  class="font-semibold"
                />
              </SV-SelectTrigger>
              <SV-SelectContent>
                <SV-SelectGroup>
                  <SV-SelectItem
                    v-for="option in statusOptions"
                    :key="option.value"
                    :value="option.value"
                    :disabled="isStatusDisabled(option.value)"
                    class="font-semibold"
                  >
                    {{ option.label }}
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
            <SV-Button variant="outline" type="button" @click="closeDialog">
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
    </SV-DialogContent>
  </SV-Dialog>
</template>
