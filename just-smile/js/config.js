/* ============================================================
   JUST SMILE: BUSINESS SETTINGS
   ------------------------------------------------------------
   This is the only file you need to edit to update your
   details. Type between the "quotation marks", save the file,
   and every page updates by itself.

   Anything left empty ("") shows on the website as a dashed
   label such as "Add account number", so you can see what is
   still missing. Fill everything in before you go live.
   ============================================================ */

window.JUST_SMILE = {

  /* ---------- 1. WHATSAPP ----------
     Country code + number. Digits only: no +, no spaces, and no
     zero before the number.
     Pattern: country code 00, number 0123456789 -> "00123456789" */
  whatsappNumber: "",

  // The friendly message that is already typed when a visitor taps WhatsApp.
  whatsappMessage: "Hello Just Smile! I would like to know more about sending a surprise call to someone special.",

  /* ---------- 2. CONTACT DETAILS ---------- */
  email: "",
  supportHours: "",      // when you reply to messages
  instagram: "",         // full link, starting with https://

  /* ---------- 3. BANK TRANSFER DETAILS ---------- */
  bank: {
    bankName: "",
    accountTitle: "",
    accountNumber: "",
    iban: ""             // leave empty if you do not use one (the row is hidden)
  },

  /* ---------- 4. PACKAGES ----------
     Names and descriptions below are suggestions. Change them freely.
     Write the price with its currency, exactly as it should appear.
     Copy a whole { ... } block to add a package; delete one to remove it.
     Set featured: true on the package you want to highlight.
     photo is the picture on the card; photoText describes it for
     people who cannot see it.
     Keep each id short, unique and without spaces. */
  packages: [
    {
      id: "little-smile",
      photo: "assets/images/package-little-640.webp",
      photoText: "A couple laughing together",
      name: "Little Smile",
      duration: "",
      price: "",
      description: "A warm surprise call that shares your message and lets them know you are thinking of them.",
      featured: false
    },
    {
      id: "big-smile",
      photo: "assets/images/package-big-640.webp",
      photoText: "A mother and daughter hugging outdoors",
      name: "Big Smile",
      duration: "",
      price: "",
      description: "A surprise call with more room for your story, your memories and everything you want to say.",
      featured: true
    },
    {
      id: "destiny-smile",
      photo: "assets/images/package-destiny-640.webp",
      photoText: "A couple in celebration clothes laughing together",
      name: "Destiny Smile",
      duration: "",
      price: "",
      description: "Our fullest surprise call, for the people and the days that mean the most to you.",
      featured: false
    }
  ],

  /* ---------- 5. RECEIVING ORDERS ----------
     Leave this empty and orders are sent through WhatsApp: the form
     writes the order as a message and the customer presses Send.

     To receive orders by email instead, create a form with a service
     such as Formspree and paste its https:// link here. */
  orderEndpoint: "",

  // Extra fields some form services ask for, e.g. { access_key: "..." }
  orderEndpointFields: {}
};
