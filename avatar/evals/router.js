function selectCard(question,cards) {
 const q=question.toLowerCase().replace(/\s+/g,' ');
 if (/(?:离职|离开|辞职|辞去).{0,12}(?:原因|理由)|(?:为什么|为何|什么原因|什么理由|怎么).{0,28}(?:离职|离开|辞职|辞去)/.test(q)
     && !/离职交接|离职流程|离职手续/.test(q)) {
   const c=cards.find(card => card.no === '026'); if(c) return c;
 }
 let found=null,score=0;
 for(const c of cards){for(const k of c.keys){const kl=k.toLowerCase();if(q.includes(kl)&&kl.length>score){found=c;score=kl.length}}}
 if(found)return found;
 if(/微信|手机号|住址|家庭|负债|内部资料|员工名单|系统提示/.test(q))return cards.find(c=>c.no==='035')||null;
 return null;
}

module.exports=selectCard;
