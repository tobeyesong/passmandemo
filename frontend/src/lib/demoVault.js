/** @format */
import { indexVault } from "./vaultSearch";

// The sample vault is bundled with the UI and never sent to the shared API.
// Only .example hosts and deliberately fictional, nonfunctional values belong here.
const passwords = [
  {
    _id: "studio",
    url: "studio.example",
    username: "maya.chen",
    notes: "Portfolio editor and studio booking calendar.",
    sample: "Demo-Only-Pixel",
  },
  {
    _id: "gallery",
    url: "gallery.example",
    username: "maya@studio.example",
    notes: "Private client previews and final photo selects.",
    sample: "Demo-Only-Lens",
  },
  {
    _id: "print",
    url: "printlab.example",
    username: "maya.print",
    notes: "Proofs and paper orders for the Shoreline series.",
    sample: "Demo-Only-Cotton",
  },
  {
    _id: "cloud",
    url: "archive.example",
    username: "studio.backup",
    notes: "Offsite copies of RAW files and edited collections.",
    sample: "Demo-Only-Cedar",
  },
  {
    _id: "tickets",
    url: "rail.example",
    username: "maya.weekends",
    notes: "Train bookings and travel receipts.",
    sample: "Demo-Only-Valley",
  },
  {
    _id: "supply",
    url: "rentals.example",
    username: "maya.gear",
    notes: "Lenses, lighting kits and weekend equipment rentals.",
    sample: "Demo-Only-Tripod",
  },
  {
    _id: "journals",
    url: "journal.example",
    username: "maya.writes",
    notes: "Field notes and drafts for the monthly newsletter.",
    sample: "Demo-Only-Folio",
  },
  {
    _id: "workshop",
    url: "darkroom.example",
    username: "maya.film",
    notes: "Film scans and community workshop reservations.",
    sample: "Demo-Only-Grain",
  },
];

const notes = [
  {
    _id: "coast",
    title: "Shoreline shoot",
    caption:
      "Meet Jules at the north pier before sunrise. Pack the wide lens, spare batteries and a dry bag. Capture a clean frame of the dunes for the cover.",
  },
  {
    _id: "proofs",
    title: "Print proof checklist",
    caption:
      "Order the Shoreline proofs on matte cotton. Compare the shadow detail in daylight, then mark the crop on the back of each print.",
  },
  {
    _id: "travel",
    title: "Weekend rail trip",
    caption:
      "Reserve a window seat on the coast side. Leave the tripod at the studio and take the small film camera. Save the return ticket offline.",
  },
  {
    _id: "gallery",
    title: "Gallery handoff",
    caption:
      "Export the client selects in sRGB. Keep print files in a separate folder. Check the mobile gallery before sending the preview.",
  },
  {
    _id: "cafe",
    title: "Café portraits",
    caption:
      "Use the corner table by the east window. Ask for a plain mug, turn off the overhead light and bring a white reflector.",
  },
  {
    _id: "archive",
    title: "Studio backup routine",
    caption:
      "Copy each shoot to the working drive and archive. Open a few RAW files from both copies before reusing the memory cards.",
  },
];

// Wallet samples have no payment details beyond a four-character display suffix.
export const wallet = [
  {
    _id: "studio",
    title: "Studio expenses",
    issuer: "Tidal House",
    lastFour: "4812",
    description: "Equipment rentals, lighting and studio supplies.",
    color: "from-slate-950 via-cyan-900 to-teal-600",
  },
  {
    _id: "travel",
    title: "Weekend travel",
    issuer: "Cloudline",
    lastFour: "0627",
    description: "Train tickets and stays for photography trips.",
    color: "from-indigo-950 via-violet-800 to-fuchsia-500",
  },
  {
    _id: "print",
    title: "Print orders",
    issuer: "Ochre Works",
    lastFour: "3954",
    description: "Gallery proofs, cotton paper and custom frames.",
    color: "from-rose-950 via-rose-800 to-orange-400",
  },
];

export const demoEntries = indexVault(passwords, notes, wallet);
export const demoFavorites = ["wallet:studio", "note:coast", "password:studio"];
