import {fromCid,toCid,hex,unhex,sourceFields,route} from "../ui/source.ts";
const ctx=globalThis as typeof globalThis & {__psideDiscover?:boolean; __psideFilter?: [string,string][]; __psideTests?:unknown};
const cid="bafybeieezth577vinvgal3u2naas55t5zseifgc5hslgydoe7klh43kqke";
const fingerprint="ab".repeat(32), commit="cd".repeat(20);
function ok(condition:boolean){if(!condition)throw Error("Unexpected result");}
function refused(fn:()=>unknown){try{fn();}catch{return;}throw Error("Invalid input accepted");}
const tests:[string,()=>void][]=[
 ["Files binary round trip",()=>ok(toCid(fromCid(cid))===cid)],
 ["Reject alternate CID padding",()=>refused(()=>fromCid(cid.slice(0,-1)+"f"))],
 ["Reject wrong codec",()=>refused(()=>toCid(new Uint8Array(36)))],
 ["Reject empty source",()=>refused(()=>sourceFields("","","",fingerprint))],
 ["Reject a moving branch",()=>refused(()=>sourceFields("","owner/repo","main",fingerprint))],
 ["Reject path traversal",()=>refused(()=>sourceFields("","owner/..",commit,fingerprint))],
 ["Reject stray commit",()=>refused(()=>sourceFields(cid,"",commit,fingerprint))],
 ["Immutable Git revision",()=>ok(hex(sourceFields("","owner/repo",commit,fingerprint).revision)===commit)],
 ["Binary Files and Git references",()=>ok(sourceFields(cid,"owner/repo",commit,fingerprint).cid.length===36)],
 ["Bound link to source tree",()=>ok(route(fromCid(cid),unhex(fingerprint,32))==="/#fork="+cid+"&digest="+fingerprint)],
 ["Require full fingerprint",()=>refused(()=>route(fromCid(cid),new Uint8Array(31)))],
];
const errors:string[]=[], name="Source revisions";
const checks=tests.filter(([label])=>!ctx.__psideFilter||ctx.__psideFilter.some(([s,t])=>s===name&&t===label)).map(([label,fn])=>{
    if(ctx.__psideDiscover)return {name:label};
    try{fn();return {name:label,assertions:1,error:""};}
    catch(e){errors.push(label+" "+String(e));return {name:label,assertions:1,error:String(e)};}
});
const total=checks.length, failed=errors.length, passed=ctx.__psideDiscover?0:total-failed;
ctx.__psideTests={status:failed?"failed":"passed",passed,failed,total,assertions:total,suites:[{name,checks,passed,total,assertions:total,ms:0}],errors,ms:0};
