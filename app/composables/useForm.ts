// composables/useForm.ts
import { reactive, ref, computed, watch, nextTick, type Ref } from "vue";

export type Rule<T = any> = (v: T) => string | null;

export interface FieldSchema<T = any> {
  rules: Rule<T>[];
  default: T;
}

export type Schema<T> = { [K in keyof T]: FieldSchema<T[K]> };
export type FormErrors<T> = Partial<Record<keyof T, string>>;
export type FormMode = "create" | "edit";

const isEqual = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);

export function useForm<T extends Record<string, any>>(schema: Schema<T>) {
  const keys = Object.keys(schema) as Array<keyof T>;

  // --------------------------------------
  // STATE
  // --------------------------------------
  const buildDefaults = () => {
    const data = {} as T;
    keys.forEach((key) => {
      data[key] = schema[key].default;
    });
    return data;
  };

  const mode = ref<FormMode>("create");
  const editingId = ref<string | number | null>(null);

  // acuan untuk reset & dirty check
  const initialValues = ref(buildDefaults()) as Ref<T>;

  const form = reactive({ ...initialValues.value }) as T;
  const errors = ref({}) as Ref<FormErrors<T>>;
  const touched = reactive({}) as Partial<Record<keyof T, boolean>>;

  const isSaving = ref(false);
  const isResetting = ref(false);
  const hasSubmitted = ref(false);

  const isEdit = computed(() => mode.value === "edit");

  // --------------------------------------
  // HELPERS
  // --------------------------------------
  const assignValues = (data: T) => {
    keys.forEach((key) => {
      form[key] = data[key];
    });
  };

  const clearState = () => {
    errors.value = {};
    keys.forEach((key) => delete touched[key]);
    hasSubmitted.value = false;
  };

  // ubah nilai tanpa memicu watcher validasi
  const silently = async (fn: () => void) => {
    isResetting.value = true;
    fn();
    await nextTick();
    isResetting.value = false;
  };

  // --------------------------------------
  // VALIDATION
  // --------------------------------------
  const validateSingleField = (key: keyof T) => {
    for (const rule of schema[key].rules) {
      const error = rule(form[key]);
      if (error) {
        errors.value[key] = error;
        return;
      }
    }
    delete errors.value[key];
  };

  const validateForm = () => {
    errors.value = {};
    keys.forEach(validateSingleField);
  };

  // panggil dari @blur
  const touchField = (key: keyof T) => {
    touched[key] = true;
    validateSingleField(key);
  };

  keys.forEach((key) => {
    watch(
      () => form[key],
      () => {
        if (isResetting.value) return;
        touched[key] = true;
        validateSingleField(key);
      },
    );
  });

  // --------------------------------------
  // COMPUTED
  // --------------------------------------
  const isFormValid = computed(() =>
    keys.every((key) =>
      schema[key].rules.every((rule) => rule(form[key]) === null),
    ),
  );

  const isDirty = computed(() =>
    keys.some((key) => !isEqual(form[key], initialValues.value[key])),
  );

  const hasErrors = computed(() => Object.keys(errors.value).length > 0);

  // --------------------------------------
  // MODE: CREATE / EDIT
  // --------------------------------------
  /** Mulai mode Create: form kosong sesuai default schema */
  const startCreate = async () => {
    mode.value = "create";
    editingId.value = null;
    initialValues.value = buildDefaults();
    await silently(() => {
      assignValues(initialValues.value);
      clearState();
    });
  };

  /** Mulai mode Edit: isi form dari data (mis. hasil API) */
  const startEdit = async (data: Partial<T>, id?: string | number) => {
    mode.value = "edit";
    editingId.value = id ?? null;
    initialValues.value = { ...buildDefaults(), ...data } as T;
    await silently(() => {
      assignValues(initialValues.value);
      clearState();
    });
  };

  // --------------------------------------
  // RESET
  // --------------------------------------
  const resetForm = async () => {
    await silently(() => {
      assignValues(initialValues.value);
      clearState();
    });
  };

  // --------------------------------------
  // SERVER ERRORS
  // --------------------------------------
  const setErrors = (serverErrors: FormErrors<T>) => {
    errors.value = { ...errors.value, ...serverErrors };
  };

  return {
    form,
    errors,
    touched,
    mode,
    isEdit,
    editingId,

    isSaving,
    isFormValid,
    isDirty,
    hasErrors,
    validateForm,
    validateSingleField,

    touchField,
    startCreate,
    startEdit,
    setErrors,
    resetForm,
  };
}
