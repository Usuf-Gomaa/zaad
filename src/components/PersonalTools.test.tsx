import {
  render,
  fireEvent,
  screen,
  waitFor,
  cleanup,
} from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { useState } from "react";
import { saves } from "../db";
import { useAction } from "./PersonalTools";
afterEach(async () => {
  cleanup();
  await saves.enqueue(async () => {});
});
it("preserves a controlled field snapshot while a previous serialized write is pending", async () => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const pending = saves.enqueue(() => gate);
  const written: string[] = [];
  function Fixture() {
    const [value, setValue] = useState("old");
    const action = useAction();
    return (
      <select
        aria-label="fixture"
        value={value}
        onChange={(event) => {
          const inputValue = event.currentTarget.value;
          void action.run(async () => {
            written.push(inputValue);
            setValue(inputValue);
          });
        }}
      >
        <option value="old">old</option>
        <option value="new">new</option>
      </select>
    );
  }
  render(<Fixture />);
  fireEvent.change(screen.getByLabelText("fixture"), {
    target: { value: "new" },
  });
  expect(written).toEqual([]);
  release();
  await pending;
  await waitFor(() =>
    expect(screen.getByLabelText("fixture")).toHaveValue("new"),
  );
  expect(written).toEqual(["new"]);
});
