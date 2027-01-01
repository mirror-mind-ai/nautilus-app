import { describe, expect, it } from "vitest";
import appSource from "../app/App.tsx?raw";
import { createSendAdmissionGate } from "../domain/sendAdmissionGate";

// CR313. Typing a message and pressing Enter twice sent it twice and the second send failed. The send
// checks that it may start, then awaits the durable conversation and the transcript, and only after
// those reserves the run and clears the draft. A second Enter inside that window found the same
// draft and the same open guards.
describe("CR313: a send admits one Enter until it has reserved its run", () => {
  it("lets one send in and refuses the next until the first leaves", () => {
    const gate = createSendAdmissionGate();
    const leave = gate.enter();
    expect(leave).toBeTypeOf("function");
    expect(gate.enter()).toBeUndefined();
    leave?.();
    expect(gate.enter()).toBeTypeOf("function");
  });

  it("leaving twice, as the reservation and the end of the send both do, harms nothing", () => {
    const gate = createSendAdmissionGate();
    const leave = gate.enter();
    leave?.();
    leave?.();
    expect(gate.enter()).toBeTypeOf("function");
  });

  it("does not let a send that ends late free the hold of one that entered after it", () => {
    const gate = createSendAdmissionGate();
    const first = gate.enter();
    first?.();
    const second = gate.enter();
    first?.();
    expect(gate.enter()).toBeUndefined();
    second?.();
    expect(gate.enter()).toBeTypeOf("function");
  });

  it("is what generatePacket stands behind, released when the run is reserved and when the send ends", () => {
    const start = appSource.indexOf("async function generatePacket(");
    const wrapperEnd = appSource.indexOf("async function startPacket(", start);
    const wrapper = appSource.slice(start, wrapperEnd);
    expect(wrapper).toContain("const leaveGate = sendAdmissionGate.enter();");
    expect(wrapper).toContain("if (!leaveGate) return;");
    expect(wrapper).toMatch(/\} finally \{\n\s+leaveGate\(\);/);
    const body = appSource.slice(wrapperEnd, appSource.indexOf("setRunStartReservation(runtimeIdentity);", wrapperEnd) + 200);
    expect(body).toMatch(/setRunStartReservation\(runtimeIdentity\);\s*leaveGate\(\);/);
  });
});
