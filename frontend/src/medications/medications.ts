import { ApiError, apiRequest } from "../api/client.ts";

export const CONCENTRATION_UNITS = ["mg", "g", "ml", "other"] as const;
export const FORMS = [
  "tablet",
  "capsule",
  "drop",
  "ml",
  "sachet",
  "patch",
  "suppository",
  "ointment",
  "other",
] as const;
export const STATES = ["in_use", "suspended"] as const;

export type MedicationFields = {
  name: string;
  concentration_value: string | null;
  concentration_unit: (typeof CONCENTRATION_UNITS)[number] | "";
  form: (typeof FORMS)[number] | "";
  state: (typeof STATES)[number];
};

export type Medication = MedicationFields & { id: number };

const MEDICATIONS_PATH = "/api/medications/";

function medicationPath(id: string) {
  return `${MEDICATIONS_PATH}${encodeURIComponent(id)}/`;
}

export async function listMedications() {
  return (await apiRequest(MEDICATIONS_PATH)) as Medication[];
}

export async function createMedication(medication: MedicationFields) {
  await apiRequest(MEDICATIONS_PATH, { method: "POST", body: medication });
}

export async function getMedication(id: string) {
  return (await apiRequest(medicationPath(id))) as Medication;
}

export async function updateMedication(
  id: string,
  medication: MedicationFields,
) {
  await apiRequest(medicationPath(id), { method: "PUT", body: medication });
}

export async function deleteMedication(id: string) {
  try {
    await apiRequest(medicationPath(id), { method: "DELETE" });
  } catch (error) {
    const isAlreadyGone = error instanceof ApiError && error.isNotFound;
    if (!isAlreadyGone) {
      throw error;
    }
  }
}
