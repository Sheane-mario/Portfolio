// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { MarkdownEditor } from "@/components/content/markdown-editor";

afterEach(cleanup);

function EditorHarness({ onSubmit }: { onSubmit: () => void }) {
  const [value, setValue] = useState("## Saved");

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <MarkdownEditor
        name="bodyMarkdown"
        value={value}
        savedValue="## Saved"
        onChange={setValue}
        saveLabel="Save article"
      />
    </form>
  );
}

describe("MarkdownEditor", () => {
  it("updates the live preview and cancels back to persisted content", () => {
    render(<EditorHarness onSubmit={() => undefined} />);

    const editor = screen.getByLabelText("Markdown");
    fireEvent.change(editor, { target: { value: "## Unsaved preview" } });

    expect(
      screen.getByRole("heading", { name: "Unsaved preview" }),
    ).toBeTruthy();
    expect(screen.getByText("Unsaved Markdown changes")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Cancel edits" }));

    expect(screen.getByRole("heading", { name: "Saved" })).toBeTruthy();
    expect(screen.getByText("Markdown matches saved content")).toBeTruthy();
  });

  it("submits the enclosing form through its save action", () => {
    const onSubmit = vi.fn();
    render(<EditorHarness onSubmit={onSubmit} />);

    fireEvent.click(screen.getByRole("button", { name: "Save article" }));

    expect(onSubmit).toHaveBeenCalledOnce();
  });
});
