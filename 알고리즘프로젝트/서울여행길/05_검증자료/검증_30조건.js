// 서울 여행길: 최종 제출 HTML의 Held-Karp DP를 독립적인 완전탐색과 비교
// 사용법: node 검증_30조건.js index.html
const fs = require('fs');
const vm = require('vm');
const htmlPath = process.argv[2];
if (!htmlPath) { console.error('사용법: node 검증_30조건.js index.html'); process.exit(2); }
const html = fs.readFileSync(htmlPath, 'utf8');
const from = html.indexOf('function nearestNeighbor(matrix,finalStop=0)');
const to = html.indexOf('// 실보행망용 다중 목적지 다익스트라', from);
if (from < 0 || to < 0) throw new Error('HTML에서 알고리즘 원본을 찾지 못했습니다.');
const algoSource = html.slice(from,to);
const ctx = {}; vm.createContext(ctx);
vm.runInContext(algoSource + '\nthis.heldKarp=heldKarp; this.nearestNeighbor=nearestNeighbor;', ctx);
function permutations(a) {
  if (a.length === 0) return [[]];
  const result = [];
  for (let i=0;i<a.length;i++) {
    for (const rest of permutations([...a.slice(0,i), ...a.slice(i+1)])) result.push([a[i], ...rest]);
  }
  return result;
}
function bruteForce(matrix, finalStop) {
  const k=matrix.length-1, dest=[...Array(k)].map((_,i)=>i+1); let best=Infinity;
  for (const route of permutations(dest)) {
    if (finalStop && route[route.length-1] !== finalStop) continue;
    let sum=0, at=0;
    for (const next of route) { sum += matrix[at][next].distance; at=next; }
    if (sum<best) best=sum;
  }
  return best;
}
// 결정적 시험 입력. 실제 보행망 자료가 아닌, DP 구현 정확성을 검증하는 시험용 대칭 거리 행렬.
function makeMatrix(k) {
  const coords=Array.from({length:k+1},(_,i)=>({x:(i*i*29+19*i+7)%103,y:(i*i*7+31*i+11)%97}));
  return coords.map((p,i)=>coords.map((q,j)=>({distance: i===j?0:Math.hypot(p.x-q.x,p.y-q.y)+0.01})))
}
let passed=0, total=0;
for (let k=3;k<=7;k++) {
  const matrix=makeMatrix(k);
  for (let end=0;end<=k;end++) {
    total++;
    const dp=ctx.heldKarp(matrix,end), exact=bruteForce(matrix,end), greedy=ctx.nearestNeighbor(matrix,end);
    if (Math.abs(dp.distance-exact)>1e-7) throw new Error(`오류 k=${k}, end=${end}: ${dp.distance} / ${exact}`);
    if (dp.distance>greedy.distance+1e-7) throw new Error(`그리디보다 DP가 큼 k=${k}, end=${end}`);
    if (end>0 && dp.order.at(-1)!==end) throw new Error('지정 종료지 오류');
    passed++;
  }
}
console.log(`통과: ${passed}/${total}개 조건 (k=3..7; 자동 1개 + 지정 k개)`);
console.log('방법: HTML 내 실제 Held-Karp 함수 추출, 시험용 거리 행렬, 완전탐색 결과와 대조');
console.log('주의: 임의 선정한 시험용 행렬 검증이며 실제 서울 보행망 전체의 현실 정확도 검증은 아님');
