/** Everything that can go wrong for a visitor. Each language words it itself. */
export type ProblemName =
  | "nothingHeard"
  | "unreadable"
  | "microphoneBlocked"
  | "noMicrophone"
  | "microphoneBusy"
  | "cannotRecord"
  | "callTooLong"
  | "policyUnreadable"
  | "policyTooLong"
  | "notAPolicy"
  | "offline"
  | "tooManyTries"
  | "busy"
  | "ours";
