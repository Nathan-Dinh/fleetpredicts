export interface WrappedBody<T> {
  request: T
  meta: {
    userInformation: Record<string, unknown>
  }
}
