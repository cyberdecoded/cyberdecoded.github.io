/* ==========================================================================
   Cyber Decoded: site settings
   This is the ONLY file you need to edit to switch features on or off.
   After editing, upload this one file to the repository again.
   ========================================================================== */
window.CD_CONFIG = {

  /* Your public links */
  linkedin: "https://www.linkedin.com/in/sakthiibalan",
  siteUrl: "https://cyberdecoded.github.io",

  /* LIKES, READ COUNTS AND QUICK REACTIONS
     Works straight away with no account, using the free Abacus counter service.
     Set provider to "none" to hide all counts. */
  counter: {
    provider: "abacus",                         // "abacus" or "none"
    base: "https://abacus.jasoncameron.dev",
    namespace: "cyberdecoded-site"              // keep this the same forever, or counts restart
  },

  /* COMMENTS
     provider: "none"   -> readers are invited to comment on LinkedIn instead
               "cusdis" -> no-login comments, you approve each one (free account at cusdis.com)
               "giscus" -> comments stored in GitHub Discussions (readers need a GitHub login) */
  comments: {
    provider: "none",
    cusdis: { appId: "", host: "https://cusdis.com" },
    giscus: { repo: "cyberdecoded/cyberdecoded.github.io", repoId: "", category: "Comments", categoryId: "" }
  },

  /* PRIVATE VISITOR ANALYTICS (GoatCounter, free, no cookies)
     Paste only your code, e.g. "cyberdecoded" for https://cyberdecoded.goatcounter.com */
  goatcounter: "",

  /* EMAIL SIGN-UP
     Paste the form address from Buttondown or Kit. Leave empty to show "Follow on LinkedIn".
     Buttondown: action "https://buttondown.com/api/emails/embed-subscribe/YOURNAME", field "email"
     Kit:        action "https://app.kit.com/forms/YOURFORMID/subscriptions",      field "email_address" */
  newsletter: { action: "", field: "email" },

  /* Optional photo for the About section: upload a square photo called photo.jpg and set this to "photo.jpg" */
  photo: ""
};
