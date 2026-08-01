import fetch from 'node-fetch';

async function run() {
  const res = await fetch('http://localhost:5000/api/orders/apply-promo', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ma_code: 'TEST' })
  });
  console.log(await res.text());
}
run();
