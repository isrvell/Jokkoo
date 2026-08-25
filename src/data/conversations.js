export const conversations = [
  {
    id: 1,
    with: { name: "Amina Diallo", avatar: "https://i.pravatar.cc/150?img=1", role: "Product Designer" },
    messages: [
      { id: 1, from: "them", text: "Hi! I saw your project brief. The fintech dashboard sounds exciting - I'd love to discuss the scope.", time: "2025-08-09T10:30:00" },
      { id: 2, from: "me", text: "Hey Amina! Thanks for reaching out. Are you available for a quick call this week?", time: "2025-08-09T10:45:00" },
      { id: 3, from: "them", text: "Absolutely! How about Thursday at 2pm? I can share some relevant case studies beforehand.", time: "2025-08-09T11:00:00" },
      { id: 4, from: "me", text: "Perfect, Thursday works. Looking forward to it!", time: "2025-08-09T11:05:00" },
    ],
    lastActive: "2025-08-09T11:05:00",
    unread: 0,
  },
  {
    id: 2,
    with: { name: "Kofi Mensah", avatar: "https://i.pravatar.cc/150?img=3", role: "Full-Stack Developer" },
    messages: [
      { id: 1, from: "them", text: "I can start on the API integration next Monday. Want me to set up the repo?", time: "2025-08-08T16:00:00" },
      { id: 2, from: "me", text: "Yes please! Use the same stack we discussed - Node + Postgres.", time: "2025-08-08T16:15:00" },
      { id: 3, from: "them", text: "On it. I'll push the boilerplate tonight and share access.", time: "2025-08-08T16:20:00" },
    ],
    lastActive: "2025-08-08T16:20:00",
    unread: 1,
  },
  {
    id: 3,
    with: { name: "Sarah Chen", avatar: "https://i.pravatar.cc/150?img=5", role: "Brand Strategist" },
    messages: [
      { id: 1, from: "them", text: "Here's the mood board for the rebrand. Let me know your thoughts!", time: "2025-08-07T09:00:00" },
      { id: 2, from: "me", text: "Love the direction! The color palette feels fresh. Can we explore more serif options for the wordmark?", time: "2025-08-07T14:30:00" },
      { id: 3, from: "them", text: "Sure thing! I'll prepare 3 serif variations by EOD tomorrow.", time: "2025-08-07T14:45:00" },
      { id: 4, from: "them", text: "Just sent the serif explorations to your email - check when you get a chance!", time: "2025-08-08T18:00:00" },
    ],
    lastActive: "2025-08-08T18:00:00",
    unread: 1,
  },
  {
    id: 4,
    with: { name: "Marcus Johnson", avatar: "https://i.pravatar.cc/150?img=8", role: "Motion Designer" },
    messages: [
      { id: 1, from: "me", text: "Hey Marcus, would you be interested in creating some micro-interactions for our app?", time: "2025-08-06T11:00:00" },
      { id: 2, from: "them", text: "Definitely! What kind of interactions are you thinking? Transitions, loading states, button feedback?", time: "2025-08-06T12:30:00" },
      { id: 3, from: "me", text: "All of the above! Let me send you the figma file with the screens that need animation.", time: "2025-08-06T12:45:00" },
    ],
    lastActive: "2025-08-06T12:45:00",
    unread: 0,
  },
];
