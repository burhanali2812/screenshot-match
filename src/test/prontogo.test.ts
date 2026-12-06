import { describe, expect, it } from "vitest";
import {
  RESERVATION_SECONDS,
  INITIAL_RADIUS_KM,
  SEARCH_POOL_SECONDS,
  reservationRemaining,
  canConfirmReservation,
  diagnose,
  totalCharges,
  followUp,
} from "@/lib/prontogo";
describe("ProntoGo customer workflow rules", () => {
  it("starts discovery in a 10 km radius", () => expect(INITIAL_RADIUS_KM).toBe(10));
  it("uses an approximately three minute provider response pool", () =>
    expect(SEARCH_POOL_SECONDS).toBe(180));
  it("gives exactly 30 seconds to confirm a reserved worker", () => {
    expect(RESERVATION_SECONDS).toBe(30);
    expect(reservationRemaining(1000, 1000)).toBe(30);
    expect(reservationRemaining(1000, 30000)).toBe(1);
    expect(reservationRemaining(1000, 31000)).toBe(0);
  });
  it("does not confirm an expired reservation", () => {
    expect(canConfirmReservation("reserved", 1000, 30000)).toBe(true);
    expect(canConfirmReservation("reserved", 1000, 31000)).toBe(false);
    expect(canConfirmReservation("offers", 1000, 2000)).toBe(false);
  });
  it("excludes unapproved repair charges from settlement", () => {
    expect(totalCharges({ inspectionFee: 300, repairFee: 1800, approved: false })).toBe(300);
    expect(totalCharges({ inspectionFee: 300, repairFee: 1800, approved: true })).toBe(2100);
  });
  it("asks different follow-ups for motorcycle and plumbing symptoms", () => {
    const bike = diagnose("My motorcycle stops after rain");
    const pipe = diagnose("Water is leaking from a pipe");
    expect(bike.category).toBe("Motorcycle");
    expect(pipe.category).toBe("Plumbing");
    expect(bike.questions[0]).not.toBe(pipe.questions[0]);
  });
  it('uses the customer answer to choose a relevant follow-up',()=>{
    expect(followUp('Motorcycle',1,'Stops while riding','fallback')).not.toBe(followUp('Motorcycle',1,'Fails to start','fallback'));
  });
  it('does not mistake a laptop battery issue for AC repair',()=>expect(diagnose('My laptop battery is not charging').category).toBe('Mobile & Laptop'));
  it.each(["brake failure", "fuel leakage", "gas leakage", "exposed wiring"])(
    "flags %s as safety-critical",
    (issue) => {
      expect(diagnose(issue).safety).toBe(true);
      expect(diagnose(issue).checks[0]).toBe("Stop use immediately and keep a safe distance.");
    },
  );
});
