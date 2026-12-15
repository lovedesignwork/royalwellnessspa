// Run with Node 24. No logins, form submissions or analytics hits.
import {strict as assert} from 'node:assert';
import {treatments,durationOptions} from '../src/lib/spa-data.ts';
const domain='https://www.royalwellnessspaphuket.com';
const origin=process.argv[2]||'http://localhost:3001';
const errors=[],titles=new Set(),descriptions=new Set(),links=new Set(),results=[];
async function get(path,agent='Googlebot'){
 const response=await fetch(origin+path,{headers:{'user-agent':agent},redirect:'manual',signal:AbortSignal.timeout(40000)});
 if(response.status>=500){const failure=await response.text();console.log(path,failure.match(/"message":.{0,200}/g)?.slice(0,2),failure.match(/Error: .{0,180}/g)?.slice(0,2))}
 assert.equal(response.status,200,path+' '+response.status);
 return response.text();
}
const xml=await get('/sitemap.xml');
const paths=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>{assert.equal(new URL(m[1]).origin,domain);return new URL(m[1]).pathname});
const set=new Set(paths);
assert.equal(set.size,paths.length);
for(const p of ['/','/about','/contact','/treatments','/phuket-town-spa','/book',...treatments.map(t=>'/treatments/'+t.id)]){
 assert(set.has(p)&&set.has('/th'+(p==='/'?'':p)),p);
}
let count=0;
async function check(path){
 const html=await get(path);
 const th=/^\/th(\/|$)/.test(path);
 const title=html.match(/<title>(.*?)<\/title>/)?.[1];
 const meta=html.match(/<meta name="description" content="(.*?)"/)?.[1];
 assert(title&&!titles.has(title),path+' title '+title);
 assert(meta&&!descriptions.has(meta),path+' description');
 titles.add(title);descriptions.add(meta);
 const canonical=html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
 assert.equal(canonical&&new URL(canonical).href,domain+path);
 assert(!html.match(/<meta name="robots" content="[^"]*noindex/));
 assert(html.includes('<html lang="'+(th?'th':'en')+'"'));
 assert.equal((html.match(/<h1[ >]/g)||[]).length,1,'H1');
 assert(html.includes('property="og:image" content="'+domain+'/images/spa/royal-wellness-phuket.jpg"'),'share image');
 if(!path.startsWith('/blog')){
 for(const lang of ['en','th','x-default']){
 const a=[...html.matchAll(/<link rel="alternate"[^>]+>/gi)].find(m=>m[0].toLowerCase().includes('hreflang="'+lang+'"'));
 const actual=a?.[0].match(/href="([^"]+)"/)?.[1];
 const suffix=path.replace(/^\/th(\/|$)/,'/');assert.equal(actual&&new URL(actual).href,lang==='th'?domain+'/th'+(suffix==='/'?'':suffix):domain+suffix,lang+' alternate');
 }}
 const graph=[...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].flatMap(m=>{const schema=JSON.parse(m[1]);return schema['@graph']||schema});
 const find=type=>graph.find(x=>x['@type']===type);
 if(path.startsWith('/blog/'))assert(find('Article'));else{
 const spa=find('DaySpa');assert(spa?.geo.latitude&&spa.address.postalCode&&spa.telephone&&spa.openingHoursSpecification.opens==='10:00');
 }
 if(!['/','/th'].includes(path))assert(find('BreadcrumbList')?.itemListElement.every(x=>x.name&&x.item&&x.position));
 const match=path.match(/\/treatments\/(\d+)$/);
 if(match){
 const service=find('Service'), treatment=treatments.find(t=>t.id===Number(match[1]));
 assert(service?.provider['@id']===find('DaySpa')['@id']);
 const variants=durationOptions(treatment);
 assert.equal(service.offers.length,variants.length);
 for(const [i,o] of variants.entries()){
 const offer=service.offers[i];
 assert.equal(offer.priceCurrency,'THB');
 assert.equal(offer.price,o.price);
 assert.equal(offer.priceSpecification.referenceQuantity.value,o.minutes);
 assert.equal(offer.url,domain+(th?'/th':'')+'/book?treatment='+treatment.id+'&minutes='+o.minutes);
 assert(html.includes('฿'+o.price.toLocaleString('en-US'))&&html.includes('minutes='+o.minutes),'visible price and booking');
 count++;
 }
 }
 for(const m of html.matchAll(/<a\s[^>]*?href="([^"]+)"/g)){let url=new URL(m[1],domain+path);if(url.origin===domain)links.add(url.pathname)}
}
async function worker(todo){while(todo.length){const p=todo.shift();try{await check(p)}catch(err){errors.push([p,err.message.slice(0,140)])}}}
const todo=[...paths];await Promise.all(Array.from({length:4},()=>worker(todo)));
for(const name of ['Googlebot','bingbot','OAI-SearchBot','ChatGPT-User','Claude-SearchBot','PerplexityBot']){
 try{for(const path of ['/','/th','/treatments/13'])assert((await get(path,name)).includes('DaySpa'));results.push(name)}catch(e){errors.push([name,e.message])}
}
for(const route of ['/robots.txt','/llms.txt'])assert((await get(route)).includes(domain));
for(const p of links)if(!set.has(p)&&!set.has(p.replace(/^\/en\//,'/')))errors.push(['link',p]);
console.log(JSON.stringify({urls:paths.length,uniqueTitles:titles.size,uniqueDescriptions:descriptions.size,offers:count,crawlerUserAgents:results,errors:errors.slice(0,15)},null,2));
if(errors.length)process.exitCode=1;
