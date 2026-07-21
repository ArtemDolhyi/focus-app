import { beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskInput } from "../TaskInput";
import { useTaskStore } from "../../../stores/taskStore";

beforeEach(() => {
  localStorage.clear();
  useTaskStore.setState({ tasks: [], focusTaskId: null });
});

describe("TaskInput", () => {
  it("adds a task on Enter and clears the input", async () => {
    const user = userEvent.setup();
    render(<TaskInput />);
    const input = screen.getByLabelText("New task title");
    await user.type(input, "Prepare project estimate{Enter}");

    expect(useTaskStore.getState().tasks.map((t) => t.title)).toEqual([
      "Prepare project estimate",
    ]);
    expect(input).toHaveValue("");
  });

  it("does not add empty tasks", async () => {
    const user = userEvent.setup();
    render(<TaskInput />);
    await user.type(screen.getByLabelText("New task title"), "   {Enter}");
    expect(useTaskStore.getState().tasks).toHaveLength(0);
    expect(screen.getByRole("button", { name: "Add task" })).toBeDisabled();
  });

  it("clears on Escape", async () => {
    const user = userEvent.setup();
    render(<TaskInput />);
    const input = screen.getByLabelText("New task title");
    await user.type(input, "abc");
    await user.keyboard("{Escape}");
    expect(input).toHaveValue("");
  });
});
