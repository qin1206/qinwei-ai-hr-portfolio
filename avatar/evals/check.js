const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const load=name=>JSON.parse(fs.readFileSync(path.join(__dirname,name),'utf8'));
const select=require('./router'),cards=load('../knowledge/cards.json'),tests=load('questions.json');
Array.prototype.at = undefined;
for(const t of tests){const c=select(t.question,cards);assert.equal(c?.title??null,t.topic,t.question);if(c)assert.ok(c.answer.includes(t.expected),t.question)}
for(const t of tests){if(t.evidence)assert.equal(select(t.question,cards).evidence.file,t.evidence,t.question);}
console.log(tests.length+' 条演示问答通过');