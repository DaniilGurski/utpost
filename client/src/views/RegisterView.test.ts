import { cleanup, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { post } from "../api";
import { fail, success } from "../lib/result";
import { getToken } from "../lib/token";
import { useAuthStore } from "../stores/auth";
import RegisterView from "./RegisterView.vue";

vi.mock("../api", () => ({ post: vi.fn() }));

const push = vi.fn();
const query: { redirect?: string } = {};
vi.mock("vue-router", () => ({
  useRouter: () => ({ push }),
  useRoute: () => ({ query }),
}));

const mockedPost = vi.mocked(post);

const renderView = () =>
  render(RegisterView, {
    global: { stubs: { RouterLink: { template: "<a><slot /></a>" } } },
  });

const fillAndSubmit = async () => {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Namn"), "  Anna Berg ");
  await user.type(screen.getByLabelText("E-post"), "anna@example.com");
  await user.type(screen.getByLabelText("Lösenord"), "hemligt123");
  await user.click(screen.getByRole("button", { name: "Skapa konto" }));
};

beforeEach(() => {
  setActivePinia(createPinia());
  useAuthStore().logout();
  query.redirect = "/tours/new";
});

afterEach(() => {
  cleanup();
  push.mockClear();
  mockedPost.mockReset();
});

describe("RegisterView (#18)", () => {
  it("taken e-mail: the API's error is shown as an alert, no token is stored", async () => {
    mockedPost.mockResolvedValue(
      fail({ message: "e-posten är redan registrerad", status: 409 }),
    );
    renderView();
    await fillAndSubmit();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "e-posten är redan registrerad",
    );
    expect(getToken()).toBeNull();
    expect(push).not.toHaveBeenCalled();
  });

  it("new account: sends a trimmed name, logs the user in, and goes where they were headed", async () => {
    mockedPost.mockResolvedValue(
      success({
        token: "jwt-fran-api",
        user: {
          id: 13,
          email: "anna@example.com",
          display_name: "Anna Berg",
          role: "member",
          created_at: "",
        },
      }),
    );
    renderView();
    await fillAndSubmit();

    expect(mockedPost).toHaveBeenCalledWith("/auth/register", {
      email: "anna@example.com",
      password: "hemligt123",
      displayName: "Anna Berg",
    });
    expect(getToken()).toBe("jwt-fran-api");
    expect(useAuthStore().user?.display_name).toBe("Anna Berg");
    expect(localStorage.length).toBe(0);
    expect(push).toHaveBeenCalledWith("/tours/new");
  });
});
