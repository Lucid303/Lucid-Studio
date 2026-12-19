// Turns "the note text changed" into small Google Docs edits, so bold, tables, images and other formatting elsewhere in the doc are left alone.
function lineDiff(a,b){
 const split=s=>s?s.split(/(?<=\n)/):[],A=split(a),B=split(b),n=A.length,m=B.length;
 if(n*m>4e6){let s=0;while(s<a.length&&s<b.length&&a[s]==b[s])s++;let e=0;while(e<a.length-s&&e<b.length-s&&a[a.length-1-e]==b[b.length-1-e])e++;return a==b?[]:[{from:s,to:a.length-e,ins:b.slice(s,b.length-e)}]}
 const L=Array.from({length:n+1},()=>new Uint16Array(m+1));
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=A[i]===B[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
 const ops=[];let i=0,j=0,off=0,cur=null;const flush=()=>{if(cur){ops.push(cur);cur=null}};
 while(i<n||j<m){
  if(i<n&&j<m&&A[i]===B[j]){flush();off+=A[i].length;i++;j++}
  else if(i<n&&(j>=m||L[i+1][j]>=L[i][j+1])){if(!cur)cur={from:off,to:off,ins:''};cur.to+=A[i].length;off+=A[i].length;i++}
  else{if(!cur)cur={from:off,to:off,ins:''};cur.ins+=B[j];j++}}
 flush();return ops}
// segs: [{o:textOffset,s:docIndex,n:length}] for each text run; 'full' is the doc text including its last newline
function mapIndex(segs,off){for(const g of segs)if(off>=g.o&&off<g.o+g.n)return g.s+(off-g.o);const l=segs[segs.length-1];return l?l.s+l.n:1}
function buildRequests(oldText,newText,segs){
 const ops=lineDiff(oldText,newText),req=[];
 ops.slice().reverse().forEach(op=>{
  const dels=[];if(op.to>op.from)for(const g of segs){const s0=Math.max(op.from,g.o),s1=Math.min(op.to,g.o+g.n);if(s1>s0)dels.push([g.s+(s0-g.o),g.s+(s1-g.o)])}
  dels.reverse().forEach(([a,b])=>req.push({deleteContentRange:{range:{startIndex:a,endIndex:b}}}));
  if(op.ins)req.push({insertText:{location:{index:mapIndex(segs,op.from)},text:op.ins}})});
 return req}
module.exports={lineDiff,mapIndex,buildRequests};
