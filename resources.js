/* Resources: food help, unemployment, free and low-cost adult education. Members only. */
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
  ]],
  ['home', 'Bills and housing', [
    item('City help with rent, mortgage and utilities', '<p>Temporary help from the city’s Emergency Assistance Program. Call the appointment line early on a weekday. People with a court-ordered eviction notice go first.</p><p>In December the city council added $625,000 to help with JEA bills.</p>', tel('904-255-2469') + web('https://jacksonville.gov/departments/parks-and-recreation/social-services/emergency-financial-assistance-program', 'City program')),
    item('More places that may help', '<p>Money is limited, so call first.</p><p>Catholic Charities: <a href="tel:9043543416">(904) 354-3416</a><br>Downtown Ecumenical Services Council: <a href="tel:9043587955">(904) 358-7955</a><br>Jewish Family and Community Services: <a href="tel:9044481933">(904) 448-1933</a><br>Beaches Emergency Assistance Ministry: <a href="tel:9042412326">(904) 241-2326</a></p>', web('https://www.jacksonville.gov/departments/parks-and-recreation/social-services/other-emergency-assistance-programs', 'City’s list')),
    item('Home repairs for homeowners', '<p>City programs for income-eligible people who own and live in their home, including emergency repairs.</p>', tel('904-255-8200') + web('https://www.jea.com/communityresources/', 'JEA’s list of help'))
  ]],
  ['free', 'Health, legal and family', [
    item('Free legal help, including eviction', '<p>Jacksonville Area Legal Aid helps people with low incomes with housing, benefits, debt and family matters.</p>', tel('904-356-8371') + web('https://www.jaxlegalaid.org/apply', 'Apply')),
    item('Free clinic for working adults without insurance', '<p>Volunteers in Medicine gives free health care to people who work and have no insurance. Call to see if you qualify.</p>', tel('904-399-2766') + web('https://vimjax.org/', 'VIM Jax')),
    item('Help paying for child care, and free VPK', '<p>The Early Learning Coalition of Duval helps eligible families pay for child care and sign up for Florida’s free pre-K.</p>', tel('904-208-2044') + web('https://www.elcduval.org/', 'Early Learning Coalition')),
    item('Free tax preparation', '<p>United Way’s RealSense program prepares taxes free for people who qualify. Ask about sites before tax season.</p>', tel('211', '2-1-1') + web('https://unitedwaynefl.org/', 'United Way'))
  ]],
  ['train', 'Free job training', [
    item('Clara White Mission', '<p>No-cost training for adults, including culinary arts. Downtown at 613 W Ashley St.</p>', tel('904-354-4162') + web('https://clarawhitemission.org/', 'Programs')),
    item('Job Corps, ages 16 to 24', '<p>Free career training, such as nursing assistant and carpentry. Call to check that it is taking new students.</p>', tel('904-360-8200') + web('https://jacksonville.jobcorps.gov/', 'Job Corps'))
  ]],
  ['more', 'Seniors and veterans', [
    item('Free bus rides at 65', '<p>Show a Florida driver’s license, Florida ID or JTA Senior STAR Card on JTA fixed-route buses.</p>', web('https://www.jtafla.com/rider-guide/fares-passes/', 'JTA fares')),
    item('ElderSource helpline', '<p>One call for senior services, weekdays 8 to 5.</p>', tel('888-242-4464')),
    item('Veterans: rent and utility help', '<p>One-time emergency help for qualifying veterans with a past-due bill. Appointment required, so be on time.</p>', tel('904-255-5550') + web('https://www.jacksonville.gov/departments/military-and-veterans-affairs/social-services', 'City veterans office'))
  ]]
];
(window.fccRoutes ||= {}).resources = ({ app, head, gate, user }) => {
  if (!user) { app.innerHTML = head('Community', 'Resources', 'Sign in to see local resources.') + gate('see resources'); return; }
  app.innerHTML = `${head('Community', 'Resources', 'Free and low-cost help in Jacksonville.')}<p class="r-jump">${SECTIONS.map(([id, t]) => `<button type="button" class="g-btn" data-rjump="${id}">${t}</button>`).join('')}</p>${SECTIONS.map(([id, t, list]) => `<h2 id="r-${id}" class="r-title">${t}</h2>${list.join('')}`).join('')}<p class="mini">Checked ${CHECKED}. Rules, hours and dates can change, so confirm on the official page. First Coast Circle is not a government agency.</p>`;
};
document.addEventListener('click', e => { const b = e.target.closest('[data-rjump]'); if (b) document.getElementById('r-' + b.dataset.rjump)?.scrollIntoView({ behavior: 'smooth' }); });
})();
