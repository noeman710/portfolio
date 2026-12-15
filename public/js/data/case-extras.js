/* Case study extras: user flows, personas and low-fidelity screens.
   Merged into filesystem[id].data so the case viewer can render them.

   flows:    [{ title, who, steps: [{ t: 'start'|'step'|'decision'|'end', label, no? }] }]
             'decision' nodes can carry `no` (what happens on the other branch).
   personas: [{ name, age, role, quote, goals: [], frustrations: [], habits: [] , img? }]
   screens:  [{ src, caption }]   (low-fidelity wireframes, files in /assets/images/projects/lowfi/)
   Sections with no data stay hidden. */

(function () {
const S = (label) => ({ t: 'step', label });
const D = (label, no) => ({ t: 'decision', label, no });
const START = (label) => ({ t: 'start', label });
const END = (label) => ({ t: 'end', label });

const caseExtras = {
  ruvaty: {
    flows: [
      {
        title: 'Visitor to waitlist',
        who: 'Agency owner, freelance social media manager or creator',
        steps: [
          START('Lands on coming-soon site'),
          S('Reads what Ruvaty will do'),
          S('Checks how data is handled'),
          D('Do I trust it?', 'Opens Privacy Policy and Terms, then returns'),
          S('Enters email on the waitlist'),
          END('Confirmation, early access'),
        ],
      },
      {
        title: 'Manager in the app (planned)',
        who: 'Social media manager handling several clients',
        steps: [
          START('Opens the command center'),
          S('Sees which clients wait on approval'),
          S('Schedules posts in the calendar'),
          D('AI suggestion useful?', 'Edits or ignores it, nothing posts without approval'),
          S('Answers comments in the unified stream'),
          END('Shares the report with the client'),
        ],
      },
    ],
    personas: [], screens: [],
  },
  roux: {
    flows: [{
      title: 'Client to enquiry',
      who: 'Brand or model looking for a photography studio',
      steps: [
        START('Lands on the hero'),
        S('Scans fashion, editorial, portrait, campaign'),
        D('Does the style fit me?', 'Keeps browsing other sections or leaves'),
        S('Opens a story for context'),
        S('Opens the contact section'),
        END('Sends an enquiry'),
      ],
    }],
    personas: [], screens: [],
  },
  sura: {
    flows: [{
      title: 'Visitor to next step',
      who: 'Business owner comparing growth agencies',
      steps: [
        START('Lands on the hero'),
        S('Understands the offer in seconds'),
        S('Scans data-driven proof sections'),
        D('Do the results convince me?', 'Checks case numbers again or leaves'),
        S('Reviews services'),
        END('Takes the next step (contact)'),
      ],
    }],
    personas: [], screens: [],
  },
  entclinic: {
    flows: [{
      title: 'Worry to booked consultation',
      who: 'Patient in Tangier, usually on a phone',
      steps: [
        START('Lands on the site (FR or AR)'),
        S('Finds their concern in the service list'),
        S('Checks doctor credentials and Google reviews'),
        D('Do I feel reassured?', 'Reads more about the clinic, then returns'),
        S('Chooses how to book: form, WhatsApp or call'),
        END('Consultation booked'),
      ],
    }],
    personas: [], screens: [],
  },
  luma: {
    flows: [{
      title: 'From wow to purchase decision',
      who: 'Tech-curious buyer new to AR eyewear',
      steps: [
        START('Lands on the hero'),
        S('Feels the wow moment'),
        S('Scrolls features'),
        D('Is it real tech?', 'Reads the technical section for proof'),
        S('Reads customer voices'),
        END('Decides to buy or pre-order'),
      ],
    }],
    personas: [], screens: [],
  },
  styla: {
    flows: [{
      title: 'Browse to product',
      who: 'Fashion shopper on mobile',
      steps: [
        START('Opens the app'),
        S('Sees the image-led home feed'),
        S('Jumps in through a category shortcut'),
        D('Found something I like?', 'Refines or keeps scrolling the feed'),
        S('Opens the product card'),
        END('Adds to bag or saves it'),
      ],
    }],
    personas: [], screens: [],
  },
  aureum: {
    flows: [{
      title: 'Browse to private viewing',
      who: 'Luxury jewellery buyer',
      steps: [
        START('Lands on a quiet, image-led home'),
        S('Browses Signature Collections'),
        S('Explores Curated Masterpieces'),
        D('Is a piece the one?', 'Returns to the collections'),
        S('Opens the service flow'),
        END('Requests a private viewing'),
      ],
    }],
    personas: [], screens: [],
  },
  aetherix: {
    flows: [{
      title: 'Emotion first, then evidence',
      who: 'Prospective drone buyer, hobbyist or pro',
      steps: [
        START('Lands on the cinematic hero'),
        S('Explores use cases in the gallery'),
        S('Meets performance data'),
        D('Do specs and proof satisfy me?', 'Compares specs again, checks social proof'),
        END('Moves to buy or enquire'),
      ],
    }],
    personas: [], screens: [],
  },
  esivo: {
    flows: [{
      title: 'Engineer to confidence',
      who: 'Engineer or investor assessing a GPU architecture',
      steps: [
        START('Lands on the site'),
        S('Reads the six engineering systems'),
        S('Compares headline performance numbers'),
        D('Is it credible?', 'Looks for the missing detail in the specs'),
        S('Checks team, funding and founding story'),
        END('Gets in touch'),
      ],
    }],
    personas: [], screens: [],
  },
};

Object.keys(caseExtras).forEach((id) => {
  if (filesystem[id] && filesystem[id].data) Object.assign(filesystem[id].data, caseExtras[id]);
});
})();
