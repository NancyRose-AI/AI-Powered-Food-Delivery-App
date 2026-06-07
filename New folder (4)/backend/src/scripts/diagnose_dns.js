const dns = require('dns').promises;

async function diagnose() {
  const host = 'cluster0.gckbn5u.mongodb.net';
  console.log(`--- Starting Atlas DNS/SRV Diagnosis for ${host} ---`);

  try {
    console.log('1. Attempting DNS lookup (A records)...');
    const addresses = await dns.lookup(host);
    console.log('   Result:', addresses);
  } catch (err) {
    console.error('   DNS Lookup failed:', err.message);
  }

  try {
    console.log('2. Attempting SRV record lookup...');
    const srvRecords = await dns.resolveSrv(`_mongodb._tcp.${host}`);
    console.log('   Result:', srvRecords);
  } catch (err) {
    console.error('   SRV Lookup failed:', err.message);
  }
}

diagnose();
