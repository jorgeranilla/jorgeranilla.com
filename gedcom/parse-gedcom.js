
async function unpack(file){
 if(!file||file.size>20000000)throw Error("Select a GEDCOM or ZIP file under 20 MB");
 const buf=await file.arrayBuffer();
 if(/\.ged$/i.test(file.name))return new TextDecoder().decode(buf);
 if(!/\.zip$/i.test(file.name))throw Error("Unsupported file");
 const v=new DataView(buf),u16=i=>v.getUint16(i,true),u32=i=>v.getUint32(i,true);
 let end=-1;for(let i=buf.byteLength-22;i>=Math.max(0,buf.byteLength-65557);i--){if(u32(i)===0x06054b50){end=i;break}}
 if(end<0)throw Error("Invalid ZIP");
 const total=u16(end+10);let cur=u32(end+16);
 for(let k=0;k<total;k++){if(u32(cur)!==0x02014b50)throw Error("Invalid ZIP directory");const method=u16(cur+10),size=u32(cur+20),expanded=u32(cur+24),nl=u16(cur+28),xl=u16(cur+30),cl=u16(cur+32),off=u32(cur+42),name=new TextDecoder().decode(new Uint8Array(buf,cur+46,nl));cur+=46+nl+xl+cl;if(!/\.ged$/i.test(name))continue;if(expanded>20000000||u32(off)!==0x04034b50)throw Error("Invalid GEDCOM entry");const start=off+30+u16(off+26)+u16(off+28),compressed=new Uint8Array(buf,start,size);let raw;if(method===0)raw=compressed;else if(method===8)raw=await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer();else throw Error("Unsupported ZIP compression");if(raw.byteLength!==expanded)throw Error("Invalid expanded size");return new TextDecoder().decode(raw)}
 throw Error("No GEDCOM was found in the ZIP");
}
const all=(n,t)=>n.children.filter(c=>c.tag===t),first=(n,t)=>all(n,t)[0]||{value:"",children:[]},val=(n,t)=>first(n,t).value,event=(n,t)=>{const e=first(n,t);return {date:val(e,"DATE"),place:val(e,"PLAC")}},year=s=>Number(s.match(/\b(1[5-9]\d{2}|20\d{2})\b/)?.[0])||0;
export function parseText(text,now=new Date()){
 const root={children:[]},stack=[[-1,root]],people={},families=[];
 for(const line of text.replace(/^\uFEFF/,"").split(/\r?\n/)){const m=line.match(/^(\d+) (?:(@[^@]+@) )?([A-Z_]+)(?: (.*))?$/);if(!m)continue;const lev=+m[1],n={id:m[2],tag:m[3],value:m[4]||"",children:[]};while(stack.at(-1)[0]>=lev)stack.pop();stack.at(-1)[1].children.push(n);stack.push([lev,n])}
 for(const n of root.children){if(n.tag==="INDI"){
 const name=val(n,"NAME").replaceAll("/"," ").replace(/\s+/g," ").trim()||"Unknown name",birth=event(n,"BIRT"),y=year(birth.date),deceased=all(n,"DEAT").some(d=>d.value==="Y"||val(d,"DATE")||val(d,"PLAC"))||all(n,"DEAT").some(d=>d.value===""&&d.children.length===0),adult=y>0&&y<=now.getFullYear()-19;
 const person={id:n.id,name,deceased,birth:deceased?birth:{date:adult?birth.date:"",place:""},events:[]};if(deceased)for(const [tag,label] of [["BIRT","Birth"],["BAPM","Baptism"],["CHR","Christening"],["DEAT","Death"]]){const e=event(n,tag);if(e.date||e.place)person.events.push({label,...e})}people[n.id]=person;
 }else if(n.tag==="FAM"){families.push({id:n.id,parents:[val(n,"HUSB"),val(n,"WIFE")].filter(Boolean),children:all(n,"CHIL").map(c=>c.value),marriage:event(n,"MARR")})}}
 for(const f of families){f.parents=f.parents.filter(id=>people[id]);f.children=f.children.filter(id=>people[id]);if(f.parents.length!==2||!f.parents.every(id=>people[id].deceased))f.marriage={date:"",place:""}}
 const ids=Object.keys(people);if(!ids.length||ids.length>5000)throw Error("Invalid tree size");
 const focus=ids.find(id=>people[id].name.toLowerCase().includes("jorge luis ranilla astocondor"))||ids[0];return {people,families,focus};
}
export async function parseFile(file){
 const raw=parseText(await unpack(file)),ids=[...Object.keys(raw.people),...raw.families.map(f=>f.id)],mapping={};
 await Promise.all(ids.map(async id=>{const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("our-family-tree/"+id));mapping[id]=Array.from(new Uint8Array(hash)).slice(0,16).map(x=>x.toString(16).padStart(2,"0")).join("")}));
 const people={};for(const [id,person] of Object.entries(raw.people)){const key=mapping[id];people[key]={...person,id:key}}
 const families=raw.families.map(f=>({...f,id:mapping[f.id],parents:f.parents.map(id=>mapping[id]),children:f.children.map(id=>mapping[id])}));
 return {people,families,focus:mapping[raw.focus]};
}
