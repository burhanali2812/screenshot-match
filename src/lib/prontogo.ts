export const RESERVATION_SECONDS = 30;
export const INITIAL_RADIUS_KM = 10;
export const SEARCH_POOL_SECONDS = 180;
export type RequestStatus =
  | "searching"
  | "offers"
  | "reserved"
  | "expired"
  | "confirmed"
  | "on-way"
  | "arrived"
  | "inspection"
  | "in-progress"
  | "completed"
  | "cancelled"
  | "no-provider";
export type Diagnosis = {
  category: string;
  title: string;
  symptoms: string[];
  causes: string[];
  checks: string[];
  questions: string[];
  safety: boolean;
};
export type ServiceRequest = {
  id: string;
  category: string;
  title: string;
  description: string;
  symptoms: string;
  notes: string;
  location: string;
  status: RequestStatus;
  provider: string;
  worker: string;
  inspectionFee: number;
  repairFee: number;
  approved: boolean;
  resolved: boolean | null;
  rating: number;
  feedback: string;
  created: string;
  radius: number;
  diagnosis?: Diagnosis;
  reservationStarted?: number;
  attachments: string[];
  history: string[];
};
export function diagnose(text: string): Diagnosis {
  const t = text.toLowerCase();
  const safety = /brake fail|fuel leak|gas leak|exposed wir|sparks|burning smell/.test(t);
  let category = "Home Appliances",
    questions = [
      "When did this problem begin?",
      "Is the appliance turning on?",
      "Have you noticed an unusual sound or smell?",
    ],
    causes = ["A worn component or loose connection", "A power supply issue"],
    checks = [
      "Stop using the appliance if it smells hot or shows damage.",
      "Check the external power connection without opening the appliance.",
    ];
  if (/motorcycle|bike|motorbike|موٹرسائیکل/.test(t)) {
    category = "Motorcycle";
    questions = [
      "Does it stop while riding, or fail to start?",
      "Does the starter still work?",
      "Did the problem begin after rain or washing?",
    ];
    causes = [
      "Moisture affecting ignition connectors",
      "Spark plug moisture",
      "A fuel supply issue",
    ];
    checks = [
      "Move the motorcycle to a dry, safe location.",
      "Look for visible external damage.",
      "Do not touch exposed electrical wiring.",
    ];
  } else if (/\bac\b|air condition|fridge|cooling/.test(t)) {
    category = "AC & Fridge";
    questions = [
      "Is it running but not cooling, or not turning on?",
      "When were the filters last cleaned?",
      "Do you hear an unusual sound or see a leak?",
    ];
    causes = ["Restricted airflow from a dirty filter", "A refrigerant or compressor issue"];
    checks = [
      "Check that the temperature setting is correct.",
      "Switch it off if there is a burning smell.",
      "Do not open refrigerant lines.",
    ];
  } else if (/water|pipe|sink|leak|tap/.test(t)) {
    category = "Plumbing";
    questions = [
      "Where is the leak coming from?",
      "Is it a constant leak or only when the tap runs?",
      "Can you safely reach the water shut-off valve?",
    ];
    causes = ["A worn seal or loose connection", "A damaged pipe"];
    checks = ["Turn off the water supply if safe.", "Keep water away from electrical outlets."];
  } else if (/laptop|mobile|phone|computer/.test(t)) {
    category = "Mobile & Laptop";
    questions = [
      "Is the device overheating, or not turning on?",
      "Does this happen while charging or during use?",
      "Has it been exposed to liquid or recently dropped?",
    ];
    causes = ["Blocked ventilation or battery wear", "A charging or internal component issue"];
    checks = [
      "Turn off the device and disconnect the charger.",
      "Do not open or puncture a swollen battery.",
    ];
  } else if (/electric|power|wiring|sparks/.test(t)) {
    category = "Electrical";
    questions = [
      "Is the issue affecting one outlet or the whole home?",
      "Does the circuit breaker trip?",
      "Have you noticed sparks or a burning smell?",
    ];
    causes = ["An overloaded circuit", "A faulty connection or appliance"];
    checks = [
      "Stop using the affected outlet.",
      "Do not touch exposed wires.",
      "Contact a qualified electrician.",
    ];
  }
  if (safety)
    checks = [
      "Stop use immediately and keep a safe distance.",
      "Do not attempt a repair yourself.",
      "Contact a qualified professional; contact local emergency services if there is immediate danger.",
    ];
  return { category, title: text, symptoms: [text], causes, checks, questions, safety };
}
export function followUp(category:string,index:number,answer:string,fallback:string){
  const a=answer.toLowerCase();
  if(category==='Motorcycle'&&index===1){
    if(a.includes('riding'))return 'When it stops while riding, does the starter still turn the engine?';
    if(a.includes('start'))return 'When it fails to start, does the starter turn the engine or stay silent?';
  }
  if(category==='AC & Fridge'&&index===1&&/run|cool/.test(a))return 'Since it runs without cooling, when were the air filters last cleaned?';
  if(category==='Mobile & Laptop'&&index===1&&/heat|hot/.test(a))return 'Does the overheating happen while charging or during normal use?';
  if(category==='Plumbing'&&index===1)return `For the leak you described (${answer}), is water flowing constantly or only when the tap runs?`;
  if(index===2&&/not sure|don't know|don’t know/.test(a))return 'That’s okay. Do not open or inspect internal components. Have you noticed any visible leak, unusual smell or external damage?';
  return fallback;
}
export function suggestedReplies(category:string,index:number){
 const responses:Record<string,string[][]>={
 'Motorcycle':[['Stops while riding','Fails to start','I’m not sure'],['Yes','No','I’m not sure'],['Yes, after rain','No','I’m not sure']],
 'AC & Fridge':[['It runs but doesn’t work properly','It won’t turn on','I’m not sure'],['Recently','More than a year ago','I’m not sure'],['Unusual sound','Visible leak','Neither']],
 'Plumbing':[['Under the sink','At a pipe connection','I’m not sure'],['Constantly','Only when the tap runs','I’m not sure'],['Yes','No','I’m not sure']],
 'Mobile & Laptop':[['Overheating','It won’t turn on','I’m not sure'],['While charging','During normal use','Both'],['Liquid exposure','Recently dropped','Neither']],
 'Electrical':[['One outlet','Whole home','I’m not sure'],['Yes','No','I’m not sure'],['Sparks or burning smell','No','I’m not sure']]
 };
 return responses[category]?.[index]??['Yes','No','I’m not sure'];
}
export function reservationRemaining(start: number, now: number) {
  return Math.max(0, RESERVATION_SECONDS - Math.floor((now - start) / 1000));
}
export function canConfirmReservation(status: RequestStatus, start: number, now: number) {
  return status === "reserved" && reservationRemaining(start, now) > 0;
}
export function canCancel(status: RequestStatus) {
  return ["searching", "offers", "reserved", "expired", "confirmed", "no-provider"].includes(
    status,
  );
}
export function totalCharges(r: Pick<ServiceRequest, "inspectionFee" | "repairFee" | "approved">) {
  return r.inspectionFee + (r.approved ? r.repairFee : 0);
}
export const statusLabels: Record<RequestStatus, string> = {
  searching: "Finding providers",
  offers: "Offers received",
  reserved: "Confirm your worker",
  expired: "Reservation expired",
  confirmed: "Worker confirmed",
  "on-way": "Worker on the way",
  arrived: "Worker arrived",
  inspection: "Repair approval needed",
  "in-progress": "Service in progress",
  completed: "Service completed",
  cancelled: "Cancelled",
  "no-provider": "No provider available",
};
