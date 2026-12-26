import { act, fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import {
  createMemoryRouter,
  Link,
  MemoryRouter,
  Route,
  RouterProvider,
  Routes,
  useParams,
} from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { saveToken } from "../auth/tokenStorage.ts";
import i18n from "../i18n/index.ts";
import { resources } from "../i18n/resources.ts";
import {
  apiAnswer,
  dipirona,
  jsonResponse,
  losingFocus,
  medicationItem,
  movingFocusTo,
  networkDown,
  neverAnswers,
  vitaminD,
} from "../test-utils.ts";
import { MedicationList } from "./MedicationList.tsx";
import type { Medication } from "./medications.ts";

const texts = resources.en.translation;
const fetchMock = vi.fn<typeof fetch>();

function EditPage() {
  return <p>Editing medication {useParams().id}</p>;
}

function openList(medications: Medication[]) {
  render(
    <MemoryRouter initialEntries={["/"]}>
      <Link to="/signup">Leave the list</Link>
      <Routes>
        <Route
          path="/"
          element={
            <MedicationList
              medications={medications}
              onDeleted={() => undefined}
            />
          }
        />
        <Route path="/medications/:id/edit" element={<EditPage />} />
        <Route path="/signup" element={<p>The sign-up page</p>} />
        <Route path="/login" element={<p>The login page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

async function clickIn(medication: Medication, button: string) {
  await userEvent.click(
    (await medicationItem(medication.name)).getByRole("button", {
      name: button,
    }),
  );
}

async function confirmDeletionOf(medication: Medication) {
  await clickIn(medication, texts.delete);
  await clickIn(medication, texts.confirmDelete);
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockResolvedValue(new Response(null, { status: 204 }));
  saveToken("abc123");
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

test("opens the edit page of the medication chosen", async () => {
  openList([dipirona, vitaminD]);

  await userEvent.click(
    (await medicationItem(vitaminD.name)).getByRole("link", {
      name: texts.edit,
    }),
  );

  expect(screen.getByText("Editing medication 2")).toBeInTheDocument();
});

test("asks for a confirmation that names the medication", async () => {
  openList([dipirona, vitaminD]);

  await clickIn(dipirona, texts.delete);

  expect(
    (await medicationItem(dipirona.name)).getByText(
      i18n.t("deleteQuestion", { name: dipirona.name }),
    ),
  ).toBeInTheDocument();
});

test("deletes nothing before the person confirms", async () => {
  openList([dipirona]);

  await clickIn(dipirona, texts.delete);

  expect(fetchMock).not.toHaveBeenCalled();
});

test("deletes nothing when the confirmation gets the second click of a double click", async () => {
  openList([dipirona]);
  await clickIn(dipirona, texts.delete);

  fireEvent.click(screen.getByRole("button", { name: texts.confirmDelete }), {
    detail: 2,
  });

  expect(fetchMock).not.toHaveBeenCalled();
});

test("closes the confirmation when the person cancels", async () => {
  openList([dipirona]);
  await clickIn(dipirona, texts.delete);

  await clickIn(dipirona, texts.cancel);

  expect(
    screen.queryByRole("button", { name: texts.confirmDelete }),
  ).not.toBeInTheDocument();
});

test("deletes nothing when the person cancels", async () => {
  openList([dipirona]);
  await clickIn(dipirona, texts.delete);

  await clickIn(dipirona, texts.cancel);

  expect(fetchMock).not.toHaveBeenCalled();
});

test("tells the API to delete the medication confirmed", async () => {
  openList([dipirona, vitaminD]);

  await confirmDeletionOf(vitaminD);

  const [url, init] = fetchMock.mock.calls[0];
  expect({ url, method: init?.method }).toEqual({
    url: "https://api.test/api/medications/2/",
    method: "DELETE",
  });
});

test("takes the deleted medication off the list", async () => {
  openList([dipirona, vitaminD]);

  await confirmDeletionOf(dipirona);

  expect(screen.queryByText(dipirona.name)).not.toBeInTheDocument();
});

test("takes a medication that no longer exists off the list", async () => {
  fetchMock.mockImplementation(
    apiAnswer(404, { detail: "No Medication matches the given query." }),
  );
  openList([dipirona, vitaminD]);

  await confirmDeletionOf(dipirona);

  expect(screen.queryByText(dipirona.name)).not.toBeInTheDocument();
});

test("keeps the other medications on the list after one is deleted", async () => {
  openList([dipirona, vitaminD]);

  await confirmDeletionOf(dipirona);

  expect(screen.getByText(vitaminD.name)).toBeInTheDocument();
});

test("says there are no medications yet after the last one is deleted", async () => {
  openList([dipirona]);

  await confirmDeletionOf(dipirona);

  expect(screen.getByText(texts.noMedicationsYet)).toBeInTheDocument();
});

test("keeps the medication on the list when it is not deleted", async () => {
  fetchMock.mockImplementation(networkDown);
  openList([dipirona]);

  await confirmDeletionOf(dipirona);

  expect(screen.getByText(dipirona.name)).toBeInTheDocument();
});

test.each([
  [
    "a message to try again",
    "cannot be reached",
    networkDown,
    texts.unexpectedError,
  ],
  [
    "the message the API sends",
    "fails to delete",
    apiAnswer(500, { detail: "A server error occurred." }),
    "A server error occurred.",
  ],
])("shows %s when the API %s", async (_message, _case, answer, message) => {
  fetchMock.mockImplementation(answer);
  openList([dipirona]);

  await confirmDeletionOf(dipirona);

  expect(
    (await medicationItem(dipirona.name)).getByRole("alert"),
  ).toHaveTextContent(message);
});

test("clears the earlier error when the deletion is confirmed again", async () => {
  fetchMock
    .mockImplementationOnce(networkDown)
    .mockImplementation(neverAnswers);
  openList([dipirona]);
  await confirmDeletionOf(dipirona);

  await clickIn(dipirona, texts.confirmDelete);

  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test.each([texts.deleting, texts.cancel])(
  'blocks "%s" while the deletion is on its way',
  async (button) => {
    fetchMock.mockImplementation(neverAnswers);
    openList([dipirona]);

    await confirmDeletionOf(dipirona);

    expect(screen.getByRole("button", { name: button })).toBeDisabled();
  },
);

test("says the medication is being deleted while the deletion is on its way", async () => {
  fetchMock.mockImplementation(neverAnswers);
  openList([dipirona]);

  await confirmDeletionOf(dipirona);

  expect(
    screen.getByRole("button", { name: texts.deleting }),
  ).toBeInTheDocument();
});

test("goes to the login when the API refuses the token", async () => {
  fetchMock.mockResolvedValue(jsonResponse(401, { detail: "Invalid token." }));
  openList([dipirona]);

  await confirmDeletionOf(dipirona);

  expect(await screen.findByText("The login page")).toBeInTheDocument();
});

test("does not go back to the list from the login when the API refused the token", async () => {
  fetchMock.mockResolvedValue(jsonResponse(401, { detail: "Invalid token." }));
  const router = createMemoryRouter(
    [
      { path: "/signup", element: <p>The sign-up page</p> },
      {
        path: "/",
        element: (
          <MedicationList
            medications={[dipirona]}
            onDeleted={() => undefined}
          />
        ),
      },
      { path: "/login", element: <p>The login page</p> },
    ],
    { initialEntries: ["/signup", "/"] },
  );
  render(<RouterProvider router={router} />);
  await confirmDeletionOf(dipirona);
  await screen.findByText("The login page");

  await act(() => router.navigate(-1));

  expect(screen.getByText("The sign-up page")).toBeInTheDocument();
});

test("stays on the page the person opened when the API refuses the token later", async () => {
  let refuseToken = () => {};
  fetchMock.mockImplementation(
    () =>
      new Promise((resolve) => {
        refuseToken = () => resolve(jsonResponse(401, {}));
      }),
  );
  openList([dipirona]);
  await confirmDeletionOf(dipirona);
  await userEvent.click(screen.getByRole("link", { name: "Leave the list" }));

  await act(async () => refuseToken());

  expect(screen.getByText("The sign-up page")).toBeInTheDocument();
});

test("moves the keyboard to the question when the confirmation opens", async () => {
  openList([dipirona]);

  await clickIn(dipirona, texts.delete);

  expect(
    screen.getByText(i18n.t("deleteQuestion", { name: dipirona.name })),
  ).toHaveFocus();
});

test("deletes nothing when Enter is pressed again on the question", async () => {
  openList([dipirona]);
  (await medicationItem(dipirona.name))
    .getByRole("button", { name: texts.delete })
    .focus();

  await userEvent.keyboard("{Enter}");
  expect(
    screen.getByText(i18n.t("deleteQuestion", { name: dipirona.name })),
  ).toBeInTheDocument();

  await userEvent.keyboard("{Enter}");

  expect(fetchMock).not.toHaveBeenCalled();
});

test("moves the keyboard back to the delete button of the medication when the person cancels", async () => {
  openList([dipirona, vitaminD]);
  await clickIn(vitaminD, texts.delete);

  await clickIn(vitaminD, texts.cancel);

  expect(
    (await medicationItem(vitaminD.name)).getByRole("button", {
      name: texts.delete,
    }),
  ).toHaveFocus();
});

test("moves the keyboard back to the confirm button when the medication is not deleted", async () => {
  fetchMock.mockImplementation(losingFocus(networkDown));
  openList([dipirona]);

  await confirmDeletionOf(dipirona);
  await screen.findByRole("alert");

  expect(
    screen.getByRole("button", { name: texts.confirmDelete }),
  ).toHaveFocus();
});

test("leaves the keyboard where the person moved it when the medication is not deleted", async () => {
  openList([dipirona]);
  const link = screen.getByRole("link", { name: "Leave the list" });
  fetchMock.mockImplementation(movingFocusTo(link, networkDown));

  await confirmDeletionOf(dipirona);
  await screen.findByRole("alert");

  expect(link).toHaveFocus();
});
