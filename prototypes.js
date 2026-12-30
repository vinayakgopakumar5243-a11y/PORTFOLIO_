// Paste a public HTTPS prototype link between each pair of quotes.
// Empty entries stay hidden.
const prototypeLinks = {
  "pune-metro": "",
  aerofarms: "",
  "near-doc": ""
};

const prototypeLink = document.querySelector("[data-prototype]");
if (prototypeLink) {
  const url = prototypeLinks[prototypeLink.dataset.prototype]?.trim();
  if (url && /^https:\/\/[^\s/]+/i.test(url)) {
    prototypeLink.href = url;
    prototypeLink.hidden = false;
  }
}
