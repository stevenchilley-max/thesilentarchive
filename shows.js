// Add new gigs in Bandsintown for Artists. These entries are the local
// poster, offline backup and archive. Keep them in step if a date changes.
// Use YYYY-MM-DD. Leave out 'doors' if the time isn't confirmed.
// For UK doors, use e.g. 19:00+00:00 in GMT or 19:00+01:00 in BST.
// Optional 'tickets' and 'video' fields take links. 'pastInfo' replaces
// the description after the gig. Set it to "" to hide old announcements.
const shows = [
  {
    date: "2027-01-23",
    venue: "The Horn",
    city: "St Albans",
    address: "Victoria Street, St Albans, AL1 3TE",
    website: "https://www.thehorn.co.uk/",
    info: "Doors and ticket details to follow.",
    pastInfo: "",
  },
  {
    date: "2026-12-20",
    venue: "The Dublin Castle",
    bandsintown: "109130772-the-silent-archive-at-the-dublin-castle",
    city: "Camden, London",
    address: "94 Parkway, Camden, London, NW1 7AN",
    website: "https://thedublincastle.com/",
    doors: "19:00+00:00",
    info: "£7 on the door. We’re opening for The Standard Issues and She Sells Sin.",
    pastInfo: "With The Standard Issues and She Sells Sin.",
  },
  {
    date: "2026-12-10",
    venue: "Club 85",
    city: "Hitchin",
    address: "74–77 Whinbush Road, Hitchin, SG5 1PZ",
    website: "https://club-85.co.uk/",
    info: "With Buried On Sunday, The Nevers and Storm Deva.",
  },
  {
    date: "2026-07-16",
    venue: "Club 85",
    city: "Hitchin",
    address: "74–77 Whinbush Road, Hitchin, SG5 1PZ",
    website: "https://club-85.co.uk/",
    info: "Eight songs, from Disarm to Fold.",
    video: "archive.html#live-set",
  },
];
