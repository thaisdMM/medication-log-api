import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { expect, test } from "vitest";
import { resources } from "../i18n/resources.ts";
import { TextField } from "./TextField.tsx";

const texts = resources.en.translation;

function renderPasswordField() {
  render(
    <TextField
      name="password"
      label="Password"
      type="password"
      autoComplete="current-password"
    />,
  );
}

test("starts with the password hidden", () => {
  renderPasswordField();

  expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
});

test("shows the password when the person asks to see it", async () => {
  renderPasswordField();

  await userEvent.click(
    screen.getByRole("button", { name: texts.showPassword }),
  );

  expect(screen.getByLabelText("Password")).toHaveAttribute("type", "text");
});

test("hides the password again when the person asks", async () => {
  renderPasswordField();
  await userEvent.click(
    screen.getByRole("button", { name: texts.showPassword }),
  );

  await userEvent.click(
    screen.getByRole("button", { name: texts.hidePassword }),
  );

  expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
});

test("offers no button to show a field that is not a password", () => {
  render(
    <TextField name="email" label="Email" type="email" autoComplete="email" />,
  );

  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});
