// hr_policy.txt from Labs 2A-2D, word for word (2,278 characters, eight sections).
export const HR_POLICY = "ANNUAL LEAVE\nFull-time staff earn 14 days of annual leave in their first year. The entitlement rises by one day for each completed year of service, up to a maximum of 21 days. Apply in the HR portal at least 5 working days before the first day of leave. Up to 5 unused days carry over to the next calendar year and expire on 31 March.\n\nSICK LEAVE\nStaff get 14 days of paid outpatient sick leave and 60 days of paid hospitalisation leave each year, after 3 months of service. Send your medical certificate to HR within 2 working days of returning to work. Sick leave without a medical certificate is treated as unpaid leave.\n\nREMOTE WORK\nStaff may work from home up to 2 days a week with their manager's approval. Tuesdays are office days for everyone. You must be reachable on Teams between 10 am and 4 pm on a remote day. Remote work from outside Singapore needs written approval from HR at least 14 days ahead.\n\nEXPENSE CLAIMS\nSubmit expense claims in the finance portal within 30 days of the purchase, with the receipt attached. Claims above $500 need approval from your head of department before you spend. Taxi fares are claimable only after 10 pm or when carrying company equipment. Approved claims are paid with the next month's salary.\n\nPROBATION\nNew staff serve a probation period of 3 months. During probation either side may end the contract with 1 week of notice. Annual leave earned during probation can be taken only after confirmation. Your manager reviews your performance in week 10 and tells you the result in writing.\n\nTRAINING\nEach staff member has a training budget of $1,200 a year. Courses that cost more than the budget need the approval of the HR director. If you resign within 6 months of finishing a sponsored course that cost more than $1,000, you repay the course fee in full.\n\nOVERTIME\nStaff earning up to $2,600 a month are paid 1.5 times their hourly rate for overtime. Overtime must be approved by your manager before the work is done. Staff above that salary take time off in lieu, hour for hour, within 3 months.\n\nRESIGNATION\nAfter confirmation, the notice period is 1 month. Hand your resignation letter to your manager and copy HR. Return your laptop and access card on your last day. Unused annual leave is paid out with your final salary.\n";

// store.py (Lab 2A): cut every 300 characters, the crudest way there is.
export const fixedChunks = (text) => { const chunks = []; for (let start = 0; start < text.length; start += 300) chunks.push(text.slice(start, start + 300)); return chunks; };
export const fixedIds = (chunks) => chunks.map((_, number) => `chunk-${number}`);

// chunking.py (Lab 2C): one chunk per section, cut on the blank lines; the id is the heading in lower case.
export const sectionChunks = (text) => text.trim().split("\n\n");
export const sectionIds = (sections) => sections.map((s) => s.split("\n")[0].toLowerCase().replace(/ /g, "-"));

// Lab 2C: semantic chunking, as chunking.py does it. Split into sentences (each heading is one), then add each
// sentence to the chunk so far while their meanings stay close; when the cosine similarity drops below the
// threshold, start a new chunk. embed() is the same all-MiniLM-L6-v2 model Chroma uses.
export const sentences = (text) => text.split("\n").filter((line) => line.trim()).flatMap((line) => line.trim().split(/(?<=\.) /));
export async function semanticChunks(text, embed, threshold = 0.12) {
  const all = sentences(text), chunks = [all[0]], cuts = [];
  for (const sentence of all.slice(1)) {
    const [a, b] = await embed([chunks.at(-1), sentence]);              // the chunk so far, and the next sentence
    const similarity = a.reduce((sum, x, i) => sum + x * b[i], 0) / (Math.hypot(...a) * Math.hypot(...b));
    if (similarity < threshold) { cuts.push({ before: sentence, similarity }); chunks.push(sentence); }
    else chunks[chunks.length - 1] += "\n" + sentence;
  }
  return { chunks, cuts };
}
export const semanticIds = (chunks) => chunks.map((c) => c.split("\n")[0].toLowerCase().replace(/ /g, "-"));
