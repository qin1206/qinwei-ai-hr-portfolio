function selectCard(question,cards) {
 const q=question.toLowerCase().replace(/\s+/g,' ');
 const privacy=cards.at(-1);
 if(privacy.keys.some(k=>q.includes(k)))return privacy;
 const exact=cards.find(c=>q.includes(c.title.toLowerCase()));
 if(exact)return exact;
 if(/招来|招到/.test(q))return cards.find(c=>c.title==='招聘与技术人才评估');
 if(q.includes('人才盘点'))return cards.find(c=>c.title==='年度人才盘点');
 let found,score=0;
 for(const c of cards){for(const k of c.keys){if(q.includes(k)&&k.length>score){found=c;score=k.length}}}
 return found;
}
module.exports=selectCard;