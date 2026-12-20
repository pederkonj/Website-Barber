// Fictional sample content. Edit this file and reload index.html.
const shop = {
  name: "Stillwell",
  suffix: "Barber Co.",
  tagline: ["Good hair.", "Good company."],
  intro: "Classic cuts, clean fades, and hot towel shaves in the heart of Brooklyn.",
  about: "Pull up a chair in our neighborhood barbershop. We start with a conversation about your hair, your routine, and what you’d like to change.",
  address: ["128 Sample Street", "Brooklyn, NY 11211"],
  locale: "en-US",
  currency: "USD",
  timeZone: "America/New_York",
  timeZoneLabel: "New York",
  intervalMinutes: 15,

  // Local shop time, 24-hour clock. Use null for a closed day.
  hours: {
    Monday: ["09:00", "18:00"],
    Tuesday: ["09:00", "18:00"],
    Wednesday: ["09:00", "18:00"],
    Thursday: ["09:00", "20:00"],
    Friday: ["09:00", "20:00"],
    Saturday: ["10:00", "17:00"],
    Sunday: null,
  },

  // The first four appear on the home page before expanding the menu.
  services: [
    { name: "Classic haircut", price: 35, minutes: 30, icon: "scissors" },
    { name: "Skin fade", price: 40, minutes: 45, icon: "clipper" },
    { name: "Beard trim", price: 20, minutes: 20, icon: "razor" },
    { name: "Cut & beard trim", price: 50, minutes: 60, icon: "comb" },
    { name: "Hot towel shave", price: 30, minutes: 30, icon: "brush" },
    { name: "Wash & style", price: 20, minutes: 20, icon: "pomade" },
  ],
};
