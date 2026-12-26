import {
  render,
  screen,
  waitForElementToBeRemoved,
} from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { saveToken } from "../auth/tokenStorage.ts";
import { resources } from "../i18n/resources.ts";
import {
  type Answer,
  dipirona,
  medicationItem,
  movingFocusTo,
  noContent,
  vitaminD,
} from "../test-utils.ts";
import { MedicationsSection } from "./MedicationsSection.tsx";
import type { Medication } from "./medications.ts";

const texts = resources.en.translation;
const fetchMock = vi.fn<typeof fetch>();

function openSection(medications: Medication[]) {
  render(
    <MemoryRouter>
      <MedicationsSection
        medications={medications}
        error={null}
        isLoading={false}
        tryAgain={() => undefined}
      />
    </MemoryRouter>,
  );
}

async function deleteDipirona(answer: Answer = noContent) {
  fetchMock.mockImplementation(answer);
  const item = await medicationItem(dipirona.name);
  await userEvent.click(item.getByRole("button", { name: texts.delete }));
  await userEvent.click(
    item.getByRole("button", { name: texts.confirmDelete }),
  );
  if (screen.queryByText(dipirona.name) !== null) {
    await waitForElementToBeRemoved(() => screen.queryByText(dipirona.name));
  }
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  saveToken("abc123");
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

test.each([
  ["other medications are left", [dipirona, vitaminD]],
  ["the last medication is deleted", [dipirona]],
])(
  "moves the keyboard to the title of the list when %s",
  async (_case, medications) => {
    openSection(medications);

    await deleteDipirona();

    expect(
      screen.getByRole("heading", { name: texts.yourMedications }),
    ).toHaveFocus();
  },
);

test("leaves the keyboard where the person moved it when the medication is deleted", async () => {
  openSection([dipirona]);
  const link = screen.getByRole("link", { name: texts.addMedication });

  await deleteDipirona(movingFocusTo(link, noContent));

  expect(link).toHaveFocus();
});
