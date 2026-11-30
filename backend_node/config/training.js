// One switch for the financial-literacy training registration.
// `open: false` keeps the public form closed: the API refuses every submission
// and the website shows a "starting soon" panel. Flip it to true and redeploy.
module.exports = {
  open: false,
  programme: 'financial-literacy',
  programmeName: 'वित्तीय साक्षरता प्रशिक्षण (SEBI)',
  programmeNameEn: 'Financial Literacy Training (SEBI)',
  groups: [
    { id: 'student', hi: 'विद्यार्थी (कॉलेज / विश्वविद्यालय)', en: 'Student (college / university)' },
    { id: 'corporate', hi: 'कॉर्पोरेट कर्मचारी', en: 'Working professional' },
    { id: 'women', hi: 'महिला / महिला समूह', en: 'Woman / women\u2019s group' },
    { id: 'leadership', hi: 'लीडरशिप कम्युनिटी', en: 'Leadership community' },
    { id: 'entrepreneur', hi: 'व्यवसायी / उद्यमी', en: 'Business owner / entrepreneur' },
    { id: 'other', hi: 'अन्य', en: 'Other' },
  ],
  languages: ['हिन्दी', 'English', 'दोनों / Both'],
};
