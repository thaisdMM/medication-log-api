import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { saveToken } from "../auth/tokenStorage.ts";
import { resources } from "../i18n/resources.ts";
import {
  jsonResponse,
  networkDown,
  neverAnswers,
  sentRequest,
} from "../test-utils.ts";
import { NewMedicationPage } from "./NewMedicationPage.tsx";

const texts = resources.en.translation;
const fetchMock = vi.fn<typeof fetch>();
const DUPLICATE_MESSAGE =
  "You already have this medication with the same concentration and form.";

function openNewMedicationPage() {
  render(
    <MemoryRouter initialEntries={["/medications/new"]}>
      <Routes>
        <Route path="/medications/new" element={<NewMedicationPage />} />
        <Route path="/" element={<p>The home page</p>} />
        <Route path="/login" element={<p>The login page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

async function fillInDipirona() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(texts.nameRequired), "Dipirona");
  await user.type(screen.getByLabelText(texts.concentration), "500");
  await user.selectOptions(screen.getByLabelText(texts.unit), texts.units.mg);
  await user.selectOptions(
    screen.getByLabelText(texts.form),
    texts.forms.tablet,
  );
}

async function clickSave() {
  await userEvent.click(screen.getByRole("button", { name: texts.save }));
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockResolvedValue(jsonResponse(201, { id: 1 }));
  saveToken("abc123");
  openNewMedicationPage();
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

test("sends the medication filled in to create it", async () => {
  await fillInDipirona();

  await clickSave();

  expect(sentRequest(fetchMock, 0)).toEqual({
    url: "https://api.test/api/medications/",
    method: "POST",
    body: {
      name: "Dipirona",
      concentration_value: "500",
      concentration_unit: "mg",
      form: "tablet",
      state: "in_use",
    },
  });
});

test("sends the fields left empty as having no value", async () => {
  await userEvent.type(screen.getByLabelText(texts.nameRequired), "Vitamin D");

  await clickSave();

  expect(sentRequest(fetchMock, 0).body).toEqual({
    name: "Vitamin D",
    concentration_value: null,
    concentration_unit: "",
    form: "",
    state: "in_use",
  });
});

test("sends the state the person chooses", async () => {
  await userEvent.type(screen.getByLabelText(texts.nameRequired), "Dipirona");
  await userEvent.selectOptions(
    screen.getByLabelText(texts.state),
    texts.states.suspended,
  );

  await clickSave();

  expect(sentRequest(fetchMock, 0).body.state).toBe("suspended");
});

test.each([
  ["is empty", "{Tab}"],
  ["has only spaces", "   "],
])("blocks the save button while the name %s", async (_case, typed) => {
  await userEvent.type(screen.getByLabelText(texts.nameRequired), typed);

  expect(screen.getByRole("button", { name: texts.save })).toBeDisabled();
});

test("offers the save button when only the name is filled in", async () => {
  await userEvent.type(screen.getByLabelText(texts.nameRequired), "Vitamin D");

  expect(screen.getByRole("button", { name: texts.save })).toBeEnabled();
});

test("opens the list after the medication is saved", async () => {
  await fillInDipirona();

  await clickSave();

  expect(await screen.findByText("The home page")).toBeInTheDocument();
});

test.each([
  [
    "name",
    texts.nameRequired,
    "Ensure this field has no more than 255 characters.",
  ],
  ["concentration_value", texts.concentration, "A valid number is required."],
  ["concentration_unit", texts.unit, '"kg" is not a valid choice.'],
  ["form", texts.form, '"pill" is not a valid choice.'],
  ["state", texts.state, '"stopped" is not a valid choice.'],
])("shows the %s error under that field", async (field, label, message) => {
  fetchMock.mockResolvedValue(jsonResponse(400, { [field]: [message] }));
  await fillInDipirona();

  await clickSave();

  expect(screen.getByLabelText(label)).toHaveAccessibleDescription(message);
});

test("shows the duplicate error at the top of the form", async () => {
  fetchMock.mockResolvedValue(
    jsonResponse(400, { non_field_errors: [DUPLICATE_MESSAGE] }),
  );
  await fillInDipirona();

  await clickSave();

  expect(screen.getByRole("alert")).toHaveTextContent(DUPLICATE_MESSAGE);
});

test("stays on the form when the medication is not saved", async () => {
  fetchMock.mockResolvedValue(
    jsonResponse(400, { non_field_errors: [DUPLICATE_MESSAGE] }),
  );
  await fillInDipirona();

  await clickSave();

  expect(screen.getByLabelText(texts.nameRequired)).toHaveValue("Dipirona");
});

test("shows a message to try again when the server cannot be reached", async () => {
  fetchMock.mockImplementation(networkDown);
  await fillInDipirona();

  await clickSave();

  expect(screen.getByRole("alert")).toHaveTextContent(texts.unexpectedError);
});

test("clears the earlier errors when the form is sent again", async () => {
  fetchMock
    .mockImplementationOnce(networkDown)
    .mockImplementation(neverAnswers);
  await fillInDipirona();
  await clickSave();

  await clickSave();

  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("blocks the save button while the medication is on its way", async () => {
  fetchMock.mockImplementation(neverAnswers);
  await fillInDipirona();

  await clickSave();

  expect(screen.getByRole("button", { name: texts.saving })).toBeDisabled();
});

test("says the medication is being saved while it is on its way", async () => {
  fetchMock.mockImplementation(neverAnswers);
  await fillInDipirona();

  await clickSave();

  expect(
    screen.getByRole("button", { name: texts.saving }),
  ).toBeInTheDocument();
});

test("blocks the cancel button while the medication is on its way", async () => {
  fetchMock.mockImplementation(neverAnswers);
  await fillInDipirona();

  await clickSave();

  expect(screen.getByRole("button", { name: texts.cancel })).toBeDisabled();
});

test("goes to the login when the API refuses the token", async () => {
  fetchMock.mockResolvedValue(jsonResponse(401, { detail: "Invalid token." }));
  await fillInDipirona();

  await clickSave();

  expect(await screen.findByText("The login page")).toBeInTheDocument();
});

test("opens the list when the person cancels", async () => {
  await userEvent.click(screen.getByRole("button", { name: texts.cancel }));

  expect(screen.getByText("The home page")).toBeInTheDocument();
});
