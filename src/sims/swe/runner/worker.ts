import { cases } from "../data/code";
export type Run = { passed: boolean[]; error?: string };
export function run(code: string): Promise<Run> {
  return new Promise((resolve) => {
    const frame = document.createElement("iframe");
    frame.hidden = true;
    frame.sandbox.add("allow-scripts");
    const source = `onmessage=({data})=>{
const send=postMessage.bind(self)
try{
const estimate=new Function(data.code+'\\nreturn estimate')()
send({passed:data.cases.map(({n,value})=>estimate(n)===value)})
}catch(e){send({error:String(e).slice(0,160),passed:[]})}}`;
    frame.srcdoc = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; worker-src blob:"><script>
onmessage=e=>{const w=new Worker(URL.createObjectURL(new Blob([ ${JSON.stringify(source)} ],{type:'text/javascript'})))
w.onmessage=m=>parent.postMessage(m.data,'*')
w.postMessage(e.data)}</script>`;
    function finish(r: Run) {
      clearTimeout(timeout);
      window.removeEventListener("message", receive);
      frame.remove();
      resolve(r);
    }
    function receive(e: MessageEvent) {
      if (e.source === frame.contentWindow && Array.isArray(e.data?.passed))
        finish({
          passed: cases.map((_, i) => e.data.passed[i] === true),
          error: String(e.data.error || "").slice(0, 160),
        });
    }
    const timeout = setTimeout(
      () =>
        finish({
          passed: [],
          error: "Stopped after 2 seconds. Check for a loop.",
        }),
      2000,
    );
    window.addEventListener("message", receive);
    frame.onload = () => frame.contentWindow?.postMessage({ code, cases }, "*");
    document.body.append(frame);
  });
}
