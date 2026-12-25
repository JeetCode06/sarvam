const BAD_REQUEST = 400;

/** The visitor sent something we cannot use. The status says what is wrong. */
export class BadRequestError extends Error {
  constructor(
    message: string,
    readonly status = BAD_REQUEST,
  ) {
    super(message);
  }
}
