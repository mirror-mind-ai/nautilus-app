/**
 * CR313: one send at a time through the stretch where the draft is still in the composer and no run
 * is reserved yet. `enter` returns the way out for this send, or nothing when another send holds the
 * gate. Each way out frees only its own hold and may be used more than once, which matters because
 * both the reservation and the end of the send use it, and a send that ends long after another has
 * entered must not free that other one.
 */
export type SendAdmissionGate = {
  enter(): (() => void) | undefined;
};

export function createSendAdmissionGate(): SendAdmissionGate {
  let holder: symbol | undefined;
  return {
    enter() {
      if (holder) return undefined;
      const mine = Symbol("send");
      holder = mine;
      return () => {
        if (holder === mine) holder = undefined;
      };
    },
  };
}
