import { describe, expect, it } from "vitest";
import { AxiosError, AxiosHeaders } from "axios";
import { ApiError, FormError, getError, getErrorMessages } from "./error";

const responseError = (status: number, data: unknown) =>
  new AxiosError("Request failed", "ERR_BAD_REQUEST", undefined, undefined, {
    status,
    data,
    statusText: "",
    headers: {},
    config: { headers: new AxiosHeaders() },
  });

const validationError = {
  type: "field",
  value: "",
  msg: "Name is required",
  path: "name",
  location: "body",
};

describe("getError", () => {
  it("returns an ApiError or FormError unchanged", () => {
    const apiError = new ApiError("Not found", 404);
    const formError = new FormError("Invalid", [validationError]);

    expect(getError(apiError)).toBe(apiError);
    expect(getError(formError)).toBe(formError);
  });

  it("turns a 400 with validation errors into a FormError", () => {
    const error = getError(
      responseError(400, { success: false, errors: [validationError] }),
    );

    expect(error).toBeInstanceOf(FormError);
    expect((error as FormError).errors).toEqual([validationError]);
  });

  it("uses the server's message and status for other responses", () => {
    const error = getError(
      responseError(409, { success: false, message: "Game already finished" }),
    );

    expect(error).toBeInstanceOf(ApiError);
    expect(error.message).toBe("Game already finished");
    expect((error as ApiError).status).toBe(409);
  });

  it("treats a 400 without validation errors as an ApiError", () => {
    const error = getError(
      responseError(400, { success: false, message: "Malformed JSON" }),
    );

    expect(error).toBeInstanceOf(ApiError);
    expect(error.message).toBe("Malformed JSON");
  });

  it("treats a 400 whose errors are not validation objects as an ApiError", () => {
    const error = getError(
      responseError(400, { success: false, message: "Bad", errors: ["oops"] }),
    );

    expect(error).toBeInstanceOf(ApiError);
    expect(error.message).toBe("Bad");
  });

  it("reports a timeout with a friendly message", () => {
    const error = getError(new AxiosError("timeout", "ECONNABORTED"));

    expect(error).toBeInstanceOf(ApiError);
    expect(error.message).toBe("Request timed out. Please try again.");
    expect((error as ApiError).code).toBe("ECONNABORTED");
  });

  it("falls back to the axios message when there is no response", () => {
    const error = getError(new AxiosError("Network Error", "ERR_NETWORK"));

    expect(error).toBeInstanceOf(ApiError);
    expect(error.message).toBe("Network Error");
    expect((error as ApiError).status).toBe(0);
  });

  it("wraps anything else in a generic 500 ApiError", () => {
    const error = getError(new Error("boom"));

    expect(error).toBeInstanceOf(ApiError);
    expect(error.message).toBe("Something went wrong");
    expect((error as ApiError).status).toBe(500);
  });
});

describe("getErrorMessages", () => {
  it("returns nothing when there is no error", () => {
    expect(getErrorMessages(null)).toEqual([]);
  });

  it("returns each validation message for a FormError", () => {
    const error = new FormError("Request failed", [
      validationError,
      { ...validationError, msg: "Name is too long" },
    ]);

    expect(getErrorMessages(error)).toEqual([
      "Name is required",
      "Name is too long",
    ]);
  });

  it("returns the message of an ApiError", () => {
    const error = new ApiError("Time is not in the top ten", 409);

    expect(getErrorMessages(error)).toEqual(["Time is not in the top ten"]);
  });
});
