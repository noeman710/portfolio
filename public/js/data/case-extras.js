/* Case study extras: user flows, personas and low-fidelity screens.
   Merged into filesystem[id].data so the case viewer can render them.

   flows:    [{ title, who, basis, insight, steps: [{ t: 'start'|'step'|'decision'|'end', label, sys, mood: 'u'|'f'|'d', pain?: {text, fix}, no? }] }]
             sys = what the page or system does (second lane), pain = friction point and the design fix.
   personas: [{ name, age, role, quote, goals: [], frustrations: [], habits: [], img? }]
   screens:  [{ src, caption }]   (low-fidelity wireframes, files in /assets/images/projects/lowfi/)
   Sections with no data stay hidden.
   Private Mediassive flows live in lib/private/mediassive.json instead (served after unlock). */
(function () {
  const caseExtras = {
  "ruvaty": {
    "flows": [
      {
        "title": "Coming-soon page to waitlist",
        "who": "Agency owner, freelance social media manager or creator",
        "basis": "Shipped page. Sign-up data will show where visitors drop off.",
        "insight": "The longest section is trust, because that is where social media managers hesitate before giving an email.",
        "steps": [
          {
            "t": "start",
            "label": "Lands on the coming-soon page",
            "sys": "Calm hero states the promise: calm from chaos",
            "mood": "u"
          },
          {
            "t": "step",
            "label": "Reads what Ruvaty is",
            "sys": "Short principles, no wall of features",
            "mood": "f"
          },
          {
            "t": "step",
            "label": "Reaches the trust section",
            "sys": "Explains encryption, revocable access, nothing sold",
            "mood": "d",
            "pain": {
              "text": "Managers are wary of any tool that touches client accounts.",
              "fix": "A full trust section plus Privacy and Terms pages, in plain words."
            }
          },
          {
            "t": "decision",
            "label": "Do I trust it?",
            "sys": "Legal pages open in readable language",
            "mood": "f",
            "no": "Opens Privacy Policy and Terms, then returns"
          },
          {
            "t": "step",
            "label": "Joins the waitlist",
            "sys": "One field: email, with inline check",
            "mood": "u"
          },
          {
            "t": "end",
            "label": "Sees the confirmation",
            "sys": "Early-access message, nothing more to do",
            "mood": "u"
          }
        ]
      }
    ],
    "personas": [],
    "screens": []
  },
  "roux": {
    "flows": [
      {
        "title": "Client to booked shoot",
        "who": "Brand, model or person looking for a photographer",
        "basis": "Concept project. Flow rests on my assumptions about the audience, not on user testing.",
        "insight": "Imagery leads and type stays quiet, so a client judges the studio's eye in seconds, then books a shoot.",
        "steps": [
          {
            "t": "start",
            "label": "Lands on the hero",
            "sys": "Full-bleed photograph taken by the studio",
            "mood": "u"
          },
          {
            "t": "step",
            "label": "Scans the four kinds of shoot",
            "sys": "Fashion, editorial, portrait, campaign work",
            "mood": "u"
          },
          {
            "t": "step",
            "label": "Opens a story",
            "sys": "Captions show what was shot and for whom",
            "mood": "f",
            "pain": {
              "text": "Clients are hiring a photographer's eye, not a list of services.",
              "fix": "Sections show the studio's own shoots, not service categories."
            }
          },
          {
            "t": "decision",
            "label": "Would they shoot me this well?",
            "sys": "Pacing keeps the next image one scroll away",
            "mood": "f",
            "no": "Keeps browsing other shoots, or leaves"
          },
          {
            "t": "step",
            "label": "Opens the contact section",
            "sys": "Clear call to book a shoot",
            "mood": "u"
          },
          {
            "t": "end",
            "label": "Sends a shoot enquiry",
            "sys": "Short form: type of shoot, date, details",
            "mood": "u"
          }
        ]
      }
    ],
    "personas": [],
    "screens": []
  },
  "sura": {
    "flows": [
      {
        "title": "Visitor to next step",
        "who": "Business owner comparing growth agencies",
        "basis": "Concept project. Flow rests on my assumptions about the audience, not on user testing.",
        "insight": "Proof comes before the pitch, so trust is earned before any ask.",
        "steps": [
          {
            "t": "start",
            "label": "Lands on the hero",
            "sys": "One clear offer, obsidian-tech look",
            "mood": "u"
          },
          {
            "t": "step",
            "label": "Understands the offer",
            "sys": "Headline and subline answer what and for whom",
            "mood": "u"
          },
          {
            "t": "step",
            "label": "Scans the data-driven sections",
            "sys": "Numbers and charts as proof",
            "mood": "f",
            "pain": {
              "text": "Agencies all promise results, so visitors doubt them.",
              "fix": "Data-led layout shows proof first and claims second."
            }
          },
          {
            "t": "decision",
            "label": "Do the results convince me?",
            "sys": "Proof repeats near the call to action",
            "mood": "f",
            "no": "Re-reads the numbers, or leaves"
          },
          {
            "t": "step",
            "label": "Reviews the services",
            "sys": "Short, scannable service blocks",
            "mood": "u"
          },
          {
            "t": "end",
            "label": "Takes the next step",
            "sys": "Contact call to action",
            "mood": "u"
          }
        ]
      }
    ],
    "personas": [],
    "screens": []
  },
  "entclinic": {
    "flows": [
      {
        "title": "Worry to booked consultation",
        "who": "Patient in Tangier, usually on a phone, in French or Arabic",
        "basis": "Real project. Flow drawn from the shipped design and brief.",
        "insight": "Booking stays visible on every screen, so the path from worry to appointment is short.",
        "steps": [
          {
            "t": "start",
            "label": "Lands on the site in FR or AR",
            "sys": "Language switch is visible at once",
            "mood": "f",
            "pain": {
              "text": "Patients are worried and often on a small screen.",
              "fix": "Mobile-first layout with large tap targets."
            }
          },
          {
            "t": "step",
            "label": "Finds their concern",
            "sys": "Service list in plain language",
            "mood": "u"
          },
          {
            "t": "step",
            "label": "Checks the doctor",
            "sys": "Credentials and Google reviews",
            "mood": "f",
            "pain": {
              "text": "Health decisions need reassurance first.",
              "fix": "Trust signals sit next to the booking action."
            }
          },
          {
            "t": "decision",
            "label": "Do I feel reassured?",
            "sys": "Clinic details one tap away",
            "mood": "f",
            "no": "Reads more about the clinic, then returns"
          },
          {
            "t": "step",
            "label": "Chooses how to book",
            "sys": "Form, WhatsApp or phone call",
            "mood": "u"
          },
          {
            "t": "end",
            "label": "Consultation booked",
            "sys": "Confirmation in the chosen channel",
            "mood": "u"
          }
        ]
      }
    ],
    "personas": [],
    "screens": []
  },
  "luma": {
    "flows": [
      {
        "title": "From wow to purchase decision",
        "who": "Tech-curious buyer new to AR eyewear",
        "basis": "Concept project. Flow rests on my assumptions about the audience, not on user testing.",
        "insight": "Technical proof arrives right when doubt appears, after the emotional hero.",
        "steps": [
          {
            "t": "start",
            "label": "Lands on the hero",
            "sys": "Emotional product moment, one message",
            "mood": "u"
          },
          {
            "t": "step",
            "label": "Scrolls the features",
            "sys": "Benefits shown, not listed",
            "mood": "u"
          },
          {
            "t": "step",
            "label": "Reaches the technical section",
            "sys": "Specs and how it works",
            "mood": "f",
            "pain": {
              "text": "AR eyewear is new, so people question whether it is real.",
              "fix": "Hard proof placed directly after the emotional moment."
            }
          },
          {
            "t": "decision",
            "label": "Is it real tech?",
            "sys": "Spec detail is easy to scan",
            "mood": "f",
            "no": "Reads the technical proof again"
          },
          {
            "t": "step",
            "label": "Reads customer voices",
            "sys": "Quotes from real use",
            "mood": "u"
          },
          {
            "t": "end",
            "label": "Decides to buy or pre-order",
            "sys": "Clear purchase call to action",
            "mood": "u"
          }
        ]
      }
    ],
    "personas": [],
    "screens": []
  },
  "styla": {
    "flows": [
      {
        "title": "Browse to product",
        "who": "Fashion shopper on mobile",
        "basis": "Concept project. Flow rests on my assumptions about the audience, not on user testing.",
        "insight": "Image-led discovery replaces cluttered lists, so finding a product takes fewer taps.",
        "steps": [
          {
            "t": "start",
            "label": "Opens the app",
            "sys": "Image-led home feed loads",
            "mood": "u"
          },
          {
            "t": "step",
            "label": "Sees the home feed",
            "sys": "Clean cards, one idea each",
            "mood": "u"
          },
          {
            "t": "step",
            "label": "Picks a category shortcut",
            "sys": "Shortcuts jump straight to a category",
            "mood": "f",
            "pain": {
              "text": "Most fashion apps bury products in clutter.",
              "fix": "Visual discovery and category shortcuts on the home screen."
            }
          },
          {
            "t": "decision",
            "label": "Found something I like?",
            "sys": "Recommendations update the feed",
            "mood": "f",
            "no": "Refines or keeps scrolling the feed"
          },
          {
            "t": "step",
            "label": "Opens the product card",
            "sys": "Clear photos, price, size",
            "mood": "u"
          },
          {
            "t": "end",
            "label": "Saves it or adds to bag",
            "sys": "Quick confirmation, easy to undo",
            "mood": "u"
          }
        ]
      }
    ],
    "personas": [],
    "screens": []
  },
  "aureum": {
    "flows": [
      {
        "title": "Browse to private viewing",
        "who": "Luxury jewellery buyer",
        "basis": "Concept project. Flow rests on my assumptions about the audience, not on user testing.",
        "insight": "Removing elements until only the jewellery speaks keeps the interface quiet enough to feel luxurious.",
        "steps": [
          {
            "t": "start",
            "label": "Lands on a quiet home",
            "sys": "Large image, lots of negative space",
            "mood": "u"
          },
          {
            "t": "step",
            "label": "Browses Signature Collections",
            "sys": "Few pieces, shown slowly",
            "mood": "u"
          },
          {
            "t": "step",
            "label": "Explores Curated Masterpieces",
            "sys": "Detail views of material and finish",
            "mood": "f",
            "pain": {
              "text": "Luxury buyers distrust noisy, promotional interfaces.",
              "fix": "Restraint: fewer elements, content first."
            }
          },
          {
            "t": "decision",
            "label": "Is one piece the one?",
            "sys": "Easy way back to the collections",
            "mood": "f",
            "no": "Returns to the collections"
          },
          {
            "t": "step",
            "label": "Opens the service flow",
            "sys": "Private viewing explained simply",
            "mood": "u"
          },
          {
            "t": "end",
            "label": "Requests a private viewing",
            "sys": "Short form, personal confirmation",
            "mood": "u"
          }
        ]
      }
    ],
    "personas": [],
    "screens": []
  },
  "aetherix": {
    "flows": [
      {
        "title": "Emotion first, then evidence",
        "who": "Prospective drone buyer, hobbyist or pro",
        "basis": "Concept project. Flow rests on my assumptions about the audience, not on user testing.",
        "insight": "The story order, emotion then proof, lets serious buyers find specs without losing the wow.",
        "steps": [
          {
            "t": "start",
            "label": "Lands on the cinematic hero",
            "sys": "Aerial footage, one headline",
            "mood": "u"
          },
          {
            "t": "step",
            "label": "Explores use cases",
            "sys": "Gallery of real-world scenes",
            "mood": "u"
          },
          {
            "t": "step",
            "label": "Meets the performance data",
            "sys": "Specs revealed as they scroll",
            "mood": "f",
            "pain": {
              "text": "Pages either drown people in specs or oversell with mood.",
              "fix": "Progressive disclosure: specs appear after the emotional hook."
            }
          },
          {
            "t": "decision",
            "label": "Do specs and proof satisfy me?",
            "sys": "Proof sits next to the numbers",
            "mood": "f",
            "no": "Compares specs again, checks social proof"
          },
          {
            "t": "end",
            "label": "Moves to buy or enquire",
            "sys": "Clear purchase call to action",
            "mood": "u"
          }
        ]
      }
    ],
    "personas": [],
    "screens": []
  },
  "esivo": {
    "flows": [
      {
        "title": "Engineer to confidence",
        "who": "Engineer or investor assessing a GPU architecture",
        "basis": "Concept project. Flow rests on my assumptions about the audience, not on user testing.",
        "insight": "Numbers and the six systems carry the argument, and the team story backs them up.",
        "steps": [
          {
            "t": "start",
            "label": "Lands on the site",
            "sys": "Precise, technical tone from the first screen",
            "mood": "f"
          },
          {
            "t": "step",
            "label": "Reads the six systems",
            "sys": "One engineering system per block",
            "mood": "f",
            "pain": {
              "text": "Highly technical content can overwhelm non-engineers.",
              "fix": "Hierarchy separates headline specs from deeper detail."
            }
          },
          {
            "t": "step",
            "label": "Compares headline numbers",
            "sys": "Key performance figures side by side",
            "mood": "u"
          },
          {
            "t": "decision",
            "label": "Is it credible?",
            "sys": "Detail available without clutter",
            "mood": "f",
            "no": "Looks for the missing detail in the specs"
          },
          {
            "t": "step",
            "label": "Checks team and funding",
            "sys": "Team, funding and founding story",
            "mood": "u"
          },
          {
            "t": "end",
            "label": "Gets in touch",
            "sys": "Contact call to action",
            "mood": "u"
          }
        ]
      }
    ],
    "personas": [],
    "screens": []
  }
};
  Object.keys(caseExtras).forEach((id) => {
    const e = caseExtras[id];
    if (filesystem[id] && filesystem[id].data) Object.assign(filesystem[id].data, { flows: e.flows, personas: e.personas || [], screens: e.screens || [] });
  });
})();
