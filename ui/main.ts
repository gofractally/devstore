import { account, accountName, clientPlugin, dock, onlyInHome, type ClientPlugin } from "@psibase/common-lib";
import { catalogQuery, type CatalogData } from "./catalog";
import { hex, route, sourceFields, toCid } from "./source";
import "./style.css";

type Edition = CatalogData["catalog"]["editions"][number];
type Methods = {
    publish: {args: Omit<Edition,"id"|"publisher">; result: string};
    withdraw: {args: {id:number}; result: string};
};
type Plugin = ClientPlugin<Methods, Record<string,never>>;
function el<K extends keyof HTMLElementTagNameMap>(tag:K, text="", cls="") {
    const node = document.createElement(tag);
    node.textContent = text;
    if (cls) node.className = cls;
    return node;
}
function button(label:string, click:()=>void, cls="") {
    const b=el("button",label,cls);
    b.type="button";
    b.onclick=click;
    return b;
}
const root = document.getElementById("root")!;
function view(plugin:Plugin) {
    const head=el("header"), intro=el("div"), status=el("p","","status"), list=el("section"), nav=el("nav");
    const search=el("input");
    search.type="search";
    search.placeholder="Filter this page by project or publisher";
    search.setAttribute("aria-label",search.placeholder);
    status.setAttribute("role","status");
    intro.append(el("h1","Source projects"),el("p","Review a revision and make your own copy in PsiDE."));
    const publish=button("Publish source",()=>plugin.state().user ? showForm() : void account.signIn(),"primary");
    head.append(intro,publish);
    root.replaceChildren(head,search,status,list,nav);
    let cursor=0, back:number[]=[], page:CatalogData["catalog"]|undefined, close:(()=>void)|undefined;
    let dialog:HTMLDialogElement|undefined;
    function showForm() {
        const form=el("form"), body=el("dialog"), error=el("p","","error");
        dialog=body;
        form.append(el("h2","Publish a source revision"),el("p","This public entry links to your existing files. Exclude secrets and check your license."));
        const input=(label:string,example:string,max:number,required=true)=>{
            const wrap=el("label",label), field=el("input");
            field.maxLength=max;field.placeholder=example;field.required=required;
            wrap.append(field);form.append(wrap);return ()=>field.value.trim();
        };
        const title=input("Title","Dev Store",64), project=input("Project ID","devstore",64);
        const version=input("Version","1.0.0",64), license=input("License","MIT",48);
        const summary=input("Description","What can people build with it?",220);
        const folder=input("Files folder CID · enables forking","bafybei…",59,false);
        const repo=input("GitHub repository","owner/repo",129,false), commit=input("Git commit","40 hex characters",40,false);
        const digest=input("PsiDE source fingerprint","64 hex characters",64);
        error.setAttribute("role","alert");
        const actions=el("footer"), submit=el("button","Publish","primary");
        actions.append(button("Cancel",()=>body.close()),submit);form.append(error,actions);
        form.onsubmit=async e=>{
            e.preventDefault();submit.disabled=true;
            try {
                const data={project:project(),version:version(),license:license(),title:title(),summary:summary(),
                    ...sourceFields(folder(),repo(),commit(),digest())};
                await plugin.call("publish",data);
                if (!body.open) return;
                body.close(); back=[]; load(0);
            } catch(e) {error.textContent=String(e);}
            finally {submit.disabled=false;}
        };
        body.append(form);root.append(body);body.onclose=()=>body.remove();body.showModal();
    }
    function card(row:Edition, author:string) {
        const item=el("article"), bar=el("div","","row"), title=el("h2",row.title);
        bar.append(title,el("span",row.version,"pill"));
        item.append(bar,el("small","@"+author+" / "+row.project+"   ·   "+row.license),el("p",row.summary));
        const links=el("footer"), info=el("details");
        info.append(el("summary","Revision details"));
        function detail(label:string,value:string){info.append(el("small",label),el("code",value));}
        if(row.cid.length) {
            const path=route(row.cid,row.digest);
            links.append(button("Fork in PsiDE",()=>dock.open("pside",path),"primary"),
                button("Copy link",async()=>{
                    const dest=new URL(path,location.origin);
                    dest.hostname="home."+location.hostname.split(".").slice(1).join(".");
                    dest.pathname="/@pside/";
                    try{await navigator.clipboard.writeText(dest.href);status.textContent="Source link copied.";}
                    catch{status.textContent=dest.href;}
                }));
            detail("Files folder",toCid(row.cid));
        }
        if(row.repository) {
            const a=el("a","View on GitHub ↗");a.rel="noreferrer noopener";a.target="_blank";
            a.href="https://github.com/"+row.repository+"/tree/"+hex(row.revision);
            links.append(a);detail("Git commit",hex(row.revision));
        }
        detail("Source fingerprint",hex(row.digest));
        if(plugin.state().user===author) {
            const withdraw=button("Withdraw entry",()=>{
                const yes=button("Confirm withdrawal",async()=>{
                    yes.disabled=true;
                    try{await plugin.call("withdraw",{id:row.id});load(cursor);}
                    catch(e){status.textContent=String(e);yes.disabled=false;}
                });
                info.append(yes,button("Cancel",()=>{info.lastChild?.remove();yes.remove();withdraw.hidden=false;}));
                withdraw.hidden=true;
            });
            info.append(withdraw);
        }
        item.append(links,info);
        return item;
    }
    function draw(){
        if(!page)return;
        const term=search.value.toLowerCase().trim();
        list.replaceChildren();nav.replaceChildren();
        for(const row of page.editions){
            const author=accountName(row.publisher.value);
            if([row.project,row.title,"@"+author].some(s=>s.toLowerCase().includes(term)))list.append(card(row,author));
        }
        if(!list.children.length)list.append(el("p",term?"No matches on this page.":cursor?"No older projects.":"No projects yet. Publish the first source revision.","empty"));
        if(back.length)nav.append(button("← Newer",()=>load(back.pop()!)));
        const next=page.next;
        if(next!==null)nav.append(button("Older →",()=>{back.push(cursor);load(next);}));
    }
    search.oninput=draw;
    function load(before:number){
        close?.();cursor=before;page=undefined;list.replaceChildren();nav.replaceChildren();
        status.textContent="Loading revisions…";
        close=plugin.live(catalogQuery.request({before}),item=>{
            try{
                const result=catalogQuery.read(item.answer);
                if(result.kind==="otherDefinitions")throw Error("The catalog changed. Reload to update the app.");
                if(result.kind==="refused")throw Error(result.reason);
                if(!result.data)throw Error("Could not read the catalog.");
                page=result.data.catalog;status.textContent="";draw();
            }catch(e){status.textContent=String(e);}
        },err=>{status.textContent=err||"The catalog is unavailable. Reopen it through Home.";});
    }
    plugin.onSession(()=>{dialog?.close();back=[];search.value="";load(0);});
    load(0);
}
if(!onlyInHome()){
    const plugin=clientPlugin<Methods,Record<string,never>>({transport:"pssz",bytes:"binary"});
    void account.ready;
    void dock.ready.then(hello=>{
        if(!hello?.supervisor)throw Error("Open Dev Store in Home to browse this network.");
        view(plugin);
    }).catch(e=>root.textContent=String(e));
}
