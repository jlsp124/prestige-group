import { answeringMarkets } from './answering';
import { legacyContacts } from '../components/utility/legacyContacts';

// A named market is not a branch. Only the contacts in the provider register
// are offered directly. Where attribution is unclear, retain the public profile.
const accountTeams: Record<string,string> = {
  kamloops:'four-star', vernon:'four-star', regina:'amtrak',
};
const aliases: Record<string,string> = {
  'fort-st-john':'Fort Saint John FSJ',
  'prince-george':'Replay PG Message Center',
  lloydminster:'Lloyd Alberta Saskatchewan',
  cobourg:'CPH Port Hope',
  estevan:'Estevan Communications',
};
// Matching these public numbers helps identify the service on an old bill.
// They are not dial links. The named provider page remains the point of contact.
const matchNumbers: Record<string,string> = {
  saskatoon:'13063737275', 'swift-current':'13067787800', kindersley:'13064635800',
};
export const marketContacts = answeringMarkets.map(market => {
  const {slug,legacyUrl,legacyName,city,province,provinceCode} = market;
  if (!legacyUrl || !legacyName) throw Error('Verify the provider for '+city);
  const host = new URL(legacyUrl).hostname;
  const directory = host === 'amtrak365.com' ? 'Amtrak Communications' :
    host === 'fourstarcommunications.com' ? 'Four Star Communications 4 Star Fourstar' : '';
  const team = legacyContacts.find(({id})=>id===accountTeams[slug]);
  const phone = market.publishedPhone ?? (team ? {label:team.phone,href:'tel:'+team.telephone} : undefined);
  return {
    ...market,legacyUrl,legacyName,phone,
    path:'/answering/locations/'+slug+'/',
    supportPath:team ? '/support/#'+team.id : '/support/',
    match:[city,province,provinceCode,legacyName,directory,aliases[slug]].filter(Boolean).join(' '),
    digits:phone?.href.replace(/\D/g,'') ?? matchNumbers[slug],
  };
});
export type MarketContact = typeof marketContacts[number];
