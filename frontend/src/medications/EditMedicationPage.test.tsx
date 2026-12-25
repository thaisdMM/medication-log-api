import { act, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { Link, MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { saveToken } from "../auth/tokenStorage.ts";
import { resources } from "../i18n/resources.ts";
import {
  answerByAddress,
  apiAnswer,
  dipirona,
  jsonResponse,
  networkDown,
  neverAnswers,
  sentRequest,
  vitaminD,
} from "../test-utils.ts";
import { EditMedicationPage } from "./EditMedicationPage.tsx";

const texts = resources.en.translation;
const fetchMock = vi.fn<typeof fetch>();
const DIPIRONA_URL = "https://api.test/api/medications/1/";
const VITAMIN_D_URL = "https://api.test/api/medications/2/";
const NOT_FOUND_MESSAGE = "No Medication matches the given query.";
const suspendedDipirona = { ...dipirona, state: "suspended" };

function openEditPage(address = "/medications/1/edit") {
  render(
    <MemoryRouter initialEntries={[address]}>
      <Link to="/medications/2/edit">Edit the other medication</Link>
      <Routes>
        <Route path="/medications/:id/edit" element={<EditMedicationPage />} />
        <Route path="/" element={<p>The home page</p>} />
        <Route path="/login" element={<p>The login page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

async function clickSave() {
  await userEvent.click(
    await screen.findByRole("button", { name: texts.save }),
  );
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  answerByAddress(fetchMock, {
    [DIPIRONA_URL]: apiAnswer(200, suspendedDipirona),
    [VITAMIN_D_URL]: apiAnswer(200, vitaminD),
  });
  saveToken("abc123");
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

test.each([
  ["name", texts.nameRequired, "Dipirona"],
  ["concentration", texts.concentration, "500"],
  ["unit", texts.unit, "mg"],
  ["form", texts.form, "tablet"],
  ["state", texts.state, "suspended"],
])("shows the saved %s in the form", async (_field, label, value) => {
  openEditPage();

  expect(await screen.findByLabelText(label)).toHaveValue(value);
});

test("says the medication is loading", () => {
  fetchMock.mockImplementation(neverAnswers);

  openEditPage();

  expect(screen.getByRole("status")).toHaveTextContent(texts.loading);
});

test("stops saying the medication is loading when it arrives", async () => {
  openEditPage();

  await screen.findByLabelText(texts.nameRequired);

  expect(screen.queryByText(texts.loading)).not.toBeInTheDocument();
});

test("stops saying the medication is loading when it cannot be loaded", async () => {
  fetchMock.mockImplementation(networkDown);

  openEditPage();
  await screen.findByRole("alert");

  expect(screen.queryByText(texts.loading)).not.toBeInTheDocument();
});

test("shows the medication of the new address when the address changes", async () => {
  openEditPage();
  await screen.findByLabelText(texts.nameRequired);

  await userEvent.click(
    screen.getByRole("link", { name: "Edit the other medication" }),
  );

  expect(await screen.findByDisplayValue("Vitamin D")).toBeInTheDocument();
});

test("sends every field of the medication to save the change", async () => {
  openEditPage();
  const name = await screen.findByLabelText(texts.nameRequired);
  await userEvent.clear(name);
  await userEvent.type(name, "Novalgina");

  await clickSave();

  expect(sentRequest(fetchMock, 1)).toEqual({
    url: DIPIRONA_URL,
    method: "PUT",
    body: {
      name: "Novalgina",
      concentration_value: "500",
      concentration_unit: "mg",
      form: "tablet",
      state: "suspended",
    },
  });
});

test("blocks the save button when the person erases the name", async () => {
  openEditPage();

  await userEvent.clear(await screen.findByLabelText(texts.nameRequired));

  expect(screen.getByRole("button", { name: texts.save })).toBeDisabled();
});

test("sends a concentration the person erases as having no value", async () => {
  openEditPage();
  await userEvent.clear(await screen.findByLabelText(texts.concentration));

  await clickSave();

  expect(sentRequest(fetchMock, 1).body.concentration_value).toBeNull();
});

test("opens the list after the change is saved", async () => {
  openEditPage();

  await clickSave();

  expect(await screen.findByText("The home page")).toBeInTheDocument();
});

test.each([
  ["is saved", 200],
  ["comes back with the token refused", 401],
])(
  "stays on the page the person opened when an earlier change %s",
  async (_case, status) => {
    openEditPage();
    await screen.findByLabelText(texts.nameRequired);
    let finishSaving = (_answer: Response) => {};
    fetchMock.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finishSaving = resolve;
        }),
    );
    await clickSave();
    await userEvent.click(
      screen.getByRole("link", { name: "Edit the other medication" }),
    );

    await act(async () => finishSaving(jsonResponse(status, {})));

    expect(await screen.findByDisplayValue("Vitamin D")).toBeInTheDocument();
  },
);

test("asks only for a medication when the address holds another path", async () => {
  fetchMock.mockImplementation(apiAnswer(404, { detail: "Not found." }));

  openEditPage("/medications/..%2Fusers%2Fme/edit");
  await screen.findByRole("alert");

  expect(fetchMock.mock.calls[0][0]).toBe(
    "https://api.test/api/medications/..%2Fusers%2Fme/",
  );
});

test("shows the message the API sends when the medication does not exist", async () => {
  fetchMock.mockImplementation(apiAnswer(404, { detail: NOT_FOUND_MESSAGE }));

  openEditPage();

  expect(await screen.findByRole("alert")).toHaveTextContent(NOT_FOUND_MESSAGE);
});

test("goes back to the medications when the medication does not exist", async () => {
  fetchMock.mockImplementation(apiAnswer(404, { detail: NOT_FOUND_MESSAGE }));
  openEditPage();

  await userEvent.click(
    await screen.findByRole("link", { name: texts.backToMedications }),
  );

  expect(screen.getByText("The home page")).toBeInTheDocument();
});

test("does not offer to try again when the medication does not exist", async () => {
  fetchMock.mockImplementation(apiAnswer(404, { detail: NOT_FOUND_MESSAGE }));
  openEditPage();
  await screen.findByRole("alert");

  expect(
    screen.queryByRole("button", { name: texts.tryAgain }),
  ).not.toBeInTheDocument();
});

test("loads the medication again when the person tries again", async () => {
  fetchMock.mockImplementationOnce(networkDown);
  openEditPage();

  await userEvent.click(
    await screen.findByRole("button", { name: texts.tryAgain }),
  );

  expect(await screen.findByLabelText(texts.nameRequired)).toHaveValue(
    "Dipirona",
  );
});

test("says the medication is loading when the person tries again", async () => {
  fetchMock
    .mockImplementationOnce(networkDown)
    .mockImplementation(neverAnswers);
  openEditPage();

  await userEvent.click(
    await screen.findByRole("button", { name: texts.tryAgain }),
  );

  expect(screen.getByRole("status")).toHaveTextContent(texts.loading);
});

test("goes to the login when the API refuses the token", async () => {
  fetchMock.mockImplementation(apiAnswer(401, { detail: "Invalid token." }));

  openEditPage();

  expect(await screen.findByText("The login page")).toBeInTheDocument();
});
