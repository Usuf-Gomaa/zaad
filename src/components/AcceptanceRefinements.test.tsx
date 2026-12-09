import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ModuleIcon } from "./ModuleIcon";
import { moduleIds } from "../app/modules";
import { GuidanceSteps } from "./GuidanceSteps";
import { EvidenceSheet } from "./EvidenceSheet";
import { ReligiousContent } from "../features/umrah/ReligiousContent";
import { draftRecords } from "../content/drafts";

afterEach(cleanup);
it("maps all eleven module IDs to decorative icons without replacing readable labels", () => {
  const { container } = render(
    <>
      {moduleIds.map((id) => (
        <ModuleIcon key={id} id={id} />
      ))}
    </>,
  );
  expect(container.querySelectorAll('svg[aria-hidden="true"]')).toHaveLength(
    11,
  );
  expect(
    new Set(
      [...container.querySelectorAll("[data-module-icon]")].map((e) =>
        e.getAttribute("data-module-icon"),
      ),
    ).size,
  ).toBe(11);
});
it("renders supplied steps as an ordered sequence and does not invent empty guidance", () => {
  const { rerender, container } = render(
    <GuidanceSteps steps={["Fixture one", "Fixture two"]} />,
  );
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  rerender(<GuidanceSteps steps={[]} />);
  expect(container).toBeEmptyDOMElement();
});
it("does not expose unapproved steps through the public stage renderer", () => {
  render(
    <ReligiousContent
      stageId="prepare"
      gender="all"
      records={[
        {
          ...draftRecords[0],
          stageId: "prepare",
          stepsAr: ["UNAPPROVED_SYNTHETIC_STEP"],
        },
      ]}
    />,
  );
  expect(
    screen.queryByText("UNAPPROVED_SYNTHETIC_STEP"),
  ).not.toBeInTheDocument();
});
it("dismisses an informational dialog on Escape or a true backdrop click, not interior clicks", () => {
  const close = vi.fn();
  render(<EvidenceSheet close={close} />);
  const dialog = screen.getByRole("dialog");
  vi.spyOn(dialog, "getBoundingClientRect").mockReturnValue({
    left: 50,
    right: 250,
    top: 50,
    bottom: 250,
  } as DOMRect);
  fireEvent.click(dialog, { clientX: 100, clientY: 100 });
  expect(close).not.toHaveBeenCalled();
  fireEvent.click(dialog, { clientX: 10, clientY: 10 });
  expect(close).toHaveBeenCalledTimes(1);
  fireEvent(dialog, new Event("cancel", { cancelable: true }));
  expect(close).toHaveBeenCalledTimes(2);
});
