function selectCard(question,cards) {
 const q=question.toLowerCase().replace(/\s+/g,' ');
 const privacy=cards[cards.length - 1];
 if(privacy.keys.some(k=>q.includes(k)))return privacy;
 if (/(?:离职|离开|辞职|辞去).{0,12}(?:原因|理由)|(?:为什么|为何|什么原因|什么理由|怎么).{0,28}(?:离职|离开|辞职|辞去)/.test(q)
     && !/离职交接|离职流程|离职手续/.test(q)) {
   return cards.find(card => card.title === '个人离职原因');
 }
 const exact=cards.find(c=>q.includes(c.title.toLowerCase()));
 if(exact)return exact;
 let found,score=0;
 for(const c of cards){for(const k of c.keys){if(q.includes(k)&&k.length>score){found=c;score=k.length}}}
 return found;
}
module.exports=selectCard;