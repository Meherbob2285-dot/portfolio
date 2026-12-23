import{r as g,j as r}from"./index-CT74jkUn.js";const L=[{n:"AI 1",ai:!0,c:`def calculate_average(numbers):
    if not numbers:
        return 0
    total = sum(numbers)
    return total / len(numbers)`},{n:"AI 2",ai:!0,c:`def calculate_average(numbers):
    if len(numbers) == 0:
        return 0
    total = sum(numbers)
    count = len(numbers)
    return total / count`},{n:"AI 3",ai:!0,c:`def average(numbers):
    if not numbers:
        return 0
    return sum(numbers) / len(numbers)`},{n:"Student 1",c:`x = 0
i = 0
while i < len(marks):
    x = x + marks[i]
    i += 1
print("avg is", x / i)`},{n:"Student 2",c:`def avg(lst):
    tot = 0.0
    for thing in lst:
        tot += thing
    ans = tot / len(lst)
    # print(ans)
    return ans`},{n:"Student 3",c:`import statistics as st
stuff = [4, 8, 15]
myMean = st.mean(stuff)
print(myMean)`}],q=n=>n.match(/[A-Za-z_]\w*|\d+(?:\.\d+)?|"[^"\n]*"|'[^'\n]*'|#.*|[^\s\w]/g)||[],D=(n,h)=>{const l={};for(let i=0;i+h<=n.length;i++){const a=n.slice(i,i+h).join("");l[a]=(l[a]||0)+1}return l};function N(n,h){if(!n.length||!h.length)return 0;let l=0;for(let i=1;i<=4;i++){const a=D(n,i),v=D(h,i);let u=0,p=0;for(const f in a)p+=a[f],u+=Math.min(a[f],v[f]||0);l+=Math.log((u+(i>1?.5:.01))/(p+(i>1?.5:.01)))/4}return Math.exp(l)*Math.min(1,Math.exp(1-h.length/n.length))}const E=(n,h)=>(N(n,h)+N(h,n))/2;function O(){const[n,h]=g.useState(L),[l,i]=g.useState(0),[a,v]=g.useState(3),u=g.useMemo(()=>n.map(e=>q(e.c)),[n]),p=g.useMemo(()=>{const e=u.map((s,o)=>u.map((c,m)=>o===m?0:1-E(s,c)));let t=n.map((s,o)=>({m:[o],h:0}));for(;t.length>1;){let s=[9,0,1];for(let x=0;x<t.length;x++)for(let d=x+1;d<t.length;d++){let b=0;for(const I of t[x].m)for(const F of t[d].m)b+=e[I][F];b/=t[x].m.length*t[d].m.length,b<s[0]&&(s=[b,x,d])}const[o,c,m]=s,B=t[c],C=t[m];t=[...t.filter((x,d)=>d!==c&&d!==m),{m:[...B.m,...C.m],h:o,l:B,r:C}]}return t[0]},[u,n]),f=640,j=300,y=e=>130+e*(f-160),w=Object.fromEntries(p.m.map((e,t)=>[e,28+t*((j-50)/(n.length-1))])),$=[],M=e=>{if(!e.l)return w[e.m[0]];const t=M(e.l),s=M(e.r),o=e.m.every(m=>n[m].ai),c=e.m.every(m=>!n[m].ai);return $.push([`M${y(e.l.h)} ${t}H${y(e.h)}V${s}H${y(e.r.h)}`,o?"#CF7B6D":c?"#6483BD":"#26243A"]),(t+s)/2};M(p);const A=e=>{e===l||e===a||(i(a),v(e))},_=new Set(u[l].filter(e=>u[a].includes(e))),H=e=>{let t=0;const s=[],o=n[e].c;for(const c of u[e]){const m=o.indexOf(c,t);s.push(o.slice(t,m),_.has(c)&&/\w/.test(c)?r.jsx("mark",{children:c},m):c),t=m+c.length}return s.push(o.slice(t)),s},S=E(u[l],u[a]);return r.jsxs("div",{className:"stage ct",children:[r.jsx("div",{className:"tree",children:r.jsxs("svg",{viewBox:`0 0 ${f} ${j+14}`,role:"group","aria-label":"Family tree of the six snippets",children:[$.map(([e,t],s)=>r.jsx("path",{d:e,fill:"none",stroke:t,strokeWidth:"3",strokeLinejoin:"round",strokeLinecap:"round"},s)),n.map((e,t)=>r.jsxs("g",{className:`leaf ${t===l||t===a?"on":""}`,tabIndex:0,role:"button","aria-pressed":t===l||t===a,"aria-label":`Compare ${e.n}`,onClick:()=>A(t),onKeyDown:s=>(s.key==="Enter"||s.key===" ")&&(s.preventDefault(),A(t)),children:[r.jsx("rect",{x:"2",y:w[t]-19,width:"122",height:"38",rx:"19",fill:e.ai?"#CF7B6D":"#6483BD"}),r.jsx("text",{x:"63",y:w[t]+6,textAnchor:"middle",children:e.n})]},e.n)),r.jsx("text",{x:"130",y:j+8,className:"ax",children:"almost the same"}),r.jsx("text",{x:f-4,y:j+8,textAnchor:"end",className:"ax",children:"nothing in common"})]})}),r.jsxs("div",{className:"score",children:[r.jsx("b",{children:Math.round(S*100)}),r.jsxs("span",{children:["out of 100, by BLEU. ",S>.45?"These could be siblings.":S>.15?"Distant cousins.":"Strangers."]})]}),[l,a].map(e=>r.jsxs("div",{className:"code",children:[r.jsxs("p",{children:[r.jsx("b",{children:n[e].n}),r.jsxs("span",{children:[new Set(u[e]).size," unique tokens"]})]}),r.jsxs("div",{className:"ed",children:[r.jsxs("pre",{"aria-hidden":"true",children:[H(e),`
`]}),r.jsx("textarea",{"aria-label":`Code for ${n[e].n}`,spellCheck:"false",value:n[e].c,onChange:t=>h(n.map((s,o)=>o===e?{...s,c:t.target.value}:s))})]})]},e))]})}export{O as default};
