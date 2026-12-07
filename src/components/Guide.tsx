export const EVOTE_VIDEO = "https://www.youtube.com/watch?v=R1sLRlRIUJw";

export const FAQ: { q: string; a: string; link?: { href: string; text: string } }[] = [
  {
    q: "How do I find my polling booth for the NIRC 2026 election?",
    a: "Choose ACS (Associate) or FCS (Fellow), type the digits of your membership number and press the button. You will see your assigned polling booth, its address, the polling date and timing, and directions. If you are assigned to remote e-voting, that is shown instead.",
  },
  {
    q: "What are the polling dates and timings?",
    a: "Polling is on 17 and 18 December 2026, from 8:00 AM to 8:00 PM. Voting at a polling booth is on 17th and 18th December 2026 in Delhi and Gurugram, and on 18th December 2026 at other locations in the Northern Region. Remote electronic voting, for eligible voters only, is on 18th December 2026 at all locations.",
  },
  {
    q: "Should I choose ACS or FCS?",
    a: "Use the prefix printed with your ICSI membership number. Associate members choose ACS and Fellow members choose FCS. Enter only the digits, without the letters.",
  },
  {
    q: "What does remote e-voting mean?",
    a: "Some members are assigned to vote online instead of at a booth. They vote on 18 December 2026, between 8:00 AM and 8:00 PM, using the login that ICSI sends them.",
    link: { href: EVOTE_VIDEO, text: "Watch the step-by-step remote e-voting video" },
  },
  {
    q: "Can I find a booth near me, or browse all booths?",
    a: "Yes. The Explore polling booths list shows every booth by state, can be searched by city, area or booth number, and can sort booths by distance when you allow your location. Each booth has a directions link.",
  },
  {
    q: "My membership number was not found. What should I do?",
    a: "Check that you picked the right type (ACS or FCS) and typed only the digits. If it still does not appear, confirm your details with ICSI directly, because this list may not include every member.",
  },
  {
    q: "Is my membership number saved?",
    a: "No. Your number is checked in your own browser and is not stored on any server.",
  },
  {
    q: "Is this the official ICSI website?",
    a: "No. This is an independent helper made for the convenience of ICSI members. Please verify polling information with official ICSI communications & website.",
  },
];

export default function Guide() {
  return (
    <section className="panel guide" aria-labelledby="guide-h">
      <h2 id="guide-h">How to know your polling details</h2>
      <ol className="steps">
        <li><b>Pick ACS or FCS.</b> Use the prefix of your ICSI membership number.</li>
        <li><b>Enter the digits.</b> Only the number, without the letters.</li>
        <li><b>Read your slip.</b> Booth, address, date, timing and directions, or your e-voting status.</li>
      </ol>

      <h2 id="faq" className="faq-h">Common questions</h2>
      <div className="faq">
        {FAQ.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}{f.link && <> <a href={f.link.href} target="_blank" rel="noopener">{f.link.text}</a></>}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
