import mechanic from "@/assets/mechanic.asset.json";
import ac from "@/assets/ac.asset.json";
import plumber from "@/assets/plumber.asset.json";
export const providers = [
  {
    name: "Ali Motorcycle Workshop",
    category: "Motorcycle",
    image: mechanic.url,
    rating: "4.8",
    reviews: "42",
    distance: "1.2 km",
    worker: "Ali Raza",
    initials: "AR",
    fee: 300,
  },
  {
    name: "CoolCare AC Services",
    category: "AC & Fridge",
    image: ac.url,
    rating: "4.9",
    reviews: "68",
    distance: "2.1 km",
    worker: "Usman Ali",
    initials: "UA",
    fee: 500,
  },
  {
    name: "Reliable Plumbing Co.",
    category: "Plumbing",
    image: plumber.url,
    rating: "4.7",
    reviews: "35",
    distance: "1.8 km",
    worker: "Hassan Ahmed",
    initials: "HA",
    fee: 350,
  },
];
