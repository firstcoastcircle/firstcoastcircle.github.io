/* Resources: food help, unemployment, free and low-cost adult education. Open to everyone. */
(() => {
const CHECKED = 'December 23, 2026';
const tel = (n, label) => `<a class="g-btn go" href="tel:${n.replace(/[^0-9]/g, '')}">Call ${label || n}</a>`;
const web = (u, label) => `<a class="g-btn" href="${u}" target="_blank" rel="noopener noreferrer">${label}</a>`;
const item = (title, text, links) => `<article class="card"><h3>${title}</h3>${text}<p class="g-acts">${links}</p></article>`;
const SECTIONS = [
  ['food', 'Food help', [
    item('Food stamps (SNAP)', '<p>Florida calls it Food Assistance. Applying is free.</p><ol><li>Apply online at MyACCESS, or visit a DCF Family Resource Center or community partner.</li><li>Have ID, proof of income, rent and utility bills, and details for everyone in your home.</li><li>Watch for your interview and any notices, and send what they ask for by the deadline.</li></ol>', web('https://myaccess.myflfamilies.com/', 'Apply on MyACCESS') + tel('850-300-4323') + web('https://myflfamilies.com/services/public-assistance/supplemental-nutrition-assistance-program-snap', 'How it works')),
    item('Free food now', '<p>Feeding Northeast Florida can point you to a nearby pantry. Call a pantry before you go to check its hours.</p>', web('https://feedingnefl.org/find-food-now/', 'Find food')),
    item('211: help with almost anything', '<p>United Way’s free line, open day and night, connects you with help for food, rent, bills and more.</p>', tel('211', '2-1-1') + web('https://unitedwaynefl.org/', 'United Way'))
  ]],
  ['work', 'Unemployment and jobs', [
    item('Apply for unemployment', '<p>Florida calls it Reemployment Assistance. It is for people out of work through no fault of their own.</p><ol><li>Gather your photo ID, Social Security number, and 18 months of work history with employer names, dates, pay and why you left.</li><li>File online in Reconnect, or get help at a CareerSource center.</li><li>Register for work at Employ Florida.</li><li>Go back into Reconnect every two weeks to request your payment.</li></ol>', web('https://floridajobs.org/workforce-resources/reemployment-assistance/claimants/claimant-faq', 'Official guide') + web('https://www.employflorida.com/', 'Employ Florida') + tel('1-833-352-7759', '1-833-FL-APPLY')),
    item('CareerSource career centers', '<p>Job search help, resumes and workshops. Monday to Friday, 8 to 5.</p><p><b>Gateway</b><br>5000 Norwood Ave, Suite 2, 32208<br><a href="tel:9049241710">(904) 924-1710</a></p><p><b>Southside</b><br>11268 Beach Blvd, 32246<br><a href="tel:9049973100">(904) 997-3100</a></p>', web('https://careersourcenortheastflorida.com/locations/', 'All locations'))
  ]],
  ['learn', 'GED and adult classes', [
    item('Free GED classes: Jax Public Library', '<p>Free for Duval residents 18 and older, online on Zoom. Start with a short intake appointment. A scholarship fund covers GED materials and testing.</p>', web('https://jaxpubliclibrary.org/services/center-adult-learning/ged', 'GED classes') + tel('904-255-6135')),
    item('Free English and citizenship classes', '<p>The library’s Center for Adult Learning also teaches English to speakers of other languages and helps you prepare for U.S. citizenship.</p>', web('https://jaxpubliclibrary.org/services/center-adult-learning', 'Library classes') + tel('904-255-6135')),
    item('FSCJ Adult Education', '<p><b>$30 a term</b> (low cost, not free). GED prep, basic reading and math, and English classes, on campus or online.</p><p>Spring 2027, later start (classes begin February 1): apply by January 8, test by January 15, register and pay by January 20.</p>', web('https://www.fscj.edu/academics/adult-education', 'FSCJ classes') + tel('904-646-2300'))
  ]]
];
(window.fccRoutes ||= {}).resources = ({ app, head }) => {
  app.innerHTML = `${head('Community', 'Resources', 'Food, work and school help in Jacksonville.')}<p class="r-jump">${SECTIONS.map(([id, t]) => `<button type="button" class="g-btn" data-rjump="${id}">${t}</button>`).join('')}</p>${SECTIONS.map(([id, t, list]) => `<h2 id="r-${id}" class="r-title">${t}</h2>${list.join('')}`).join('')}<p class="mini">Checked ${CHECKED}. Rules, hours and dates can change, so confirm on the official page. First Coast Circle is not a government agency.</p>`;
};
document.addEventListener('click', e => { const b = e.target.closest('[data-rjump]'); if (b) document.getElementById('r-' + b.dataset.rjump)?.scrollIntoView({ behavior: 'smooth' }); });
})();
